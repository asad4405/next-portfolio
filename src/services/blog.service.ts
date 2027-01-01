import { cacheLife, cacheTag, revalidatePath, revalidateTag } from "next/cache";
import { connectDB, isValidObjectId } from "@/lib/mongodb";
import { HttpError } from "@/lib/api-response";
import { Blog } from "@/models";
import type { CreateBlogInput, UpdateBlogInput } from "@/schemas/blog.schema";

export const BLOGS_CACHE_TAG = "blogs";

export interface BlogSeoData {
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string[];
  ogImage: string;
  canonicalUrl: string;
  noIndex: boolean;
}

export interface BlogDTO {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  category: string;
  tags: string[];
  author: string;
  readTime: string;
  published: boolean;
  featured: boolean;
  showOnHome: boolean;
  publishedAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
  seo: BlogSeoData;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function calculateReadTime(content: string): string {
  const words = content
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return `${minutes} min read`;
}

function serializeBlog(doc: Record<string, unknown>): BlogDTO {
  const seo =
    doc.seo && typeof doc.seo === "object"
      ? (doc.seo as Partial<BlogSeoData>)
      : {};

  return {
    _id: String(doc._id),
    title: String(doc.title ?? ""),
    slug: String(doc.slug ?? ""),
    excerpt: String(doc.excerpt ?? ""),
    content: String(doc.content ?? ""),
    coverImage: String(doc.coverImage ?? ""),
    category: String(doc.category ?? "Development"),
    tags: Array.isArray(doc.tags) ? doc.tags.map(String) : [],
    author: String(doc.author ?? "Md. Asaduzzaman Rifat"),
    readTime: String(doc.readTime ?? "3 min read"),
    published: Boolean(doc.published),
    featured: Boolean(doc.featured),
    showOnHome: doc.showOnHome !== false,
    publishedAt: doc.publishedAt
      ? new Date(doc.publishedAt as string | Date).toISOString()
      : null,
    createdAt: doc.createdAt
      ? new Date(doc.createdAt as string | Date).toISOString()
      : null,
    updatedAt: doc.updatedAt
      ? new Date(doc.updatedAt as string | Date).toISOString()
      : null,
    seo: {
      metaTitle: String(seo.metaTitle ?? ""),
      metaDescription: String(seo.metaDescription ?? ""),
      metaKeywords: Array.isArray(seo.metaKeywords)
        ? seo.metaKeywords.map(String)
        : [],
      ogImage: String(seo.ogImage ?? ""),
      canonicalUrl: String(seo.canonicalUrl ?? ""),
      noIndex: Boolean(seo.noIndex),
    },
  };
}

export function invalidateBlogsCache(slug?: string) {
  revalidateTag(BLOGS_CACHE_TAG, "max");
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/sitemap.xml");
  if (slug) {
    revalidatePath(`/blog/${slug}`);
  }
}

async function ensureUniqueSlug(
  base: string,
  excludeId?: string
): Promise<string> {
  const cleaned = slugify(base) || `post-${Date.now()}`;
  let candidate = cleaned;
  let counter = 2;

  while (true) {
    const query: Record<string, unknown> = { slug: candidate };
    if (excludeId && isValidObjectId(excludeId)) {
      query._id = { $ne: excludeId };
    }
    const existing = await Blog.exists(query);
    if (!existing) return candidate;
    candidate = `${cleaned}-${counter}`;
    counter += 1;
  }
}

export async function listBlogs(options?: {
  includeDrafts?: boolean;
  homeOnly?: boolean;
  limit?: number;
  category?: string;
  tag?: string;
  q?: string;
}): Promise<BlogDTO[]> {
  await connectDB();

  const filter: Record<string, unknown> = {};
  if (!options?.includeDrafts) {
    filter.published = true;
  }
  if (options?.homeOnly) {
    filter.showOnHome = true;
  }
  if (options?.category) {
    filter.category = options.category;
  }
  if (options?.tag) {
    filter.tags = options.tag;
  }
  if (options?.q && options.q.trim()) {
    const regex = new RegExp(
      options.q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i"
    );
    filter.$or = [{ title: regex }, { excerpt: regex }, { tags: regex }];
  }

  let query = Blog.find(filter).sort({
    featured: -1,
    publishedAt: -1,
    createdAt: -1,
  });

  if (options?.limit && options.limit > 0) {
    query = query.limit(options.limit);
  }

  const docs = await query.lean();
  return docs.map((d) => serializeBlog(d as unknown as Record<string, unknown>));
}

export async function getCachedHomeBlogs(limit: number): Promise<BlogDTO[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(BLOGS_CACHE_TAG);

  if (limit <= 0) return [];
  try {
    return await listBlogs({ includeDrafts: false, homeOnly: true, limit });
  } catch (error) {
    console.warn("[Blogs] Unable to load homepage blogs:", error);
    return [];
  }
}

export async function getCachedPublishedBlogs(): Promise<BlogDTO[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(BLOGS_CACHE_TAG);

  try {
    return await listBlogs({ includeDrafts: false });
  } catch (error) {
    console.warn("[Blogs] Unable to load published blogs:", error);
    return [];
  }
}

export async function getCachedBlogBySlug(
  slug: string
): Promise<BlogDTO | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(BLOGS_CACHE_TAG);

