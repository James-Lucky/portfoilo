import { articleInput } from "@/lib/blog-input";
import { logActivity } from "@/lib/activity";
import { getAdminSession } from "@/lib/admin-session";
import { NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/db";
import Blog from "@/models/Blog.model";
import { successResponse, errorResponse } from "@/lib/api-response";

interface IParams {
  params: Promise<{ id: string }>;
}

export async function GET(_req: NextRequest, { params }: IParams) {
  try {
    await connectToDatabase();
    const { id } = await params;
    const blog = (await getAdminSession())
      ? await Blog.findById(id)
      : await Blog.findOne({ _id: id, status: "published" });
    if (!blog) return errorResponse("Blog not found", 404);
    return successResponse(blog);
  } catch (err: unknown) {
    if (err instanceof Error && "code" in err && err.code === 11000) return errorResponse("Slug already in use", 409);
    return errorResponse("Article request failed", 500);
  }
}

export async function PATCH(req: NextRequest, { params }: IParams) {
  if (!(await getAdminSession())) return errorResponse("Unauthorized", 401);
  try {
    await connectToDatabase();
    const { id } = await params;
    const parsed = articleInput.partial().safeParse(await req.json().catch(() => null));
    if (!parsed.success) return errorResponse("Check article title, slug, category and content.", 400);
    const body = parsed.data;

    const updated = await Blog.findByIdAndUpdate(id, {$set:body}, { returnDocument: "after", runValidators:true });
    if (!updated) return errorResponse("Blog not found", 404);

    await logActivity("blog", updated.status === "published" ? "Published article updated" : "Draft updated", updated.title);
    return successResponse(updated, "Article updated");
  } catch (err: unknown) {
    if (err instanceof Error && "code" in err && err.code === 11000) return errorResponse("Slug already in use", 409);
    return errorResponse("Article request failed", 500);
  }
}

export async function DELETE(_req: NextRequest, { params }: IParams) {
  if (!(await getAdminSession())) return errorResponse("Unauthorized", 401);
  try {
    await connectToDatabase();
    const { id } = await params;
    const deleted = await Blog.findByIdAndDelete(id);
    if (!deleted) return errorResponse("Blog not found", 404);

    await logActivity("blog", "Article deleted", deleted.title);
    return successResponse(null, "Article deleted");
  } catch (err: unknown) {
    if (err instanceof Error && "code" in err && err.code === 11000) return errorResponse("Slug already in use", 409);
    return errorResponse("Article request failed", 500);
  }
}