import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const MediaFileSchema = new Schema(
  {
    fileId: { type: String, required: true },
    name: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, default: 0 },
  },
  { _id: false }
);

const McqItemSchema = new Schema(
  {
    question: { type: String, required: true },
    options: { type: [String], required: true },
    correctIndex: { type: Number, required: true, default: 0 },
    explanation: { type: String, default: "" },
    marks: { type: Number, default: 1 },
  },
  { _id: false }
);

const NoteSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    noteType: {
      type: String,
      enum: ["text", "video", "pdf", "audio", "image", "mcq", "link"],
      required: true,
    },
    contentText: { type: String, default: "" },
    mediaFiles: { type: [MediaFileSchema], default: [] },
    externalLink: { type: String, default: "" },
    linkPlatform: {
      type: String,
      enum: ["youtube", "facebook", "image", "video", "other", ""],
      default: "",
    },
    mcqs: { type: [McqItemSchema], default: [] },
    classes: { type: [Number], required: true },
    streams: { type: [String], default: [] },
    subjects: { type: [String], default: [] },
    customSubjects: { type: [String], default: [] },
  },
  { timestamps: true }
);

NoteSchema.index({ classes: 1, createdAt: -1 });

export type NoteDoc = InferSchemaType<typeof NoteSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const NoteModel: Model<NoteDoc> =
  (mongoose.models.Note as Model<NoteDoc>) ||
  mongoose.model<NoteDoc>("Note", NoteSchema);
