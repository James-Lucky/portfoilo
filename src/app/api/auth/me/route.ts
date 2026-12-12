import { getAdminSession } from "@/lib/admin-session";
import { successResponse, errorResponse } from "@/lib/api-response";

export async function GET() {
  const session = await getAdminSession();
  return session ? successResponse(session, "Authenticated") : errorResponse("Unauthorized", 401);
}
