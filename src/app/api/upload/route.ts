import Resume from "@/models/Resume.model";
import { getAdminSession } from "@/lib/admin-session";
import { NextRequest } from "next/server";
import cloudinary from "@/lib/cloudinary";
import { successResponse, errorResponse } from "@/lib/api-response";

export async function POST(req: NextRequest) {
  if (!(await getAdminSession())) return errorResponse("Unauthorized", 401);
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!(file instanceof File)) {
      return errorResponse("No file provided", 400);
    }

    if (!["image/jpeg","image/png","image/webp","application/pdf"].includes(file.type) ||
        !file.size || file.size > 4 * 1024 * 1024) {
      return errorResponse("Choose a JPG, PNG, WebP or PDF up to 4 MB.", 400);
    }
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const isPdf = file.type === "application/pdf";

    if (isPdf) {
      if (!buffer.subarray(0,5).equals(Buffer.from("%PDF-")) || !buffer.subarray(-2048).includes("%%EOF")) {
        return errorResponse("Invalid PDF file",400);
      }
      const id = crypto.randomUUID();
      await Resume.create({_id:id,data:buffer});
      return successResponse({url:"/api/resume/"+id, originalName:file.name});
    }
    const uploadResult = await new Promise<{ secure_url: string }>((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: "portfolio_cms",
          resource_type: "image",
        },
        (error, result) => {
          if (error || !result) reject(error);
          else resolve(result);
        }
      );
      uploadStream.end(buffer);
    });

    return successResponse(
      { url: uploadResult.secure_url, originalName: file.name },
      "File uploaded successfully"
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Upload failed";
    return errorResponse(message, 500);
  }
}