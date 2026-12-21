import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const PushSubscriptionSchema = new Schema(
  {
    studentId: { type: String, required: true, index: true },
    classLevel: { type: Number, required: true },
    stream: { type: String, default: null },
    endpoint: { type: String, required: true, unique: true },
    subscription: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

export type PushSubscriptionDoc = InferSchemaType<
  typeof PushSubscriptionSchema
> & {
  _id: mongoose.Types.ObjectId;
};

export const PushSubscriptionModel: Model<PushSubscriptionDoc> =
  (mongoose.models.PushSubscription as Model<PushSubscriptionDoc>) ||
  mongoose.model<PushSubscriptionDoc>(
    "PushSubscription",
    PushSubscriptionSchema
  );
