import { handleApiError, ok } from "@/lib/api-response";
import { getServerSession, requireAdmin } from "@/lib/auth-guard";
import { parseJsonBody } from "@/lib/validation";
import { updateBlogSchema } from "@/schemas/blog.schema";
import {
  deleteBlog,
  getBlogBySlugOrId,
  updateBlog,
} from "@/services/blog.service";

interface RouteParams {
  params: Promise<{ slugOrId: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { slugOrId } = await params;
    const session = await getServerSession(request);
    const role = (session?.user as { role?: string | null } | undefined)?.role;
    const includeDrafts = Boolean(session && role === "admin");

    const blog = await getBlogBySlugOrId(slugOrId, includeDrafts);
    return ok(blog);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    await requireAdmin(request);
    const { slugOrId } = await params;
    const data = await parseJsonBody(request, updateBlogSchema);
    const updated = await updateBlog(slugOrId, data);
    return ok(updated, 200, "Blog post updated");
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    await requireAdmin(request);
    const { slugOrId } = await params;
    const deleted = await deleteBlog(slugOrId);
    return ok(deleted, 200, "Blog post deleted");
  } catch (error) {
    return handleApiError(error);
  }
}
