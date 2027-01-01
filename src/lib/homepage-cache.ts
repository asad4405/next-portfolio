import { revalidatePath, revalidateTag } from "next/cache";

export const HOMEPAGE_CACHE_TAG = "homepage";

export function invalidateHomepageCache() {
  revalidateTag(HOMEPAGE_CACHE_TAG, "max");
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/blog/[slug]", "page");
}
