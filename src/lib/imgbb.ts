import { HttpError } from "@/lib/api-response";

export const IMGBB_SUPPORTED_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
  "image/bmp",
]);

export const IMGBB_MAX_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export interface ImgBBUploadResult {
  url: string;
  displayUrl: string;
  deleteUrl?: string;
  size: number;
  width?: number;
  height?: number;
  mime?: string;
}

export function getImgBBApiKey(): string | undefined {
  const key =
    process.env.NEXT_PUBLIC_IMGBB_API_KEY || process.env.IMGBB_API_KEY;
  return key && key.trim() ? key.trim() : undefined;
}

export function isImgBBSupportedType(contentType: string): boolean {
  return IMGBB_SUPPORTED_TYPES.has(contentType.toLowerCase());
}

export async function uploadToImgBB(file: File): Promise<ImgBBUploadResult> {
  const apiKey = getImgBBApiKey();
  if (!apiKey) {
    throw new HttpError(
      500,
      "NEXT_PUBLIC_IMGBB_API_KEY is not configured in .env."
    );
  }

  if (file.size === 0 || file.size > IMGBB_MAX_SIZE_BYTES) {
    throw new HttpError(400, "Image must be between 1 byte and 10 MB.");
  }

  if (!isImgBBSupportedType(file.type)) {
    throw new HttpError(
      400,
      "ImgBB supports PNG, JPG, WEBP, GIF, and BMP images."
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const base64Image = buffer.toString("base64");

  const formData = new FormData();
  formData.append("image", base64Image);
  if (file.name) {
    const cleanName = file.name.replace(/\.[^.]+$/, "").slice(0, 64);
    if (cleanName) formData.append("name", cleanName);
  }

  const endpoint = `https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`;
  const response = await fetch(endpoint, {
    method: "POST",
    body: formData,
  });

  let json: {
    success?: boolean;
    data?: {
      url?: string;
      display_url?: string;
      delete_url?: string;
      size?: number;
      width?: number;
      height?: number;
      image?: { mime?: string };
    };
    error?: { message?: string };
  } | null = null;

  try {
    json = await response.json();
  } catch {
    json = null;
  }

  if (!response.ok || !json?.success || !json.data?.url) {
    const reason =
      json?.error?.message || `ImgBB upload failed (HTTP ${response.status}).`;
    throw new HttpError(502, reason);
  }

  return {
    url: json.data.url,
    displayUrl: json.data.display_url || json.data.url,
    deleteUrl: json.data.delete_url,
    size: json.data.size ?? file.size,
    width: json.data.width,
    height: json.data.height,
    mime: json.data.image?.mime || file.type,
  };
}
