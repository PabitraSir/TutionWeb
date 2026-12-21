import { NextResponse } from "next/server";
import { connectDB, isMongoConfigured } from "@/lib/mongodb";
import { isWebPushConfigured } from "@/lib/push";

export async function GET() {
  const mongoConfigured = isMongoConfigured();
  let dbConnected = false;
  let dbError: string | null = null;

  if (mongoConfigured) {
    try {
      await connectDB();
      dbConnected = true;
    } catch (err) {
      dbError = err instanceof Error ? err.message : "Connection failed";
    }
  }

  return NextResponse.json({
    ok: dbConnected,
    mongoConfigured,
    dbConnected,
    dbError,
    webPushConfigured: isWebPushConfigured(),
  });
}
