import { handleApiError, ok } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-guard";
import { parseJsonBody } from "@/lib/validation";
import { updateEducationSchema } from "@/schemas/education.schema";
import {
  deleteEducation,
  getEducationById,
  updateEducation,
} from "@/services/education.service";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const item = await getEducationById(id);
    return ok(item);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    await requireAdmin(request);
    const { id } = await params;
    const data = await parseJsonBody(request, updateEducationSchema);
    const updated = await updateEducation(id, data);
    return ok(updated, 200, "Education record updated");
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    await requireAdmin(request);
    const { id } = await params;
    const deleted = await deleteEducation(id);
    return ok(deleted, 200, "Education record deleted");
  } catch (error) {
    return handleApiError(error);
  }
}
