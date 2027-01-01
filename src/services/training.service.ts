import { invalidateHomepageCache } from "@/lib/homepage-cache";
import { connectDB, isValidObjectId } from "@/lib/mongodb";
import { HttpError } from "@/lib/api-response";
import { Training, type TrainingDocument } from "@/models";

export async function listTrainings() {
  await connectDB();
  return Training.find().sort({ order: 1, createdAt: 1 }).lean();
}

export async function getTrainingById(id: string) {
  if (!isValidObjectId(id)) {
    throw new HttpError(400, "Invalid training ID");
  }
  await connectDB();
  const item = await Training.findById(id).lean();
  if (!item) {
    throw new HttpError(404, "Training record not found");
  }
  return item;
}

export async function createTraining(data: Partial<TrainingDocument>) {
  await connectDB();
  const created = await Training.create(data);
  invalidateHomepageCache();
  return created.toObject();
}

export async function updateTraining(
  id: string,
  data: Partial<TrainingDocument>
) {
  if (!isValidObjectId(id)) {
    throw new HttpError(400, "Invalid training ID");
  }
  await connectDB();
  const updated = await Training.findByIdAndUpdate(
    id,
    { $set: data },
    { new: true, runValidators: true }
  ).lean();
  if (!updated) {
    throw new HttpError(404, "Training record not found");
  }
  invalidateHomepageCache();
  return updated;
}

export async function deleteTraining(id: string) {
  if (!isValidObjectId(id)) {
    throw new HttpError(400, "Invalid training ID");
  }
  await connectDB();
  const deleted = await Training.findByIdAndDelete(id).lean();
  if (!deleted) {
    throw new HttpError(404, "Training record not found");
  }
  invalidateHomepageCache();
  return deleted;
}
