import { handleApiError, ok } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-guard";
import { parseJsonBody } from "@/lib/validation";
import { createTrainingSchema } from "@/schemas/training.schema";
import { createTraining, listTrainings } from "@/services/training.service";

export async function GET() {
  try {
    const trainings = await listTrainings();
    return ok(trainings);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin(request);
    const data = await parseJsonBody(request, createTrainingSchema);
    const created = await createTraining(data);
    return ok(created, 201, "Training record created");
  } catch (error) {
    return handleApiError(error);
  }
}
