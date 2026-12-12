import { createHmac } from "node:crypto";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import Admin from "@/models/Admin.model";

export function credentialRevision(hash: string) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("Missing JWT secret");
  return createHmac("sha256", secret).update("owner-session:" + hash).digest("hex");
}

export async function getAdminSession() {
  const token = (await cookies()).get("admin_token")?.value;
  const claims = token && await verifyToken(token);
  if (!claims) return null;
  await connectToDatabase();
  const owner = await Admin.findById(process.env.ADMIN_OWNER_ID).select("email passwordHash");
  if (!owner || owner.email !== claims.email ||
      credentialRevision(owner.passwordHash) !== claims.revision) return null;
  return {adminId: String(owner._id), email: owner.email};
}
