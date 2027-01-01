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
    const messages: string[] = [];

    for (const issue of result.error.issues) {
      const path = issue.path.length > 0 ? issue.path.join(".") : "_root";
      if (!details[path]) {
        details[path] = [];
      }
      details[path].push(issue.message);

      const label =
        path === "_root"
          ? ""
          : `${path
              .replace(/\./g, " ")
              .replace(/([a-z])([A-Z])/g, "$1 $2")
              .replace(/^./, (ch) => ch.toUpperCase())}: `;
      messages.push(`${label}${issue.message}`);
    }

    const summary =
      messages.length > 0
        ? `Validation failed — ${messages.join(" | ")}`
        : "Validation failed";

    throw new HttpError(400, summary, details);
  }

  return result.data;
}
