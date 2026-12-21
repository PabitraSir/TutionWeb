import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { TestModel } from "@/models/Test";
import { TestSubmissionModel } from "@/models/TestSubmission";
import { broadcastStudentNotification } from "@/lib/push";
import {
  getStudentClassFilter,
  handleApiError,
  jsonError,
  requireAdmin,
  requireAnyUser,
} from "@/lib/api-helpers";

export async function GET() {
  try {
    const auth = await requireAnyUser();
    if (auth.error) return auth.error;

    await connectDB();

    if (auth.session.role === "admin") {
      const [tests, stats] = await Promise.all([
        TestModel.find().sort({ createdAt: -1 }).lean(),
        TestSubmissionModel.aggregate([
          {
            $group: {
              _id: "$testId",
              total: { $sum: 1 },
              pending: {
                $sum: {
                  $cond: [{ $eq: ["$status", "pending_review"] }, 1, 0],
                },
              },
            },
          },
        ]),
      ]);

      const statsMap = new Map<string, { total: number; pending: number }>();
      for (const s of stats) {
        statsMap.set(String(s._id), { total: s.total, pending: s.pending });
      }

      return NextResponse.json({
        tests: tests.map((t) => ({
          ...t,
          id: String(t._id),
          submissionCount: statsMap.get(String(t._id))?.total || 0,
          pendingReviewCount: statsMap.get(String(t._id))?.pending || 0,
        })),
      });
    }

    // Student view — strictly matches registered Class & Stream
    const { contentFilter } = await getStudentClassFilter(auth.session);
    const query: Record<string, unknown> = {
      ...contentFilter,
      isPublished: true,
    };

    const [tests, mySubs] = await Promise.all([
      TestModel.find(query).sort({ createdAt: -1 }).lean(),
      TestSubmissionModel.find({ studentId: auth.session.userId }).lean(),
    ]);

    const subMap = new Map(mySubs.map((s) => [String(s.testId), s]));

    const sanitized = tests.map((t) => {
      const sub = subMap.get(String(t._id));
      return {
        ...t,
        id: String(t._id),
        // Hide MCQ answer key until the student submits the test
        mcqs: sub
          ? t.mcqs
          : t.mcqs.map((m) => ({
              question: m.question,
              options: m.options,
              marks: m.marks,
            })),
        mySubmission: sub ? { ...sub, id: String(sub._id) } : null,
      };
    });

    return NextResponse.json({ tests: sanitized });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    await connectDB();
    const body = await req.json();

    const title = String(body?.title || "").trim();
    const description = String(body?.description || "").trim();
    const classes: number[] = Array.isArray(body?.classes)
      ? body.classes.map(Number).filter((c: number) => c >= 6 && c <= 12)
      : [];
    const streams: string[] = Array.isArray(body?.streams) ? body.streams : [];
    const subjects: string[] = Array.isArray(body?.subjects)
      ? body.subjects
      : [];
    const customSubjects: string[] = Array.isArray(body?.customSubjects)
      ? body.customSubjects.map((s: string) => s.trim()).filter(Boolean)
      : [];
    const testFormat = String(body?.testFormat || "mcq");
    const durationMinutes = Number(body?.durationMinutes) || 30;
    const mcqs = Array.isArray(body?.mcqs) ? body.mcqs : [];
    const subjectiveQuestions = Array.isArray(body?.subjectiveQuestions)
      ? body.subjectiveQuestions
      : [];
    const questionPdf = body?.questionPdf || null;

    let totalMarks = Number(body?.totalMarks) || 0;
    if (testFormat === "mcq" && mcqs.length > 0) {
      totalMarks = mcqs.reduce(
        (acc: number, q: { marks?: number }) => acc + (Number(q.marks) || 1),
        0
      );
    } else if (
      (testFormat === "short" ||
        testFormat === "long" ||
        testFormat === "short_long") &&
      subjectiveQuestions.length > 0
    ) {
      totalMarks = subjectiveQuestions.reduce(
        (acc: number, q: { maxMarks?: number }) =>
          acc + (Number(q.maxMarks) || 5),
        0
      );
    }
    if (totalMarks <= 0) totalMarks = 20;

    if (!title) return jsonError("Please enter a Test title.");
    if (classes.length === 0) return jsonError("Please select at least one Class.");
    if (subjects.length === 0 && customSubjects.length === 0) {
      return jsonError("Please select at least one Subject.");
    }

    const test = await TestModel.create({
      title,
      description,
      classes,
      streams,
      subjects,
      customSubjects,
      testFormat,
      durationMinutes,
      totalMarks,
      mcqs,
      subjectiveQuestions,
      questionPdf,
      isPublished: true,
    });

    const allSubjects = [...subjects, ...customSubjects].join(", ");
    const notifyResult = await broadcastStudentNotification({
      title: `New Online Test: ${title}`,
      message: `${allSubjects} • Class ${classes.join(", ")} • ${totalMarks} Marks — Take test now!`,
      type: "test",
      targetClasses: classes,
      targetStreams: streams,
      refId: String(test._id),
      refUrl: "/student?tab=tests",
    });

    return NextResponse.json(
      {
        success: true,
        test: { ...test.toObject(), id: String(test._id) },
        pushSent: notifyResult.pushSent,
      },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
