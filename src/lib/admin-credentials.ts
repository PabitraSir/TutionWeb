import bcrypt from "bcryptjs";
import { getAdminCredentials } from "@/lib/auth";
import { connectDB, isMongoConfigured } from "@/lib/mongodb";
import { SiteSettingModel } from "@/models/SiteSetting";

export interface AdminCredentialStatus {
  username: string;
  hasCustomUsername: boolean;
  hasCustomPassword: boolean;
  teacherName: string | null;
}

/**
 * Resolves the active admin username (DB override if set, otherwise env default)
 * and whether custom credentials exist in MongoDB.
 */
export async function getAdminCredentialStatus(): Promise<AdminCredentialStatus> {
  const envCreds = getAdminCredentials();

  if (!isMongoConfigured()) {
    return {
      username: envCreds.username,
      hasCustomUsername: false,
      hasCustomPassword: false,
      teacherName: null,
    };
  }

  try {
    await connectDB();
    const doc = await SiteSettingModel.findOne({ key: "main" })
      .select("adminUsername adminPasswordHash teacherName")
      .lean();

    const customUser = (doc?.adminUsername || "").trim().toLowerCase();
    return {
      username: customUser || envCreds.username,
      hasCustomUsername: Boolean(customUser),
      hasCustomPassword: Boolean(doc?.adminPasswordHash),
      teacherName: doc?.teacherName ? String(doc.teacherName).trim() : null,
    };
  } catch {
    return {
      username: envCreds.username,
      hasCustomUsername: false,
      hasCustomPassword: false,
      teacherName: null,
    };
  }
}

/**
 * Verifies admin username and password against MongoDB custom credentials first,
 * falling back to environment defaults if not yet customized.
 */
export async function verifyAdminLogin(
  usernameInput: string,
  passwordInput: string
): Promise<{ valid: boolean; teacherName: string | null }> {
  const normalizedUser = usernameInput.trim().toLowerCase();
  const envCreds = getAdminCredentials();

  if (!isMongoConfigured()) {
    return {
      valid:
        normalizedUser === envCreds.username &&
        passwordInput === envCreds.password,
      teacherName: null,
    };
  }

  await connectDB();
  const doc = await SiteSettingModel.findOne({ key: "main" })
    .select("adminUsername adminPasswordHash teacherName")
    .lean();

  const expectedUsername =
    (doc?.adminUsername || "").trim().toLowerCase() || envCreds.username;

  if (normalizedUser !== expectedUsername) {
    return { valid: false, teacherName: null };
  }

  const teacherName = doc?.teacherName ? String(doc.teacherName).trim() : null;

  if (doc?.adminPasswordHash) {
    const ok = await bcrypt.compare(passwordInput, doc.adminPasswordHash);
    return { valid: ok, teacherName };
  }

  return {
    valid: passwordInput === envCreds.password,
    teacherName,
  };
}

/**
 * Verifies only the current admin password (used before updating credentials).
 */
export async function verifyCurrentAdminPassword(
  passwordInput: string
): Promise<boolean> {
  const envCreds = getAdminCredentials();
  if (!isMongoConfigured()) {
    return passwordInput === envCreds.password;
  }

  await connectDB();
  const doc = await SiteSettingModel.findOne({ key: "main" })
    .select("adminPasswordHash")
    .lean();

  if (doc?.adminPasswordHash) {
    return bcrypt.compare(passwordInput, doc.adminPasswordHash);
  }
  return passwordInput === envCreds.password;
}
