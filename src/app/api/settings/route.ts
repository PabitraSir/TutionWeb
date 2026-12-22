import { NextResponse } from "next/server";
import { connectDB, isMongoConfigured } from "@/lib/mongodb";
import { SiteSettingModel } from "@/models/SiteSetting";
import { siteConfig } from "@/lib/site-config";
import { handleApiError, requireAdmin } from "@/lib/api-helpers";
import { serverCache } from "@/lib/dsa-utils";

function defaultSettings() {
  return {
    siteName: siteConfig.name,
    tagline: siteConfig.tagline,
    teacherName: siteConfig.teacherName,
    whatsappDisplay: siteConfig.whatsappDisplay,
    adsenseEnabled: siteConfig.adsense.enabled,
    adsensePublisherId: siteConfig.adsense.publisherId,
    apkUrl: siteConfig.apkUrl,
    apkVersion: siteConfig.apkVersion,
  };
}

export async function GET() {
  try {
    if (!isMongoConfigured()) {
      return NextResponse.json({ settings: defaultSettings() });
    }

    const cached = serverCache.get("site:settings");
    if (cached) {
      return NextResponse.json({ settings: cached });
    }

    await connectDB();
    const doc = await SiteSettingModel.findOne({ key: "main" }).lean();

    const settingsPayload = {
      siteName: doc?.siteName || siteConfig.name,
      tagline: doc?.tagline || siteConfig.tagline,
      teacherName: doc?.teacherName || siteConfig.teacherName,
      whatsappDisplay: doc?.whatsappDisplay || siteConfig.whatsappDisplay,
      adsenseEnabled:
        doc?.adsenseEnabled !== undefined
          ? doc.adsenseEnabled
          : siteConfig.adsense.enabled,
      adsensePublisherId:
        doc?.adsensePublisherId || siteConfig.adsense.publisherId,
      apkUrl: doc?.apkUrl || siteConfig.apkUrl,
      apkVersion: doc?.apkVersion || siteConfig.apkVersion,
    };

    serverCache.set("site:settings", settingsPayload);

    return NextResponse.json({
      settings: settingsPayload,
    });
  } catch {
    return NextResponse.json({ settings: defaultSettings() });
  }
}

export async function PATCH(req: Request) {
  try {
    const auth = await requireAdmin();
    if (auth.error) return auth.error;

    await connectDB();
    const body = await req.json();

    const updated = await SiteSettingModel.findOneAndUpdate(
      { key: "main" },
      {
        $set: {
          key: "main",
          siteName: String(body?.siteName || "").trim(),
          tagline: String(body?.tagline || "").trim(),
          teacherName: String(body?.teacherName || "").trim(),
          whatsappDisplay: String(body?.whatsappDisplay || "").trim(),
          adsenseEnabled: Boolean(body?.adsenseEnabled),
          adsensePublisherId: String(body?.adsensePublisherId || "").trim(),
          apkUrl: String(body?.apkUrl || "").trim(),
          apkVersion: String(body?.apkVersion || "v1.0").trim(),
        },
      },
      { upsert: true, new: true }
    );

    serverCache.invalidate("site:settings");

    return NextResponse.json({ success: true, settings: updated });
  } catch (err) {
    return handleApiError(err);
  }
}
