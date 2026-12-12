import {limited} from "@/lib/limits";
import { credentialRevision } from "@/lib/admin-session";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db";
import Admin from "@/models/Admin.model";
import { verifyPassword, createToken } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    if (req.headers.get("sec-fetch-site")==="cross-site") return new Response(null,{status:403});
    if (await limited(req,"login",12,300)) return NextResponse.json({error:"Try again later"},{status:429});
    const body: unknown = await req.json().catch(() => null);
    if (!body || typeof body !== "object" ||
        !("email" in body) || typeof body.email !== "string" || !body.email.trim() ||
        !("password" in body) || typeof body.password !== "string" || !body.password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }
    const email = body.email.trim();
    const password = body.password;
    if (Buffer.byteLength(password) > 72) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    const ownerId = process.env.ADMIN_OWNER_ID;
    if (!ownerId || !/^[a-f0-9]{24}$/i.test(ownerId)) {
      return NextResponse.json({ error: "Login unavailable" }, { status: 503 });
    }
    await connectToDatabase();

    // Database mein admin check karein
    const admin = await Admin.findOne({ _id: ownerId, email: email.toLowerCase() });
    
    if (!admin) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    // Password verify karein
    const isPasswordValid = await verifyPassword(password, admin.passwordHash);
    
    if (!isPasswordValid) {
      return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
    }

    // JWT Token generate karein
    const token = await createToken({ adminId: admin._id.toString(), email: admin.email, revision: credentialRevision(admin.passwordHash) });

    // Response banayein aur HTTP-only cookie set karein
    const response = NextResponse.json({ success: true, message: "Logged in successfully" });
    
    response.cookies.set({
      name: "admin_token",
      value: token,
      httpOnly: true, // Client-side JS isko read nahi kar sakti (Security)
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60, // 7 days in seconds
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Admin login failed", error instanceof Error ? error.name : "unknown");
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}