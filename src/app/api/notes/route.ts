import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { NoteModel } from "@/models/Note";
import { broadcastStudentNotification } from "@/lib/push";
import { detectLinkPlatform } from "@/lib/constants";
import {
  getStudentClassFilter,
  handleApiError,
  jsonError,
  requireAdmin,
  requireAnyUser,
} from "@/lib/api-helpers";

export async function GET(req: Request) {
  try {
    const auth = await requireAnyUser();
    if (auth.error) return auth.error;

    await connectDB();

    const { searchParams } = new URL(req.url);
    const subjectFilter = searchParams.get("subject");
    const typeFilter = searchParams.get("noteType");
    const classFilter = searchParams.get("classLevel");

    let query: Record<string, unknown> = {};

    if (auth.session.role === "student") {
      const { contentFilter } = await getStudentClassFilter(auth.session);
      query = { ...contentFilter };
    } else if (classFilter && classFilter !== "all") {
      query.classes = Number(classFilter);
    }

    if (subjectFilter && subjectFilter !== "all") {
      query.$and = [
        ...(Array.isArray(query.$and) ? query.$and : []),
        {
          $or: [{ subjects: subjectFilter }, { customSubjects: subjectFilter }],
        },
      ];
    }

    if (typeFilter && typeFilter !== "all") {
      query.noteType = typeFilter;
    }

    const notes = await NoteModel.find(query).sort({ createdAt: -1 }).lean();

    return NextResponse.json({
      notes: notes.map((n) => ({
        ...n,
        id: String(n._id),
      })),
    });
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
    const noteType = String(body?.noteType || "text");
    const contentText = String(body?.contentText || "");
    const mediaFiles = Array.isArray(body?.mediaFiles) ? body.mediaFiles : [];
    const externalLink = String(body?.externalLink || "").trim();
    const mcqs = Array.isArray(body?.mcqs) ? body.mcqs : [];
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

    if (!title) return jsonError("Please enter a title for the note.");
    if (classes.length === 0)
      return jsonError("Please select at least one Class (6 to 12).");
    if (subjects.length === 0 && customSubjects.length === 0) {
      return jsonError("Please select at least one Subject or write a custom one.");
    }

    const linkPlatform = externalLink ? detectLinkPlatform(externalLink) : "";

    const note = await NoteModel.create({
      title,
      description,
      noteType,
      contentText,
      mediaFiles,
      externalLink,
      linkPlatform,
      mcqs,
      classes,
      streams,
      subjects,
      customSubjects,
    });

    const allSubjects = [...subjects, ...customSubjects].join(", ");
    const notifyResult = await broadcastStudentNotification({
      title: `New Note: ${title}`,
      message: `${allSubjects} • Class ${classes.join(", ")} — Tap to read/view your Coach's new note!`,
      type: "note",
      targetClasses: classes,
      targetStreams: streams,
      refId: String(note._id),
      refUrl: "/student?tab=notes",
    });

    return NextResponse.json(
      {
        success: true,
        note: { ...note.toObject(), id: String(note._id) },
        pushSent: notifyResult.pushSent,
      },
      { status: 201 }
    );
  } catch (err) {
    return handleApiError(err);
  }
}
