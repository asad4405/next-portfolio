import { handleApiError, ok } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-guard";
import { parseJsonBody } from "@/lib/validation";
import { createBirthdaySchema } from "@/schemas/birthday.schema";
import { createBirthday, listBirthdays } from "@/services/birthday.service";

export async function GET(request: Request) {
  try {
    await requireAdmin(request);
    const items = await listBirthdays();
    return ok(items);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin(request);
    const data = await parseJsonBody(request, createBirthdaySchema);
    const created = await createBirthday(data);
    return ok(created, 201, "Birthday wish created");
  } catch (error) {
    return handleApiError(error);
  }
}
