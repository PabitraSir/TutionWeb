import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getGridFSBucket } from "@/lib/mongodb";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid file ID" }, { status: 400 });
    }

    const objectId = new mongoose.Types.ObjectId(id);
    const bucket = await getGridFSBucket();
    const files = await bucket.find({ _id: objectId }).toArray();

    if (!files || files.length === 0) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }

    const fileDoc = files[0];
    const mimeType =
      (fileDoc.metadata?.mimeType as string | undefined) ||
      "application/octet-stream";
    const totalLength = fileDoc.length;
    const rangeHeader = req.headers.get("range");

    const headers = new Headers();
    headers.set("Content-Type", mimeType);
    headers.set("Accept-Ranges", "bytes");
    headers.set(
      "Content-Disposition",
      `inline; filename="${encodeURIComponent(fileDoc.filename || "file")}"`
    );
    headers.set("Cache-Control", "public, max-age=31536000, immutable");

    if (rangeHeader) {
      const match = /bytes=(\d+)-(\d*)/.exec(rangeHeader);
      if (match) {
        const start = parseInt(match[1], 10);
        const end = match[2] ? parseInt(match[2], 10) : totalLength - 1;
        if (start >= totalLength || end >= totalLength || start > end) {
          return new NextResponse(null, {
            status: 416,
            headers: { "Content-Range": `bytes */${totalLength}` },
          });
        }

        const chunkSize = end - start + 1;
        headers.set("Content-Range", `bytes ${start}-${end}/${totalLength}`);
        headers.set("Content-Length", String(chunkSize));

        const downloadStream = bucket.openDownloadStream(objectId, {
          start,
          end: end + 1,
        });

        const webStream = new ReadableStream({
          start(controller) {
            downloadStream.on("data", (chunk: Buffer) => controller.enqueue(chunk));
            downloadStream.on("end", () => controller.close());
            downloadStream.on("error", (err) => controller.error(err));
          },
          cancel() {
            downloadStream.destroy();
          },
        });

        return new NextResponse(webStream, { status: 206, headers });
      }
    }

    headers.set("Content-Length", String(totalLength));
    const downloadStream = bucket.openDownloadStream(objectId);

    const webStream = new ReadableStream({
      start(controller) {
        downloadStream.on("data", (chunk: Buffer) => controller.enqueue(chunk));
        downloadStream.on("end", () => controller.close());
        downloadStream.on("error", (err) => controller.error(err));
      },
      cancel() {
        downloadStream.destroy();
      },
    });

    return new NextResponse(webStream, { status: 200, headers });
  } catch (err) {
    console.error("File serve error:", err);
    return NextResponse.json({ error: "Failed to read file" }, { status: 500 });
  }
}
