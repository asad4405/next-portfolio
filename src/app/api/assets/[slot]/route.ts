import { NextResponse } from "next/server";
import { handleApiError, HttpError, ok } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-guard";
import { connectDB } from "@/lib/mongodb";
import {
  ASSET_SLOTS,
  SLOT_DEFAULT_URL,
  SLOT_TO_SETTINGS_FIELD,
  type AssetSlot,
} from "@/lib/site-settings-defaults";
import { Asset, SiteSettings } from "@/models";
import { invalidateSiteSettingsCache } from "@/services/settings.service";

const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB

const ALLOWED_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/svg+xml",
  "image/x-icon",
  "image/vnd.microsoft.icon",
  "image/gif",
]);

function isValidSlot(slot: string): slot is AssetSlot {
  return (ASSET_SLOTS as readonly string[]).includes(slot);
}

interface RouteParams {
  params: Promise<{ slot: string }>;
}

export async function GET(_request: Request, { params }: RouteParams) {
  try {
    const { slot } = await params;
    if (!isValidSlot(slot)) {
      throw new HttpError(400, "Invalid asset slot");
    }

    await connectDB();
    const asset = await Asset.findOne({ slot }).lean();
    if (!asset || !asset.data) {
      throw new HttpError(404, "Asset not found");
    }

    const bytes = new Uint8Array(asset.data as unknown as ArrayBuffer);

    return new NextResponse(bytes, {
      status: 200,
      headers: {
        "Content-Type": asset.contentType,
        "Content-Length": String(bytes.byteLength),
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request, { params }: RouteParams) {
  try {
    await requireAdmin(request);
    const { slot } = await params;
    if (!isValidSlot(slot)) {
      throw new HttpError(400, "Invalid asset slot");
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      throw new HttpError(400, "Please select an image file to upload");
    }

    if (file.size === 0 || file.size > MAX_FILE_SIZE_BYTES) {
      throw new HttpError(400, "File must be between 1 byte and 2 MB");
    }

    // Some browsers leave .ico MIME type empty; fall back using file extension.
    let contentType = file.type;
    if (!contentType && file.name.toLowerCase().endsWith(".ico")) {
      contentType = "image/x-icon";
    }
    if (!contentType && file.name.toLowerCase().endsWith(".svg")) {
      contentType = "image/svg+xml";
    }

    if (!ALLOWED_TYPES.has(contentType)) {
      throw new HttpError(
        400,
        "Unsupported file type. Upload PNG, JPG, WEBP, SVG, GIF, or ICO."
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    await connectDB();
    await Asset.findOneAndUpdate(
      { slot },
      {
        $set: {
          slot,
          filename: file.name,
          contentType,
          size: buffer.length,
          data: buffer,
        },
      },
      { upsert: true, new: true, runValidators: true }
    );

    const version = Date.now();
    const publicUrl = `/api/assets/${slot}?v=${version}`;
    const settingsField = SLOT_TO_SETTINGS_FIELD[slot];

    await SiteSettings.findOneAndUpdate(
      { key: "main" },
      { $set: { key: "main", [settingsField]: publicUrl } },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    );

    invalidateSiteSettingsCache();

    return ok(
      {
        slot,
        url: publicUrl,
        field: settingsField,
        contentType,
        size: buffer.length,
      },
      201,
      "Asset uploaded successfully"
    );
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    await requireAdmin(request);
    const { slot } = await params;
    if (!isValidSlot(slot)) {
      throw new HttpError(400, "Invalid asset slot");
    }

    await connectDB();
    await Asset.findOneAndDelete({ slot });

    const defaultUrl = SLOT_DEFAULT_URL[slot];
    const settingsField = SLOT_TO_SETTINGS_FIELD[slot];

    await SiteSettings.findOneAndUpdate(
      { key: "main" },
      { $set: { key: "main", [settingsField]: defaultUrl } },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
    );

    invalidateSiteSettingsCache();

    return ok(
      { slot, url: defaultUrl, field: settingsField },
      200,
      "Asset reset to default"
    );
  } catch (error) {
    return handleApiError(error);
  }
}
