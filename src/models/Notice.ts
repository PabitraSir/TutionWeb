import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const NoticeSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    priority: {
      type: String,
      enum: ["normal", "important", "urgent"],
      default: "normal",
    },
    isPinned: { type: Boolean, default: false },
    classes: { type: [Number], required: true }, // e.g. [6,7,8,9,10,11,12]
    streams: { type: [String], default: [] },
    attachment: {
      type: {
        fileId: { type: String, required: true },
        name: { type: String, required: true },
        mimeType: { type: String, default: "application/pdf" },
      },
      default: null,
    },
  },
  { timestamps: true }
);

NoticeSchema.index({ classes: 1, isPinned: -1, createdAt: -1 });

export type NoticeDoc = InferSchemaType<typeof NoticeSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const NoticeModel: Model<NoticeDoc> =
  (mongoose.models.Notice as Model<NoticeDoc>) ||
  mongoose.model<NoticeDoc>("Notice", NoticeSchema);
