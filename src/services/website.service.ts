import type { IWebsiteCMSData } from "@/types/PagesTypes";
import { request } from "./request";

export const getWebsiteCMS = () => request<IWebsiteCMSData | null>("website");
export const updateWebsiteCMS = (data: IWebsiteCMSData) =>
  request<IWebsiteCMSData>("website", "PUT", data);

export async function uploadMedia(file: File) {
  const form = new FormData();
  form.append("file", file);
  return (await request<{url:string}>("upload", "POST", form)).url;
}
