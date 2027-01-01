import { handleApiError, ok } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-guard";
import { parseJsonBody } from "@/lib/validation";
import { createEducationSchema } from "@/schemas/education.schema";
import {
  createEducation,
  listEducation,
} from "@/services/education.service";

export async function GET() {
  try {
    const education = await listEducation();
    return ok(education);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin(request);
    const data = await parseJsonBody(request, createEducationSchema);
    const created = await createEducation(data);
    return ok(created, 201, "Education record created");
  } catch (error) {
    return handleApiError(error);
  }
}
