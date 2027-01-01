import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";
import { ASSET_SLOTS } from "@/lib/site-settings-defaults";

const AssetSchema = new Schema(
  {
    slot: {
      type: String,
      required: true,
      unique: true,
      enum: ASSET_SLOTS,
    },
    filename: { type: String, required: true, trim: true },
    contentType: { type: String, required: true, trim: true },
    size: { type: Number, required: true, min: 1 },
    data: { type: Buffer, required: true },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export type AssetDocument = InferSchemaType<typeof AssetSchema>;

export const Asset: Model<AssetDocument> =
  mongoose.models.Asset || mongoose.model<AssetDocument>("Asset", AssetSchema);
