import { handleApiError, HttpError, ok } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-guard";
import { uploadToImgBB } from "@/lib/imgbb";

export async function POST(request: Request) {
  try {
    await requireAdmin(request);

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      throw new HttpError(400, "Please select an image file to upload.");
    }

    const uploaded = await uploadToImgBB(file);
    return ok(uploaded, 201, "Image uploaded to ImgBB");
  } catch (error) {
    return handleApiError(error);
  }
}
