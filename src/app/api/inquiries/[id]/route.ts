import { connectToDatabase } from "@/lib/db";
import { getAdminSession } from "@/lib/admin-session";
import { successResponse, errorResponse } from "@/lib/api-response";
import { logActivity } from "@/lib/activity";
import Inquiry from "@/models/Inquiry.model";
import { z } from "zod";
type Context = { params: Promise<{id:string}> };

export async function PATCH(req: Request, {params}: Context) {
  if (!(await getAdminSession())) return errorResponse("Unauthorized", 401);
  const { id } = await params;
  if (!/^[a-f0-9]{24}$/i.test(id)) return errorResponse("Invalid ID", 400);
  const input = z.object({status:z.enum(["archived","new","replied"])}).safeParse(await req.json().catch(() => null));
  if (!input.success) return errorResponse("Invalid status", 400);
  await connectToDatabase();
  const item = await Inquiry.findByIdAndUpdate(id, input.data, {returnDocument: "after"});
  if (!item) return errorResponse("Not found", 404);
  await logActivity("inquiry", "Inquiry " + item.status, item.subject);
  return successResponse(item);
}

export async function DELETE(_req: Request, {params}: Context) {
  if (!(await getAdminSession())) return errorResponse("Unauthorized", 401);
  const { id } = await params;
  if (!/^[a-f0-9]{24}$/i.test(id)) return errorResponse("Invalid ID", 400);
  await connectToDatabase();
  const item = await Inquiry.findByIdAndDelete(id);
  if (!item) return errorResponse("Not found", 404);
  await logActivity("inquiry", "Inquiry deleted", "Removed from inbox");
  return successResponse(null);
}
