import { handleApiError, ok } from "@/lib/api-response";
import { getServerSession, requireAdmin } from "@/lib/auth-guard";
import { parseJsonBody } from "@/lib/validation";
import { createProjectSchema } from "@/schemas/project.schema";
import { createProject, listProjects } from "@/services/project.service";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const wantsAll = searchParams.get("all") === "true";

    let includeDrafts = false;
    if (wantsAll) {
      const session = await getServerSession(request);
      const role = (session?.user as { role?: string | null } | undefined)?.role;
      includeDrafts = Boolean(session && role === "admin");
    }

    const limitParam = searchParams.get("limit");
    const limit = limitParam ? Number(limitParam) : undefined;

    const projects = await listProjects({
      includeDrafts,
      homeOnly: searchParams.get("home") === "true",
      limit: limit && Number.isFinite(limit) && limit > 0 ? limit : undefined,
      category: searchParams.get("category") || undefined,
      tech: searchParams.get("tech") || undefined,
      q: searchParams.get("q") || undefined,
    });

    return ok(projects);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin(request);
    const data = await parseJsonBody(request, createProjectSchema);
    const created = await createProject(data);
    return ok(created, 201, "Project created");
  } catch (error) {
    return handleApiError(error);
  }
}
