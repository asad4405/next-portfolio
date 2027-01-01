import type { z } from "zod";
import { HttpError } from "@/lib/api-response";

export async function parseJsonBody<T extends z.ZodType>(
  request: Request,
  schema: T
): Promise<z.infer<T>> {
  const raw: unknown = await request.json();
  const result = schema.safeParse(raw);

  if (!result.success) {
    const details: Record<string, string[]> = {};
    for (const issue of result.error.issues) {
      const path = issue.path.length > 0 ? issue.path.join(".") : "_root";
      if (!details[path]) {
        details[path] = [];
      }
      details[path].push(issue.message);
    }
    throw new HttpError(400, "Validation failed", details);
  }

  return result.data;
}
