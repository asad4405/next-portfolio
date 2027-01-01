import { invalidateHomepageCache } from "@/lib/homepage-cache";
import { connectDB } from "@/lib/mongodb";
import { Profile } from "@/models";
import type { ProfileUpdateInput } from "@/schemas/profile.schema";

const PROFILE_KEY = "main";

export async function getProfile() {
  await connectDB();
  return Profile.findOne({ key: PROFILE_KEY }).lean();
}

export async function upsertProfile(data: ProfileUpdateInput) {
  await connectDB();
  const updated = await Profile.findOneAndUpdate(
    { key: PROFILE_KEY },
    { $set: { ...data, key: PROFILE_KEY } },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  ).lean();
  invalidateHomepageCache();
  return updated;
}
