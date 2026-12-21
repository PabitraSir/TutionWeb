import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { DiscussionMessageModel } from "@/models/DiscussionMessage";
import { StudentModel } from "@/models/Student";
import { SiteSettingModel } from "@/models/SiteSetting";
import { CLASS_LEVELS } from "@/lib/constants";
import { siteConfig } from "@/lib/site-config";
import {
  getStudentClassFilter,
  handleApiError,
  jsonError,
  requireAnyUser,
} from "@/lib/api-helpers";

export async function GET(req: Request) {
  try {
    const auth = await requireAnyUser();
    if (auth.error) return auth.error;

    await connectDB();

    const { searchParams } = new URL(req.url);
    const after = searchParams.get("after");
    const before = searchParams.get("before");

    let targetClass = 6;
    if (auth.session.role === "student") {
      // Strictly locked to student's registered class
      const info = await getStudentClassFilter(auth.session);
      targetClass = info.classLevel;
    } else {
      const requested = Number(searchParams.get("classLevel") || 6);
      targetClass = CLASS_LEVELS.includes(
        requested as (typeof CLASS_LEVELS)[number]
      )
        ? requested
        : 6;
    }

    const query: Record<string, unknown> = { classLevel: targetClass };

    // Incremental cursor fetch for real-time updates in O(k)
    if (after) {
      const afterDate = new Date(after);
      if (!Number.isNaN(afterDate.getTime())) {
        query.createdAt = { $gt: afterDate };
      }
      const newer = await DiscussionMessageModel.find(query)
        .sort({ createdAt: 1 })
        .limit(50)
        .lean();

      return NextResponse.json(
        {
          classLevel: targetClass,
          messages: newer.map((m) => ({ ...m, id: String(m._id) })),
          hasMore: false,
        },
        { headers: { "Cache-Control": "no-store, max-age=0" } }
      );
    }

    if (before) {
      const beforeDate = new Date(before);
      if (!Number.isNaN(beforeDate.getTime())) {
        query.createdAt = { $lt: beforeDate };
      }
    }

    const limit = 50;
    const rows = await DiscussionMessageModel.find(query)
      .sort({ createdAt: -1 })
      .limit(limit + 1)
      .lean();

    const hasMore = rows.length > limit;
    const slice = hasMore ? rows.slice(0, limit) : rows;
    slice.reverse(); // Chronological order for chat UI

    return NextResponse.json(
      {
        classLevel: targetClass,
        messages: slice.map((m) => ({ ...m, id: String(m._id) })),
        hasMore,
      },
      { headers: { "Cache-Control": "no-store, max-age=0" } }
    );
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(req: Request) {
  try {
    const auth = await requireAnyUser();
    if (auth.error) return auth.error;

    await connectDB();
    const body = await req.json();
    const text = String(body?.text || "").trim();
    const rawImage = body?.imageFile;
    const imageFile =
      rawImage &&
      typeof rawImage.fileId === "string" &&
      rawImage.fileId.trim()
        ? {
            fileId: rawImage.fileId.trim(),
            name: String(rawImage.name || "photo.jpg"),
            mimeType: String(rawImage.mimeType || "image/jpeg"),
          }
        : null;

    if (!text && !imageFile) {
      return jsonError("Please type a message or attach a photo.");
    }
    if (text.length > 1500) {
      return jsonError("Message is too long (max 1500 characters).");
    }

    if (auth.session.role === "student") {
      const student = await StudentModel.findById(auth.session.userId)
        .select("name classLevel stream avatar")
        .lean();
      if (!student) return jsonError("Student profile not found.", 404);

      const created = await DiscussionMessageModel.create({
        classLevel: student.classLevel,
        senderId: String(student._id),
        senderRole: "student",
        senderName: student.name,
        senderAvatar: student.avatar || "",
        senderStream: student.stream ?? null,
        text,
        imageFile,
      });

      return NextResponse.json(
        {
          success: true,
          message: { ...created.toObject(), id: String(created._id) },
        },
        { status: 201 }
      );
    }

    // Admin / Academic Coach sending to chosen class group
    const requestedClass = Number(body?.classLevel);
    if (
      !CLASS_LEVELS.includes(requestedClass as (typeof CLASS_LEVELS)[number])
    ) {
      return jsonError("Please select a valid Class (6 to 12).");
    }

    const settings = await SiteSettingModel.findOne({ key: "main" })
      .select("teacherName")
      .lean();
    const rawTeacherName = settings?.teacherName?.trim() || "";
    const coachDisplayName =
      rawTeacherName && rawTeacherName !== "Respected Tuition Sir"
        ? rawTeacherName
        : siteConfig.teacherName || "Academic Coach";

    const created = await DiscussionMessageModel.create({
      classLevel: requestedClass,
      senderId: auth.session.userId,
      senderRole: "admin",
      senderName: coachDisplayName,
      senderAvatar: "",
      senderStream: null,
      text,
      imageFile,
    });

    return NextResponse.json(
      {
        success: true,
        message: { ...created.toObject(), id: String(created._id) },
      },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
