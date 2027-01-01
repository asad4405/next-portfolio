import { invalidateHomepageCache } from "@/lib/homepage-cache";
import { connectDB, isValidObjectId } from "@/lib/mongodb";
import { HttpError } from "@/lib/api-response";
import { Stack, type StackDocument } from "@/models";

export async function listStacks() {
  await connectDB();
  return Stack.find().sort({ order: 1, createdAt: 1 }).lean();
}

export async function getStackById(id: string) {
  if (!isValidObjectId(id)) {
    throw new HttpError(400, "Invalid stack ID");
  }
  await connectDB();
  const stack = await Stack.findById(id).lean();
  if (!stack) {
    throw new HttpError(404, "Stack category not found");
  }
  return stack;
}

export async function createStack(data: Partial<StackDocument>) {
  await connectDB();
  const created = await Stack.create(data);
  invalidateHomepageCache();
  return created.toObject();
}

export async function updateStack(id: string, data: Partial<StackDocument>) {
  if (!isValidObjectId(id)) {
    throw new HttpError(400, "Invalid stack ID");
  }
  await connectDB();
  const updated = await Stack.findByIdAndUpdate(
    id,
    { $set: data },
    { new: true, runValidators: true }
  ).lean();
  if (!updated) {
    throw new HttpError(404, "Stack category not found");
  }
  invalidateHomepageCache();
  return updated;
}

export async function deleteStack(id: string) {
  if (!isValidObjectId(id)) {
    throw new HttpError(400, "Invalid stack ID");
  }
  await connectDB();
  const deleted = await Stack.findByIdAndDelete(id).lean();
  if (!deleted) {
    throw new HttpError(404, "Stack category not found");
  }
  invalidateHomepageCache();
  return deleted;
}
