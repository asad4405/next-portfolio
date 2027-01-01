import { invalidateHomepageCache } from "@/lib/homepage-cache";
import { connectDB, isValidObjectId } from "@/lib/mongodb";
import { HttpError } from "@/lib/api-response";
import { Experience, type ExperienceDocument } from "@/models";

export async function listExperiences() {
  await connectDB();
  return Experience.find()
    .sort({ current: -1, order: 1, createdAt: -1 })
    .lean();
}

export async function getExperienceById(id: string) {
  if (!isValidObjectId(id)) {
    throw new HttpError(400, "Invalid experience ID");
  }
  await connectDB();
  const experience = await Experience.findById(id).lean();
  if (!experience) {
    throw new HttpError(404, "Experience not found");
  }
  return experience;
}

export async function createExperience(data: Partial<ExperienceDocument>) {
  await connectDB();
  const created = await Experience.create(data);
  invalidateHomepageCache();
  return created.toObject();
}

export async function updateExperience(
  id: string,
  data: Partial<ExperienceDocument>
) {
  if (!isValidObjectId(id)) {
    throw new HttpError(400, "Invalid experience ID");
  }
  await connectDB();
  const updated = await Experience.findByIdAndUpdate(
    id,
    { $set: data },
    { new: true, runValidators: true }
  ).lean();
  if (!updated) {
    throw new HttpError(404, "Experience not found");
  }
  invalidateHomepageCache();
  return updated;
}

export async function deleteExperience(id: string) {
  if (!isValidObjectId(id)) {
    throw new HttpError(400, "Invalid experience ID");
  }
  await connectDB();
  const deleted = await Experience.findByIdAndDelete(id).lean();
  if (!deleted) {
    throw new HttpError(404, "Experience not found");
  }
  invalidateHomepageCache();
  return deleted;
}
