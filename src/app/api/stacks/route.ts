import { handleApiError, ok } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-guard";
import { parseJsonBody } from "@/lib/validation";
import { createStackSchema } from "@/schemas/stack.schema";
import { createStack, listStacks } from "@/services/stack.service";

export async function GET() {
  try {
    const stacks = await listStacks();
    return ok(stacks);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin(request);
    const data = await parseJsonBody(request, createStackSchema);
    const created = await createStack(data);
    return ok(created, 201, "Stack category created");
  } catch (error) {
    return handleApiError(error);
  }
}
