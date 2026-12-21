import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const UploadedFileRefSchema = new Schema(
  {
    fileId: { type: String, required: true },
    name: { type: String, required: true },
    mimeType: { type: String, default: "application/octet-stream" },
  },
  { _id: false }
);

const AssignmentSubmissionSchema = new Schema(
  {
    assignmentId: {
      type: Schema.Types.ObjectId,
      ref: "Assignment",
      required: true,
      index: true,
    },
    studentId: {
      type: Schema.Types.ObjectId,
      ref: "Student",
      required: true,
      index: true,
    },
    studentName: { type: String, required: true },
    studentClass: { type: Number, required: true },
    studentStream: { type: String, default: null },
    studentMobile: { type: String, required: true },
    mcqAnswers: { type: [Number], default: [] },
    mcqScore: { type: Number, default: 0 },
    longAnswer: { type: String, default: "" },
    pdfFile: { type: UploadedFileRefSchema, default: null },
    imageFiles: {
      type: [UploadedFileRefSchema],
      default: [],
      validate: {
        validator: (arr: unknown[]) => arr.length <= 30,
        message: "Maximum 30 images are allowed per assignment submission.",
      },
    },
    marksAwarded: { type: Number, default: null },
    teacherFeedback: { type: String, default: "" },
    status: {
      type: String,
      enum: ["submitted", "graded"],
      default: "submitted",
    },
  },
  { timestamps: true }
);

AssignmentSubmissionSchema.index(
  { assignmentId: 1, studentId: 1 },
  { unique: true }
);

export type AssignmentSubmissionDoc = InferSchemaType<
  typeof AssignmentSubmissionSchema
> & {
  _id: mongoose.Types.ObjectId;
};

export const AssignmentSubmissionModel: Model<AssignmentSubmissionDoc> =
  (mongoose.models.AssignmentSubmission as Model<AssignmentSubmissionDoc>) ||
  mongoose.model<AssignmentSubmissionDoc>(
    "AssignmentSubmission",
    AssignmentSubmissionSchema
  );
