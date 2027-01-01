import { handleApiError, HttpError, ok } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-guard";
import { parseJsonBody } from "@/lib/validation";
import { profileUpdateSchema } from "@/schemas/profile.schema";
import { getProfile, upsertProfile } from "@/services/profile.service";

export async function GET() {
  try {
    const profile = await getProfile();
    if (!profile) {
      throw new HttpError(
        404,
        "Profile not found. Run the seed script or PUT /api/profile first."
      );
    }
    return ok(profile);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(request: Request) {
  try {
    await requireAdmin(request);
    const data = await parseJsonBody(request, profileUpdateSchema);
    const updated = await upsertProfile(data);
    return ok(updated, 200, "Profile saved successfully");
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    await requireAdmin(request);
    const data = await parseJsonBody(request, profileUpdateSchema);
    const updated = await upsertProfile(data);
    return ok(updated, 200, "Profile updated successfully");
  } catch (error) {
    return handleApiError(error);
  }
}
