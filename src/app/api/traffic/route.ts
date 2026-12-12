import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { limited, digest } from "@/lib/limits";
import { Visit } from "@/lib/traffic";
import Blog from "@/models/Blog.model";
import Website from "@/models/Website.model";
import { originalSite } from "@/lib/original-site";
import type {IWebsiteProject} from "@/types/PagesTypes";

const event = z.object({kind:z.enum(["home","article","project"]),key:z.string().max(300)});
export async function POST(req: NextRequest) {
  if (req.headers.get("sec-fetch-site") === "cross-site" || Number(req.headers.get("content-length")) > 2048)
    return new Response(null,{status:403});
  const input = event.safeParse(await req.json().catch(()=>null));
  if (!input.success) return new Response(null,{status:400});
  if (await limited(req,"traffic",120,60)) return new Response(null,{status:429});
  const {kind,key} = input.data;
  let label = "Home";
  if (kind==="article") label = (await Blog.findOne({slug:key,status:"published"}).select("title"))?.title;
  if (kind==="project") {
    const site = await Website.findOne().select("projects").lean();
    label = (site ?? originalSite).projects.find((p:IWebsiteProject)=>p.id===key)?.title;
  }
  if (!label) return new Response(null,{status:404});
  const previous = req.cookies.get("portfolio_visit")?.value;
  const id = previous && /^[a-f0-9-]{36}$/.test(previous) ? previous : crypto.randomUUID();
  await Visit.create({kind,label,visitor:digest("visit:"+id)});
  const response = new NextResponse(null,{status:204});
  if (id!==previous) response.cookies.set("portfolio_visit",id,{
    httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"lax",maxAge:180*86400,path:"/api/traffic",
  });
  return response;
}
