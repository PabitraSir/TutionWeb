import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const StudentSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    schoolName: { type: String, trim: true, default: "" },
    classLevel: { type: Number, required: true, min: 6, max: 12 },
    stream: {
      type: String,
      enum: ["Science", "Arts", "Commerce", null],
      default: null,
    },
    mobile: { type: String, required: true, unique: true, trim: true },
    pinHash: { type: String, required: true },
    avatar: { type: String, default: "" },
    registeredByTeacher: { type: Boolean, default: false },
    lastActiveAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

StudentSchema.index({ classLevel: 1, name: 1 });
StudentSchema.index({ classLevel: 1, stream: 1 });

export type StudentDoc = InferSchemaType<typeof StudentSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const StudentModel: Model<StudentDoc> =
  (mongoose.models.Student as Model<StudentDoc>) ||
  mongoose.model<StudentDoc>("Student", StudentSchema);
