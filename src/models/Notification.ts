import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const NotificationSchema = new Schema(
  {
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: {
      type: String,
      enum: ["note", "assignment", "test", "announcement"],
      required: true,
    },
    targetClasses: { type: [Number], required: true },
    targetStreams: { type: [String], default: [] },
    refId: { type: String, default: "" },
    refUrl: { type: String, default: "/student" },
    readByStudentIds: { type: [String], default: [] },
  },
  { timestamps: true }
);

NotificationSchema.index({ targetClasses: 1, createdAt: -1 });

export type NotificationDoc = InferSchemaType<typeof NotificationSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const NotificationModel: Model<NotificationDoc> =
  (mongoose.models.Notification as Model<NotificationDoc>) ||
  mongoose.model<NotificationDoc>("Notification", NotificationSchema);
