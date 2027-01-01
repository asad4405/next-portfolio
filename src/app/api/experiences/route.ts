import { handleApiError, ok } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-guard";
import { parseJsonBody } from "@/lib/validation";
import { createExperienceSchema } from "@/schemas/experience.schema";
import {
  createExperience,
  listExperiences,
} from "@/services/experience.service";

export async function GET() {
  try {
    const experiences = await listExperiences();
    return ok(experiences);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin(request);
    const data = await parseJsonBody(request, createExperienceSchema);
    const created = await createExperience(data);
    return ok(created, 201, "Experience created");
  } catch (error) {
    return handleApiError(error);
  }
}
