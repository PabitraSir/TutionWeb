import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { AssignmentModel } from "@/models/Assignment";
import { AssignmentSubmissionModel } from "@/models/AssignmentSubmission";
import { StudentModel } from "@/models/Student";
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
      const [assignments, submissionCounts, students] = await Promise.all([
        AssignmentModel.find().sort({ createdAt: -1 }).lean(),
        AssignmentSubmissionModel.aggregate([
          { $group: { _id: "$assignmentId", count: { $sum: 1 } } },
        ]),
        StudentModel.find().select("classLevel stream").lean(),
      ]);

      const countMap = new Map<string, number>();
      for (const row of submissionCounts) {
        countMap.set(String(row._id), row.count);
      }

      const enriched = assignments.map((a) => {
        const targetStudents = students.filter((s) => {
          if (!a.classes.includes(s.classLevel)) return false;
          if (
            s.classLevel >= 11 &&
            a.streams &&
            a.streams.length > 0 &&
            s.stream
          ) {
            return a.streams.includes(s.stream);
          }
          return true;
        }).length;

        return {
          ...a,
          id: String(a._id),
          submittedCount: countMap.get(String(a._id)) || 0,
          targetStudentCount: targetStudents,
        };
      });

      return NextResponse.json({ assignments: enriched });
    }

    // Student view — strictly matches registered Class & Stream
    const { contentFilter } = await getStudentClassFilter(auth.session);

    const [assignments, mySubs] = await Promise.all([
      AssignmentModel.find(contentFilter).sort({ createdAt: -1 }).lean(),
      AssignmentSubmissionModel.find({
        studentId: auth.session.userId,
      }).lean(),
    ]);

    const subMap = new Map(mySubs.map((s) => [String(s.assignmentId), s]));

    const enriched = assignments.map((a) => {
      const sub = subMap.get(String(a._id));
      return {
        ...a,
        id: String(a._id),
        mcqs: sub
          ? a.mcqs
          : a.mcqs.map((m) => ({
              question: m.question,
              options: m.options,
              marks: m.marks,
            })),
        mySubmission: sub
          ? {
              ...sub,
              id: String(sub._id),
            }
          : null,
      };
    });

    return NextResponse.json({ assignments: enriched });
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
    const allowedFormats: string[] = Array.isArray(body?.allowedFormats)
      ? body.allowedFormats
      : ["long", "images"];
    const mcqs = Array.isArray(body?.mcqs) ? body.mcqs : [];
    const attachments = Array.isArray(body?.attachments) ? body.attachments : [];
    const dueDate = body?.dueDate ? new Date(body.dueDate) : null;
    const totalMarks = Number(body?.totalMarks) || 20;

    if (!title) return jsonError("Please enter assignment title.");
    if (classes.length === 0) return jsonError("Please select at least one Class.");
    if (subjects.length === 0 && customSubjects.length === 0) {
      return jsonError("Please select at least one Subject.");
    }
    if (allowedFormats.length === 0) {
      return jsonError("Please select at least one submission format.");
    }

    const assignment = await AssignmentModel.create({
      title,
      description,
      classes,
      streams,
      subjects,
      customSubjects,
      allowedFormats,
      mcqs,
      attachments,
      dueDate,
      totalMarks,
    });

    const allSubjects = [...subjects, ...customSubjects].join(", ");
    const notifyResult = await broadcastStudentNotification({
      title: `New Homework: ${title}`,
      message: `${allSubjects} • Class ${classes.join(", ")} — Submit on your student portal!`,
      type: "assignment",
      targetClasses: classes,
      targetStreams: streams,
      refId: String(assignment._id),
      refUrl: "/student?tab=assignments",
    });

    return NextResponse.json(
      {
        success: true,
        assignment: { ...assignment.toObject(), id: String(assignment._id) },
        pushSent: notifyResult.pushSent,
      },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
