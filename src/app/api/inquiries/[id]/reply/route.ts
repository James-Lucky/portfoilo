import { connectToDatabase } from "@/lib/db";
import { getAdminSession } from "@/lib/admin-session";
import { successResponse, errorResponse } from "@/lib/api-response";
import { logActivity } from "@/lib/activity";
import Inquiry from "@/models/Inquiry.model";
import { z } from "zod";
import { sendReply } from "@/lib/mailer";
type Context = { params: Promise<{id:string}> };

export async function POST(req: Request, {params}: Context) {
  if (!(await getAdminSession())) return errorResponse("Unauthorized", 401);
  const { id } = await params;
  if (!/^[a-f0-9]{24}$/i.test(id)) return errorResponse("Invalid ID", 400);
  const input = z.object({reply:z.string().trim().min(1).max(5000)}).safeParse(await req.json().catch(() => null));
  if (!input.success) return errorResponse("Check the reply text.", 400);
  await connectToDatabase();
  const item = await Inquiry.findById(id);
  if (!item) return errorResponse("Not found", 404);
  try {
    await sendReply(item.email, item.subject, input.data.reply);
  } catch { return errorResponse("Email delivery failed. Check Gmail SMTP settings.", 422); }
  item.reply = input.data.reply;
  item.status = "replied";
  try { await item.save(); }
  catch { return errorResponse("Email sent but status could not be saved. Do not resend.", 422); }
  await logActivity("inquiry", "Reply sent", item.subject);
  return successResponse(item);
}
