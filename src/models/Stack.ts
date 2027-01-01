import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const StackSchema = new Schema(
  {
    title: { type: String, required: true, unique: true, trim: true },
    icon: { type: String, required: true, trim: true, default: "Code2" },
    glow: {
      type: String,
      default: "from-sky-500/20 to-transparent",
      trim: true,
    },
    tint: { type: String, default: "text-sky-500", trim: true },
    items: { type: [String], default: [] },
    order: { type: Number, default: 0, index: true },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export type StackDocument = InferSchemaType<typeof StackSchema>;

export const Stack: Model<StackDocument> =
  mongoose.models.Stack || mongoose.model<StackDocument>("Stack", StackSchema);
