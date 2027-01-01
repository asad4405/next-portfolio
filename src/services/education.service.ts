import { invalidateHomepageCache } from "@/lib/homepage-cache";
import { connectDB, isValidObjectId } from "@/lib/mongodb";
import { HttpError } from "@/lib/api-response";
import { Education, type EducationDocument } from "@/models";

export async function listEducation() {
  await connectDB();
  return Education.find().sort({ order: 1, createdAt: 1 }).lean();
}

export async function getEducationById(id: string) {
  if (!isValidObjectId(id)) {
    throw new HttpError(400, "Invalid education ID");
  }
  await connectDB();
  const item = await Education.findById(id).lean();
  if (!item) {
    throw new HttpError(404, "Education record not found");
  }
  return item;
}

export async function createEducation(data: Partial<EducationDocument>) {
  await connectDB();
  const created = await Education.create(data);
  invalidateHomepageCache();
  return created.toObject();
}

export async function updateEducation(
  id: string,
  data: Partial<EducationDocument>
) {
  if (!isValidObjectId(id)) {
    throw new HttpError(400, "Invalid education ID");
  }
  await connectDB();
  const updated = await Education.findByIdAndUpdate(
    id,
    { $set: data },
    { new: true, runValidators: true }
  ).lean();
  if (!updated) {
    throw new HttpError(404, "Education record not found");
  }
  invalidateHomepageCache();
  return updated;
}

export async function deleteEducation(id: string) {
  if (!isValidObjectId(id)) {
    throw new HttpError(400, "Invalid education ID");
  }
  await connectDB();
  const deleted = await Education.findByIdAndDelete(id).lean();
  if (!deleted) {
    throw new HttpError(404, "Education record not found");
  }
  invalidateHomepageCache();
  return deleted;
}
