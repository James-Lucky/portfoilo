import type { MetadataRoute } from "next";
import { origin } from "@/lib/seo";
import { connectToDatabase } from "@/lib/db";
import Blog from "@/models/Blog.model";

export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connectToDatabase();
  const posts = await Blog.find({status:"published"}).select("slug updatedAt").lean();
  return [{url:origin.href},...posts.map((post:{slug:string;updatedAt:Date})=>({
    url:new URL("/blog/"+encodeURIComponent(post.slug),origin).href,lastModified:post.updatedAt,
  }))];
}