  try {
    await connectDB();
    const doc = await Blog.findOne({
      slug: slug.toLowerCase(),
      published: true,
    }).lean();
    if (!doc) return null;
    return serializeBlog(doc as unknown as Record<string, unknown>);
  } catch (error) {
    console.warn("[Blogs] Unable to load blog by slug:", error);
    return null;
  }
}

export async function getBlogBySlugOrId(
  slugOrId: string,
  includeDrafts = false
): Promise<BlogDTO> {
  await connectDB();

  const filter: Record<string, unknown> = isValidObjectId(slugOrId)
    ? { _id: slugOrId }
    : { slug: slugOrId.toLowerCase() };

  if (!includeDrafts) {
    filter.published = true;
  }

  const doc = await Blog.findOne(filter).lean();
  if (!doc) {
    throw new HttpError(404, "Blog post not found");
  }
  return serializeBlog(doc as unknown as Record<string, unknown>);
}

export async function createBlog(data: CreateBlogInput): Promise<BlogDTO> {
  await connectDB();

  const slug = await ensureUniqueSlug(data.slug || data.title);
  const readTime =
    data.readTime && data.readTime.trim()
      ? data.readTime.trim()
      : calculateReadTime(data.content);

  const created = await Blog.create({
    ...data,
    slug,
    readTime,
    publishedAt: data.published ? new Date() : null,
  });

  invalidateBlogsCache(slug);
  return serializeBlog(created.toObject() as unknown as Record<string, unknown>);
}

export async function updateBlog(
  slugOrId: string,
  data: UpdateBlogInput
): Promise<BlogDTO> {
  await connectDB();

  const existing = await Blog.findOne(
    isValidObjectId(slugOrId)
      ? { _id: slugOrId }
      : { slug: slugOrId.toLowerCase() }
  );

  if (!existing) {
    throw new HttpError(404, "Blog post not found");
  }

  const previousSlug = existing.slug;
  const updatePayload: Record<string, unknown> = { ...data };

  if (typeof data.slug === "string" && data.slug.trim()) {
    updatePayload.slug = await ensureUniqueSlug(
      data.slug,
      String(existing._id)
    );
  }

  if (typeof data.content === "string" && !data.readTime) {
    updatePayload.readTime = calculateReadTime(data.content);
  }

  if (data.published === true && !existing.publishedAt) {
    updatePayload.publishedAt = new Date();
  } else if (data.published === false) {
    updatePayload.publishedAt = null;
  }

  const updated = await Blog.findByIdAndUpdate(
    existing._id,
    { $set: updatePayload },
    { new: true, runValidators: true }
  ).lean();

  if (!updated) {
    throw new HttpError(404, "Blog post not found");
  }

  const dto = serializeBlog(updated as unknown as Record<string, unknown>);
  invalidateBlogsCache(previousSlug);
  if (dto.slug !== previousSlug) {
    invalidateBlogsCache(dto.slug);
  }
  return dto;
}

export async function deleteBlog(slugOrId: string): Promise<BlogDTO> {
  await connectDB();

  const deleted = await Blog.findOneAndDelete(
    isValidObjectId(slugOrId)
      ? { _id: slugOrId }
      : { slug: slugOrId.toLowerCase() }
  ).lean();

  if (!deleted) {
    throw new HttpError(404, "Blog post not found");
  }

  const dto = serializeBlog(deleted as unknown as Record<string, unknown>);
  invalidateBlogsCache(dto.slug);
  return dto;
}
