import { articleInput } from "@/lib/blog-input";
import { logActivity } from "@/lib/activity";
import { getAdminSession } from "@/lib/admin-session";
import { NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/db";
import Blog from "@/models/Blog.model";
import { successResponse, errorResponse } from "@/lib/api-response";

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");

    const session = await getAdminSession();
    if (!session && searchParams.has("admin")) return errorResponse("Unauthorized", 401);
    const query = session
      ? (status && status !== "all" ? { status } : {})
      : { status: "published" };
    const blogs = await Blog.find(query).sort({ updatedAt: -1 });

    return successResponse(blogs);
  } catch (err: unknown) {
    if (err instanceof Error && "code" in err && err.code === 11000) return errorResponse("Slug already in use", 409);
    return errorResponse("Article request failed", 500);
  }
}

export async function POST(req: NextRequest) {
  if (!(await getAdminSession())) return errorResponse("Unauthorized", 401);
  try {
    await connectToDatabase();
    const parsed = articleInput.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return errorResponse("Check article title, slug, category and content.", 400);
    const body = parsed.data;

    const newBlog = await Blog.create(body);

    await logActivity("blog", newBlog.status === "published" ? "Article published" : "Draft saved", newBlog.title);

    return successResponse(newBlog, "Article created", 201);
  } catch (err: unknown) {
    if (err instanceof Error && "code" in err && err.code === 11000) return errorResponse("Slug already in use", 409);
    return errorResponse("Article request failed", 500);
  }
}