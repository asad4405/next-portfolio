import { handleApiError, ok } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-guard";
import { parseJsonBody } from "@/lib/validation";
import { updateExperienceSchema } from "@/schemas/experience.schema";
import {
  deleteExperience,
  getExperienceById,
  updateExperience,
} from "@/services/experience.service";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const experience = await getExperienceById(id);
    return ok(experience);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    await requireAdmin(request);
    const { id } = await params;
    const data = await parseJsonBody(request, updateExperienceSchema);
    const updated = await updateExperience(id, data);
    return ok(updated, 200, "Experience updated");
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    await requireAdmin(request);
    const { id } = await params;
    const deleted = await deleteExperience(id);
    return ok(deleted, 200, "Experience deleted");
  } catch (error) {
    return handleApiError(error);
  }
}
