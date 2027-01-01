import { handleApiError, ok } from "@/lib/api-response";
import { getServerSession, requireAdmin } from "@/lib/auth-guard";
import { parseJsonBody } from "@/lib/validation";
import { updateBirthdaySchema } from "@/schemas/birthday.schema";
import {
  deleteBirthday,
  getBirthdayBySlugOrId,
  toPublicBirthday,
  updateBirthday,
} from "@/services/birthday.service";

interface RouteParams {
  params: Promise<{ slugOrId: string }>;
}

export async function GET(request: Request, { params }: RouteParams) {
  try {
    const { slugOrId } = await params;
    const session = await getServerSession(request);
    const role = (session?.user as { role?: string | null } | undefined)?.role;
    const isAdmin = Boolean(session && role === "admin");

    const item = await getBirthdayBySlugOrId(slugOrId);
    return ok(isAdmin ? item : toPublicBirthday(item));
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    await requireAdmin(request);
    const { slugOrId } = await params;
    const data = await parseJsonBody(request, updateBirthdaySchema);
    const updated = await updateBirthday(slugOrId, data);
    return ok(updated, 200, "Birthday wish updated");
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    await requireAdmin(request);
    const { slugOrId } = await params;
    const deleted = await deleteBirthday(slugOrId);
    return ok(deleted, 200, "Birthday wish deleted");
  } catch (error) {
    return handleApiError(error);
  }
}
