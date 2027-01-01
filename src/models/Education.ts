import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const EducationSchema = new Schema(
  {
    degree: { type: String, required: true, trim: true },
    field: { type: String, default: "", trim: true },
    institution: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    period: { type: String, required: true, trim: true },
    status: { type: String, default: "", trim: true },
    description: { type: String, default: "", trim: true },
    order: { type: Number, default: 0, index: true },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export type EducationDocument = InferSchemaType<typeof EducationSchema>;

export const Education: Model<EducationDocument> =
  mongoose.models.Education ||
  mongoose.model<EducationDocument>("Education", EducationSchema);
