import {limited} from "@/lib/limits";
import { connectToDatabase } from "@/lib/db";
import { getAdminSession } from "@/lib/admin-session";
import { successResponse, errorResponse } from "@/lib/api-response";
import { logActivity } from "@/lib/activity";
import Inquiry from "@/models/Inquiry.model";
import { z } from "zod";

const schema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.email().max(254),
  subject: z.string().trim().min(1).max(180).regex(/^[^\r\n]+$/),
  message: z.string().trim().min(1).max(5000),
});

export async function GET() {
  if (!(await getAdminSession())) return errorResponse("Unauthorized", 401);
  try {
    await connectToDatabase();
    return successResponse(await Inquiry.find().sort({createdAt:-1}).lean());
  } catch { return errorResponse("Cannot load inbox", 500); }
}

export async function POST(req: Request) {
  if (req.headers.get("sec-fetch-site") === "cross-site") return errorResponse("Forbidden",403);
  if (Number(req.headers.get("content-length")) > 32768) return errorResponse("Message too large",413);
  const body:unknown = await req.json().catch(() => null);
  if (body && typeof body === "object" && "companyUrl" in body && body.companyUrl) {
    return successResponse(null,"Inquiry received",201);
  }
  const input = schema.safeParse(body);
  if (!input.success) return errorResponse("Check your name, email, subject and message.", 400);
  try {
    await connectToDatabase();
    if (await limited(req,"contact",5,600) ||
        await limited(req,"sender",3,600,input.data.email.toLowerCase())) {
      return errorResponse("Too many messages. Please try again in 10 minutes.",429);
    }
    await Inquiry.create(input.data);
    await logActivity("inquiry", "New inquiry", input.data.subject);
    return successResponse(null, "Inquiry received", 201);
  } catch { return errorResponse("Could not save inquiry", 500); }
}
