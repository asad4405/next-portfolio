import { handleApiError, ok } from "@/lib/api-response";
import { parseJsonBody } from "@/lib/validation";
import { unlockBirthdaySchema } from "@/schemas/birthday.schema";
import { verifyBirthdayPasscode } from "@/services/birthday.service";

interface RouteParams {
  params: Promise<{ slugOrId: string }>;
}

export async function POST(request: Request, { params }: RouteParams) {
  try {
    const { slugOrId } = await params;
    const { code } = await parseJsonBody(request, unlockBirthdaySchema);
    const unlocked = await verifyBirthdayPasscode(slugOrId, code);
    return ok({ unlocked }, unlocked ? 200 : 401);
  } catch (error) {
    return handleApiError(error);
  }
}
