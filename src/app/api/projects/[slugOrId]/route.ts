import { handleApiError, ok } from "@/lib/api-response";
import { getServerSession, requireAdmin } from "@/lib/auth-guard";
import { parseJsonBody } from "@/lib/validation";
import { updateProjectSchema } from "@/schemas/project.schema";
import {
  deleteProject,
  getProjectBySlugOrId,
  updateProject,
} from "@/services/project.service";

interface RouteParams {
  params: Promise<{ slugOrId: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { slugOrId } = await params;
    const session = await getServerSession(request);
    const role = (session?.user as { role?: string | null } | undefined)?.role;
    const includeDrafts = Boolean(session && role === "admin");

    const project = await getProjectBySlugOrId(slugOrId, includeDrafts);
    return ok(project);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    await requireAdmin(request);
    const { slugOrId } = await params;
    const data = await parseJsonBody(request, updateProjectSchema);
    const updated = await updateProject(slugOrId, data);
    return ok(updated, 200, "Project updated");
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    await requireAdmin(request);
    const { slugOrId } = await params;
    const deleted = await deleteProject(slugOrId);
    return ok(deleted, 200, "Project deleted");
  } catch (error) {
    return handleApiError(error);
  }
}
