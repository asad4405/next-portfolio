import { handleApiError, ok } from "@/lib/api-response";
import { getHomepageData } from "@/services/homepage.service";

export async function GET() {
  try {
    const data = await getHomepageData();
    return ok(data);
  } catch (error) {
    return handleApiError(error);
  }
}
