import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const AttachmentSchema = new Schema(
  {
    fileId: { type: String, required: true },
    name: { type: String, required: true },
    mimeType: { type: String, required: true },
  },
  { _id: false }
);

const AssignmentMcqSchema = new Schema(
  {
    question: { type: String, required: true },
    options: { type: [String], required: true },
    correctIndex: { type: Number, required: true, default: 0 },
    marks: { type: Number, default: 1 },
  },
  { _id: false }
);

const AssignmentSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    classes: { type: [Number], required: true },
    streams: { type: [String], default: [] },
    subjects: { type: [String], default: [] },
    customSubjects: { type: [String], default: [] },
    allowedFormats: {
      type: [String],
      enum: ["mcq", "long", "pdf", "images"],
      default: ["long", "images"],
    },
    mcqs: { type: [AssignmentMcqSchema], default: [] },
    attachments: { type: [AttachmentSchema], default: [] },
    dueDate: { type: Date, default: null },
    totalMarks: { type: Number, default: 20 },
  },
  { timestamps: true }
);

AssignmentSchema.index({ classes: 1, createdAt: -1 });

export type AssignmentDoc = InferSchemaType<typeof AssignmentSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const AssignmentModel: Model<AssignmentDoc> =
  (mongoose.models.Assignment as Model<AssignmentDoc>) ||
  mongoose.model<AssignmentDoc>("Assignment", AssignmentSchema);
