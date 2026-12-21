import { NextResponse } from "next/server";
import { getSession, type SessionUser } from "@/lib/auth";
import { StudentModel } from "@/models/Student";

export async function getStudentClassFilter(session: SessionUser) {
  const student = await StudentModel.findById(session.userId)
    .select("classLevel stream")
    .lean();

  const classLevel = student?.classLevel ?? session.classLevel;
  const stream = student?.stream ?? session.stream ?? null;

  if (!classLevel) {
    throw new Error("Student class information not found.");
  }

  const contentFilter: Record<string, unknown> = { classes: classLevel };
  const notificationFilter: Record<string, unknown> = {
    targetClasses: classLevel,
  };

  if (classLevel >= 11 && stream) {
    contentFilter.$or = [
      { streams: { $size: 0 } },
      { streams: { $exists: false } },
      { streams: stream },
    ];
    notificationFilter.$or = [
      { targetStreams: { $size: 0 } },
      { targetStreams: { $exists: false } },
      { targetStreams: stream },
    ];
  }

  return { classLevel, stream, contentFilter, notificationFilter };
}

export function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export function handleApiError(err: unknown) {
  console.error("API Error:", err);
  const message =
    err instanceof Error ? err.message : "An unexpected server error occurred.";

  if (message.includes("MONGODB_URI")) {
    return NextResponse.json(
      {
        error:
          "Database is not connected yet. Please add MONGODB_URI in your environment settings.",
        code: "MISSING_MONGODB_URI",
      },
      { status: 503 }
    );
  }

  return NextResponse.json({ error: message }, { status: 500 });
}

export async function requireAdmin(): Promise<
  { session: SessionUser; error?: never } | { session?: never; error: NextResponse }
> {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    return { error: jsonError("Teacher / Admin login required.", 401) };
  }
  return { session };
}

export async function requireStudent(): Promise<
  { session: SessionUser; error?: never } | { session?: never; error: NextResponse }
> {
  const session = await getSession();
  if (!session || session.role !== "student") {
    return { error: jsonError("Student login required.", 401) };
  }
  return { session };
}

export async function requireAnyUser(): Promise<
  { session: SessionUser; error?: never } | { session?: never; error: NextResponse }
> {
  const session = await getSession();
  if (!session) {
    return { error: jsonError("Please log in first.", 401) };
  }
  return { session };
}
