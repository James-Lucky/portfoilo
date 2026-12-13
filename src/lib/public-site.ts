import { cache } from "react";
import type { IWebsiteCMSData } from "@/types/PagesTypes";
import type { Article } from "@/components/v1/Portfolio";
import { connectToDatabase } from "./db";
import Website from "@/models/Website.model";
import Blog from "@/models/Blog.model";
import { originalSite } from "./original-site";

export function safeUrl(input?: string) {
  const value = input?.trim() ?? "";
  if (/^\/(?![\\/])/.test(value)) return value;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" || url.protocol === "http:") return url.href;
  } catch { return ""; }
  return "";
}

function publicSite(data: IWebsiteCMSData): IWebsiteCMSData {
  const site: IWebsiteCMSData = JSON.parse(JSON.stringify(data));
  site.profile.avatarUrl = safeUrl(site.profile.avatarUrl);
  site.profile.resumeUrl = safeUrl(site.profile.resumeUrl);
  for (const key of Object.keys(site.socials) as (keyof typeof site.socials)[]) {
    if (key !== "email") site.socials[key] = safeUrl(site.socials[key]);
  }
  for (const item of site.projects) {
    item.imageUrl = safeUrl(item.imageUrl);
    item.liveUrl = safeUrl(item.liveUrl);
    item.githubUrl = safeUrl(item.githubUrl);
  }
  for (const item of site.certifications) {
    item.imageUrl = safeUrl(item.imageUrl);
    item.credentialUrl = safeUrl(item.credentialUrl);
  }
  for (const item of site.experiences) item.companyUrl = safeUrl(item.companyUrl);
  return site;
}

async function readPortfolio(): Promise<{site:IWebsiteCMSData; articles:Article[]}> {
  await connectToDatabase();
  const [content, articles] = await Promise.all([
    Website.findOne().select("-_id -__v -createdAt -updatedAt"),
    Blog.find({status:"published"}).select("title slug category excerpt -_id").sort({createdAt:-1}).lean(),
  ]);
  return {site:publicSite(content ?? originalSite), articles};
}

export const loadPortfolio = cache(async () => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const deadline = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error("Portfolio query timed out")), 3000);
    });
    return await Promise.race([readPortfolio(), deadline]);
  } catch (error) {
    console.warn("Serving bundled portfolio", error instanceof Error ? error.name : "Unknown error");
    return {site: publicSite(originalSite), articles: [] as Article[]};
  } finally {
    clearTimeout(timer);
  }
});
