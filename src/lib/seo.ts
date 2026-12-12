import type {Metadata} from "next";
export const origin = new URL(process.env.SITE_URL || "https://luckya.vercel.app");

export function pageMeta(title:string, summary:string, path:string, image?:string):Metadata {
  const description = summary.replace(/\s+/g," ").trim().slice(0,160);
  const url = new URL(path,origin).href;
  const images = [new URL(image || "/Profile.webp",origin).href];
  return {
    title, description, alternates:{canonical:url},
    openGraph:{type:path==="/"?"website":"article",title,description,url,images},
    twitter:{card:"summary",title,description,images},
  };
}
