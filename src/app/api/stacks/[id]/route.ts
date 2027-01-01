import { handleApiError, ok } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-guard";
import { parseJsonBody } from "@/lib/validation";
import { updateStackSchema } from "@/schemas/stack.schema";
import {
  deleteStack,
  getStackById,
  updateStack,
} from "@/services/stack.service";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const stack = await getStackById(id);
    return ok(stack);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    await requireAdmin(request);
    const { id } = await params;
    const data = await parseJsonBody(request, updateStackSchema);
    const updated = await updateStack(id, data);
    return ok(updated, 200, "Stack category updated");
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    await requireAdmin(request);
    const { id } = await params;
    const deleted = await deleteStack(id);
    return ok(deleted, 200, "Stack category deleted");
  } catch (error) {
    return handleApiError(error);
  }
}
