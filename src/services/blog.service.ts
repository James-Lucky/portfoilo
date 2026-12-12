import type { IBlogItem, IBlogPayload, TBlogFilter } from "@/types/PagesTypes";
import { request } from "./request";

type RecordData = IBlogPayload & { _id: string; updatedAt: string };
function article({ _id, ...fields }: RecordData): IBlogItem {
  return { ...fields, id: _id };
}
export async function getBlogs(status: TBlogFilter = "all") {
  return (await request<RecordData[]>("blogs?admin=1&status=" + status)).map(article);
}
export async function createBlog(data: IBlogPayload) {
  return article(await request<RecordData>("blogs", "POST", data));
}
export async function updateBlog(id: string, data: Partial<IBlogPayload>) {
  return article(await request<RecordData>("blogs/" + id, "PATCH", data));
}
export const deleteBlog = (id: string) => request<null>("blogs/" + id, "DELETE");
