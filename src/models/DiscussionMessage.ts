import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const DiscussionMessageSchema = new Schema(
  {
    classLevel: { type: Number, required: true, min: 6, max: 12 },
    senderId: { type: String, required: true },
    senderRole: {
      type: String,
      enum: ["student", "admin"],
      required: true,
    },
    senderName: { type: String, required: true, trim: true },
    senderAvatar: { type: String, default: "" },
    senderStream: { type: String, default: null },
    text: { type: String, default: "", trim: true, maxlength: 1500 },
    imageFile: {
      type: {
        fileId: { type: String, required: true },
        name: { type: String, required: true },
        mimeType: { type: String, default: "image/jpeg" },
      },
      default: null,
    },
  },
  { timestamps: true }
);

// Compound B-Tree index for fast O(log N) per-class cursor queries
DiscussionMessageSchema.index({ classLevel: 1, createdAt: -1 });

export type DiscussionMessageDoc = InferSchemaType<
  typeof DiscussionMessageSchema
> & {
  _id: mongoose.Types.ObjectId;
};

export const DiscussionMessageModel: Model<DiscussionMessageDoc> =
  (mongoose.models.DiscussionMessage as Model<DiscussionMessageDoc>) ||
  mongoose.model<DiscussionMessageDoc>(
    "DiscussionMessage",
    DiscussionMessageSchema
  );
