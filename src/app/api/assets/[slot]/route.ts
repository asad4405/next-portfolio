import { NextResponse } from "next/server";
import { handleApiError, HttpError, ok } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-guard";
import {
  getImgBBApiKey,
  isImgBBSupportedType,
  uploadToImgBB,
} from "@/lib/imgbb";
import { connectDB } from "@/lib/mongodb";
import {
  ASSET_SLOTS,
  SLOT_DEFAULT_URL,
  SLOT_TO_SETTINGS_FIELD,
  type AssetSlot,
} from "@/lib/site-settings-defaults";
import { Asset, SiteSettings } from "@/models";
import { invalidateSiteSettingsCache } from "@/services/settings.service";

const MAX_FALLBACK_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB for SVG/ICO fallback

const ALLOWED_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/svg+xml",
  "image/x-icon",
  "image/vnd.microsoft.icon",
  "image/gif",
  "image/bmp",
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

    // Some browsers leave .ico/.svg MIME type empty; fall back using file extension.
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
        "Unsupported file type. Upload PNG, JPG, WEBP, GIF, BMP, SVG, or ICO."
      );
    }

    const settingsField = SLOT_TO_SETTINGS_FIELD[slot];
    await connectDB();

    // Use ImgBB for raster images (PNG/JPG/WEBP/GIF/BMP) when API key is configured.
    if (getImgBBApiKey() && isImgBBSupportedType(contentType)) {
      const uploaded = await uploadToImgBB(file);

      await SiteSettings.findOneAndUpdate(
        { key: "main" },
        { $set: { key: "main", [settingsField]: uploaded.url } },
        { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
      );
      await Asset.findOneAndDelete({ slot });
      invalidateSiteSettingsCache();

      return ok(
        {
          slot,
          url: uploaded.url,
          field: settingsField,
          storage: "imgbb",
          contentType: uploaded.mime || contentType,
          size: uploaded.size,
        },
        201,
        "Uploaded to ImgBB and saved"
      );
    }

    // Fallback to MongoDB Asset collection for SVG/ICO (not supported by ImgBB)
    // or when NEXT_PUBLIC_IMGBB_API_KEY is not set.
    if (file.size === 0 || file.size > MAX_FALLBACK_SIZE_BYTES) {
      throw new HttpError(
        400,
        "SVG/ICO files must be between 1 byte and 2 MB."
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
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
        storage: "mongodb",
        contentType,
        size: buffer.length,
      },
      201,
      isImgBBSupportedType(contentType)
        ? "Uploaded to MongoDB (ImgBB key not configured)"
        : "Uploaded to MongoDB (ImgBB does not support SVG/ICO)"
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
