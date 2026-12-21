import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const SubjectiveAnswerSchema = new Schema(
  {
    questionIndex: { type: Number, required: true },
    answerText: { type: String, default: "" },
  },
  { _id: false }
);

const FileRefSchema = new Schema(
  {
    fileId: { type: String, required: true },
    name: { type: String, required: true },
    mimeType: { type: String, default: "application/octet-stream" },
  },
  { _id: false }
);

const TestSubmissionSchema = new Schema(
  {
    testId: {
      type: Schema.Types.ObjectId,
      ref: "Test",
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
    mcqTotalMarks: { type: Number, default: 0 },
    subjectiveAnswers: { type: [SubjectiveAnswerSchema], default: [] },
    answerPdf: { type: FileRefSchema, default: null },
    answerImages: { type: [FileRefSchema], default: [] },
    manualMarks: { type: Number, default: null },
    totalScore: { type: Number, default: 0 },
    teacherFeedback: { type: String, default: "" },
    status: {
      type: String,
      enum: ["auto_graded", "pending_review", "graded"],
      default: "pending_review",
    },
    gradedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

TestSubmissionSchema.index({ testId: 1, studentId: 1 }, { unique: true });

export type TestSubmissionDoc = InferSchemaType<typeof TestSubmissionSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const TestSubmissionModel: Model<TestSubmissionDoc> =
  (mongoose.models.TestSubmission as Model<TestSubmissionDoc>) ||
  mongoose.model<TestSubmissionDoc>("TestSubmission", TestSubmissionSchema);
