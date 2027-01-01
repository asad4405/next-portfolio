import { handleApiError, ok } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-guard";
import { parseJsonBody } from "@/lib/validation";
import { createContactSchema } from "@/schemas/contact.schema";
import {
  createContactMessage,
  listContactMessages,
} from "@/services/contact.service";

export async function GET(request: Request) {
  try {
    await requireAdmin(request);
    const { searchParams } = new URL(request.url);
    const unreadOnly = searchParams.get("unread") === "true";
    const messages = await listContactMessages(unreadOnly);
    return ok(messages);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const data = await parseJsonBody(request, createContactSchema);
    const created = await createContactMessage(data);
    return ok(created, 201, "Message sent successfully");
  } catch (error) {
    return handleApiError(error);
  }
}
