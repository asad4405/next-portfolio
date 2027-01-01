import { handleApiError, ok } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-guard";
import { parseJsonBody } from "@/lib/validation";
import { updateContactSchema } from "@/schemas/contact.schema";
import {
  deleteContactMessage,
  getContactMessageById,
  updateContactMessage,
} from "@/services/contact.service";

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  try {
    await requireAdmin(request);
    const { id } = await params;
    const message = await getContactMessageById(id);
    return ok(message);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    await requireAdmin(request);
    const { id } = await params;
    const data = await parseJsonBody(request, updateContactSchema);
    const updated = await updateContactMessage(id, data);
    return ok(updated, 200, "Message updated");
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    await requireAdmin(request);
    const { id } = await params;
    const deleted = await deleteContactMessage(id);
    return ok(deleted, 200, "Message deleted");
  } catch (error) {
    return handleApiError(error);
  }
}
