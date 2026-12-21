import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const TestMcqSchema = new Schema(
  {
    question: { type: String, required: true },
    options: { type: [String], required: true },
    correctIndex: { type: Number, required: true, default: 0 },
    marks: { type: Number, default: 1 },
  },
  { _id: false }
);

const SubjectiveQuestionSchema = new Schema(
  {
    prompt: { type: String, required: true },
    qType: { type: String, enum: ["short", "long"], required: true },
    maxMarks: { type: Number, default: 5 },
  },
  { _id: false }
);

const TestSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    classes: { type: [Number], required: true },
    streams: { type: [String], default: [] },
    subjects: { type: [String], default: [] },
    customSubjects: { type: [String], default: [] },
    testFormat: {
      type: String,
      enum: ["mcq", "short", "long", "short_long", "pdf"],
      required: true,
    },
    durationMinutes: { type: Number, default: 30 },
    totalMarks: { type: Number, required: true, default: 10 },
    mcqs: { type: [TestMcqSchema], default: [] },
    subjectiveQuestions: { type: [SubjectiveQuestionSchema], default: [] },
    questionPdf: {
      type: {
        fileId: { type: String, required: true },
        name: { type: String, required: true },
      },
      default: null,
    },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

TestSchema.index({ classes: 1, isPublished: 1, createdAt: -1 });

export type TestDoc = InferSchemaType<typeof TestSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const TestModel: Model<TestDoc> =
  (mongoose.models.Test as Model<TestDoc>) ||
  mongoose.model<TestDoc>("Test", TestSchema);
