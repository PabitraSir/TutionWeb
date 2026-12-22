import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const SiteSettingSchema = new Schema(
  {
    key: { type: String, required: true, unique: true, default: "main" },
    siteName: { type: String, default: "" },
    tagline: { type: String, default: "" },
    teacherName: { type: String, default: "" },
    whatsappDisplay: { type: String, default: "" },
    adsenseEnabled: { type: Boolean, default: false },
    adsensePublisherId: { type: String, default: "" },
    apkUrl: { type: String, default: "" },
    apkVersion: { type: String, default: "v1.0" },
    adminUsername: { type: String, default: "" },
    adminPasswordHash: { type: String, default: "" },
  },
  { timestamps: true }
);

export type SiteSettingDoc = InferSchemaType<typeof SiteSettingSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const SiteSettingModel: Model<SiteSettingDoc> =
  (mongoose.models.SiteSetting as Model<SiteSettingDoc>) ||
  mongoose.model<SiteSettingDoc>("SiteSetting", SiteSettingSchema);
