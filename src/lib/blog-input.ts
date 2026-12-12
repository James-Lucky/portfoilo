import { cleanArticle } from "@/lib/article-html";
import { z } from "zod";

export const articleInput = z.object({
  title: z.string().trim().min(1).max(300),
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  content: z.string().trim().min(1).transform(cleanArticle).pipe(z.string().trim().min(1)),
  status: z.enum(["draft","published"]),
  excerpt: z.string().optional(),
  featuredImage: z.string().optional(),
  category: z.enum(["Technology","Development","Programming","AI & ML","Design","Business","Other"]).optional(),
});
