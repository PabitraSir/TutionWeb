import { NextResponse } from "next/server";
import { Readable } from "stream";
import { getGridFSBucket } from "@/lib/mongodb";
import { handleApiError, jsonError, requireAnyUser } from "@/lib/api-helpers";

const MAX_SINGLE_FILE_BYTES = 15 * 1024 * 1024; // 15 MB per file in GridFS (note: Vercel serverless body limit is 4.5 MB per request)

export async function POST(req: Request) {
  try {
    const auth = await requireAnyUser();
    if (auth.error) return auth.error;

    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return jsonError("No file provided.");
    }

    if (file.size > MAX_SINGLE_FILE_BYTES) {
      return jsonError("File is too large. Please keep files under 15 MB (or use YouTube/Drive link for large videos).");
    }

    const bucket = await getGridFSBucket();
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const uploadStream = bucket.openUploadStream(file.name, {
      metadata: {
        mimeType: file.type || "application/octet-stream",
        uploadedBy: auth.session.userId,
        uploadedRole: auth.session.role,
        size: file.size,
      },
    });

    await new Promise<void>((resolve, reject) => {
      Readable.from(buffer)
        .pipe(uploadStream)
        .on("error", reject)
        .on("finish", () => resolve());
    });

    return NextResponse.json({
      success: true,
      file: {
        fileId: String(uploadStream.id),
        name: file.name,
        mimeType: file.type || "application/octet-stream",
        size: file.size,
        url: `/api/files/${String(uploadStream.id)}`,
      },
    });
  } catch (err) {
    return handleApiError(err);
  }
}
