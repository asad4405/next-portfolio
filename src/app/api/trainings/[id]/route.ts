import { handleApiError, ok } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-guard";
import { parseJsonBody } from "@/lib/validation";
import { updateTrainingSchema } from "@/schemas/training.schema";
import {
  deleteTraining,
  getTrainingById,
  updateTraining,
} from "@/services/training.service";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const item = await getTrainingById(id);
    return ok(item);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    await requireAdmin(request);
    const { id } = await params;
    const data = await parseJsonBody(request, updateTrainingSchema);
    const updated = await updateTraining(id, data);
    return ok(updated, 200, "Training record updated");
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    await requireAdmin(request);
    const { id } = await params;
    const deleted = await deleteTraining(id);
    return ok(deleted, 200, "Training record deleted");
  } catch (error) {
    return handleApiError(error);
  }
}
