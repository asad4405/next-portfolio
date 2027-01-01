import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const TrainingSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    institution: { type: String, required: true, trim: true },
    topic: { type: String, required: true, trim: true },
    skills: { type: [String], default: [] },
    badgeColor: {
      type: String,
      default:
        "from-sky-500/10 to-indigo-500/10 text-sky-600 dark:text-sky-400 border-sky-500/20",
      trim: true,
    },
    order: { type: Number, default: 0, index: true },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export type TrainingDocument = InferSchemaType<typeof TrainingSchema>;

export const Training: Model<TrainingDocument> =
  mongoose.models.Training ||
  mongoose.model<TrainingDocument>("Training", TrainingSchema);
