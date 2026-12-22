import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB, isMongoConfigured } from "@/lib/mongodb";
import { SiteSettingModel } from "@/models/SiteSetting";
import { handleApiError, jsonError, requireAdmin } from "@/lib/api-helpers";
import {
  getAdminCredentialStatus,
  verifyCurrentAdminPassword,
} from "@/lib/admin-credentials";

const USERNAME_PATTERN = /^[a-z0-9._-]{3,32}$/;

export async function GET() {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    const status = await getAdminCredentialStatus();
    return NextResponse.json({
      username: status.username,
      isCustom: status.hasCustomUsername || status.hasCustomPassword,
    });
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PATCH(req: Request) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    if (!isMongoConfigured()) {
      return jsonError(
        "Database is not connected yet. Connect MongoDB first to save custom credentials.",
        503
      );
    }

    const body = await req.json();
    const currentPassword = String(body?.currentPassword || "");
    const newUsernameRaw = String(body?.newUsername || "").trim().toLowerCase();
    const newPassword = String(body?.newPassword || "");

    if (!currentPassword) {
      return jsonError("Please enter your current admin password.");
    }

    const passwordOk = await verifyCurrentAdminPassword(currentPassword);
    if (!passwordOk) {
      return jsonError("Current password is incorrect.", 401);
    }

    const currentStatus = await getAdminCredentialStatus();
    const targetUsername = newUsernameRaw || currentStatus.username;

    if (!USERNAME_PATTERN.test(targetUsername)) {
      return jsonError(
        "Username must be 3 to 32 characters using only letters, numbers, dot (.), underscore (_), or dash (-)."
      );
    }

    if (newPassword && newPassword.length < 4) {
      return jsonError("New password must be at least 4 characters long.");
    }

    const usernameChanged = targetUsername !== currentStatus.username;
    const passwordChanged = Boolean(newPassword);

    if (!usernameChanged && !passwordChanged) {
      return jsonError("Please enter a new username or a new password to update.");
    }

    await connectDB();

    const updateFields: Record<string, string> = {
      key: "main",
      adminUsername: targetUsername,
    };

    if (passwordChanged) {
      updateFields.adminPasswordHash = await bcrypt.hash(newPassword, 10);
    }

    await SiteSettingModel.findOneAndUpdate(
      { key: "main" },
      { $set: updateFields },
      { upsert: true, new: true }
    );

    return NextResponse.json({
      success: true,
      username: targetUsername,
      isCustom: true,
      passwordChanged,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
