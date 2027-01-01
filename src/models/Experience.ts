import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const ExperienceSchema = new Schema(
  {
    role: { type: String, required: true, trim: true },
    company: { type: String, required: true, trim: true },
    location: { type: String, default: "", trim: true },
    period: { type: String, required: true, trim: true },
    status: { type: String, default: "", trim: true },
    current: { type: Boolean, default: false },
    description: { type: String, required: true, trim: true },
    responsibilities: { type: [String], default: [] },
    technologies: { type: [String], default: [] },
    order: { type: Number, default: 0, index: true },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export type ExperienceDocument = InferSchemaType<typeof ExperienceSchema>;

export const Experience: Model<ExperienceDocument> =
  mongoose.models.Experience ||
  mongoose.model<ExperienceDocument>("Experience", ExperienceSchema);
