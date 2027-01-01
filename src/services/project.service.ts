import { cacheLife, cacheTag, revalidatePath, revalidateTag } from "next/cache";
import { HttpError } from "@/lib/api-response";
import { connectDB, isValidObjectId } from "@/lib/mongodb";
import { Project } from "@/models";
import type {
  CreateProjectInput,
  UpdateProjectInput,
} from "@/schemas/project.schema";
import { slugify } from "@/services/blog.service";

export const PROJECTS_CACHE_TAG = "projects";

export type ProjectStatus = "Completed" | "In Progress" | "Archived";

export interface ProjectSeoData {
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string[];
  ogImage: string;
  canonicalUrl: string;
  noIndex: boolean;
}

export interface ProjectDTO {
  _id: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  coverImage: string;
  gallery: string[];
  category: string;
  status: ProjectStatus;
  role: string;
  duration: string;
  techStack: string[];
  features: string[];
  liveUrl: string;
  repoUrl: string;
  published: boolean;
  featured: boolean;
  showOnHome: boolean;
  order: number;
  createdAt: string | null;
  updatedAt: string | null;
  seo: ProjectSeoData;
}

function serializeProject(doc: Record<string, unknown>): ProjectDTO {
  const seo =
    doc.seo && typeof doc.seo === "object"
      ? (doc.seo as Partial<ProjectSeoData>)
      : {};
  const statusRaw = String(doc.status ?? "Completed");
  const status: ProjectStatus =
    statusRaw === "In Progress" || statusRaw === "Archived"
      ? statusRaw
      : "Completed";

  return {
    _id: String(doc._id),
    title: String(doc.title ?? ""),
    slug: String(doc.slug ?? ""),
    summary: String(doc.summary ?? ""),
    description: String(doc.description ?? ""),
    coverImage: String(doc.coverImage ?? ""),
    gallery: Array.isArray(doc.gallery) ? doc.gallery.map(String) : [],
    category: String(doc.category ?? "Full-Stack"),
    status,
    role: String(doc.role ?? ""),
    duration: String(doc.duration ?? ""),
    techStack: Array.isArray(doc.techStack) ? doc.techStack.map(String) : [],
    features: Array.isArray(doc.features) ? doc.features.map(String) : [],
    liveUrl: String(doc.liveUrl ?? ""),
    repoUrl: String(doc.repoUrl ?? ""),
    published: doc.published !== false,
    featured: Boolean(doc.featured),
    showOnHome: doc.showOnHome !== false,
    order: Number(doc.order ?? 0),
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

export function invalidateProjectsCache(slug?: string) {
  revalidateTag(PROJECTS_CACHE_TAG, "max");
  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath("/sitemap.xml");
  if (slug) {
    revalidatePath(`/projects/${slug}`);
  }
}

async function ensureUniqueSlug(
  base: string,
  excludeId?: string
): Promise<string> {
  const cleaned = slugify(base) || `project-${Date.now()}`;
  let candidate = cleaned;
  let counter = 2;

  while (true) {
    const query: Record<string, unknown> = { slug: candidate };
    if (excludeId && isValidObjectId(excludeId)) {
      query._id = { $ne: excludeId };
    }
    const existing = await Project.exists(query);
    if (!existing) return candidate;
    candidate = `${cleaned}-${counter}`;
    counter += 1;
  }
}

export async function listProjects(options?: {
  includeDrafts?: boolean;
  homeOnly?: boolean;
  limit?: number;
  category?: string;
  tech?: string;
  q?: string;
}): Promise<ProjectDTO[]> {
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
  if (options?.tech) {
    filter.techStack = options.tech;
  }
  if (options?.q && options.q.trim()) {
    const regex = new RegExp(
      options.q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i"
    );
    filter.$or = [
      { title: regex },
      { summary: regex },
      { category: regex },
      { techStack: regex },
    ];
  }

  let query = Project.find(filter).sort({
    featured: -1,
    order: 1,
    createdAt: -1,
  });

  if (options?.limit && options.limit > 0) {
    query = query.limit(options.limit);
  }

  const docs = await query.lean();
  return docs.map((d) =>
    serializeProject(d as unknown as Record<string, unknown>)
  );
}

export async function getCachedHomeProjects(
  limit: number
): Promise<ProjectDTO[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(PROJECTS_CACHE_TAG);

  if (limit <= 0) return [];
  try {
    return await listProjects({ includeDrafts: false, homeOnly: true, limit });
  } catch (error) {
    console.warn("[Projects] Unable to load homepage projects:", error);
    return [];
  }
}

export async function getCachedPublishedProjects(): Promise<ProjectDTO[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(PROJECTS_CACHE_TAG);

  try {
    return await listProjects({ includeDrafts: false });
  } catch (error) {
    console.warn("[Projects] Unable to load published projects:", error);
    return [];
  }
}

export async function getCachedProjectBySlug(
  slug: string
): Promise<ProjectDTO | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(PROJECTS_CACHE_TAG);

  try {
    await connectDB();
    const doc = await Project.findOne({
      slug: slug.toLowerCase(),
      published: true,
    }).lean();
    if (!doc) return null;
    return serializeProject(doc as unknown as Record<string, unknown>);
  } catch (error) {
    console.warn("[Projects] Unable to load project by slug:", error);
    return null;
  }
}

export async function getProjectBySlugOrId(
  slugOrId: string,
  includeDrafts = false
): Promise<ProjectDTO> {
  await connectDB();

  const filter: Record<string, unknown> = isValidObjectId(slugOrId)
    ? { _id: slugOrId }
    : { slug: slugOrId.toLowerCase() };

  if (!includeDrafts) {
    filter.published = true;
  }

  const doc = await Project.findOne(filter).lean();
  if (!doc) {
    throw new HttpError(404, "Project not found");
  }
  return serializeProject(doc as unknown as Record<string, unknown>);
}

export async function createProject(
  data: CreateProjectInput
): Promise<ProjectDTO> {
  await connectDB();

  const slug = await ensureUniqueSlug(data.slug || data.title);
  const created = await Project.create({
    ...data,
    slug,
  });

  invalidateProjectsCache(slug);
  return serializeProject(
    created.toObject() as unknown as Record<string, unknown>
  );
}

export async function updateProject(
  slugOrId: string,
  data: UpdateProjectInput
): Promise<ProjectDTO> {
  await connectDB();

  const existing = await Project.findOne(
    isValidObjectId(slugOrId)
      ? { _id: slugOrId }
      : { slug: slugOrId.toLowerCase() }
  );

  if (!existing) {
    throw new HttpError(404, "Project not found");
  }

  const previousSlug = existing.slug;
  const updatePayload: Record<string, unknown> = { ...data };

  if (typeof data.slug === "string" && data.slug.trim()) {
    updatePayload.slug = await ensureUniqueSlug(
      data.slug,
      String(existing._id)
    );
  }

  const updated = await Project.findByIdAndUpdate(
    existing._id,
    { $set: updatePayload },
    { new: true, runValidators: true }
  ).lean();

  if (!updated) {
    throw new HttpError(404, "Project not found");
  }

  const dto = serializeProject(updated as unknown as Record<string, unknown>);
  invalidateProjectsCache(previousSlug);
  if (dto.slug !== previousSlug) {
    invalidateProjectsCache(dto.slug);
  }
  return dto;
}

export async function deleteProject(slugOrId: string): Promise<ProjectDTO> {
  await connectDB();

  const deleted = await Project.findOneAndDelete(
    isValidObjectId(slugOrId)
      ? { _id: slugOrId }
      : { slug: slugOrId.toLowerCase() }
  ).lean();

  if (!deleted) {
    throw new HttpError(404, "Project not found");
  }

  const dto = serializeProject(deleted as unknown as Record<string, unknown>);
  invalidateProjectsCache(dto.slug);
  return dto;
}
