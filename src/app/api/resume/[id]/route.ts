import Resume from "@/models/Resume.model";
import { connectToDatabase } from "@/lib/db";

export async function GET(_req:Request,{params}:{params:Promise<{id:string}>}) {
  const {id}=await params;
  if(!/^[0-9a-f-]{36}$/.test(id)) return new Response(null,{status:404});
  await connectToDatabase();
  const doc=await Resume.findById(id);
  if(!doc) return new Response(null,{status:404});
  return new Response(new Uint8Array(doc.data),{headers:{
    "Content-Type":"application/pdf","Content-Disposition":'inline; filename="resume.pdf"',
    "X-Content-Type-Options":"nosniff","Cache-Control":"public, max-age=3600",
  }});
}
