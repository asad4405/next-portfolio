import { handleApiError, ok } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-guard";
import { parseJsonBody } from "@/lib/validation";
import { siteSettingsUpdateSchema } from "@/schemas/settings.schema";
import {
  getSiteSettings,
  upsertSiteSettings,
} from "@/services/settings.service";

export async function GET() {
  try {
    const settings = await getSiteSettings();
    return ok(settings);
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(request: Request) {
  try {
    await requireAdmin(request);
    const data = await parseJsonBody(request, siteSettingsUpdateSchema);
    const updated = await upsertSiteSettings(data);
    return ok(updated, 200, "SEO & branding settings saved");
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    await requireAdmin(request);
    const data = await parseJsonBody(request, siteSettingsUpdateSchema);
    const updated = await upsertSiteSettings(data);
    return ok(updated, 200, "SEO & branding settings updated");
  } catch (error) {
    return handleApiError(error);
  }
}
