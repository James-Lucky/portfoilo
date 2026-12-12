import { getAdminSession } from "@/lib/admin-session";
import { NextRequest } from "next/server";
import { connectToDatabase } from "@/lib/db";
import Website from "@/models/Website.model";
import { logActivity } from "@/lib/activity";
import { successResponse, errorResponse } from "@/lib/api-response";

export async function GET() {
  try {
    await connectToDatabase();
    const data = await Website.findOne();
    return successResponse(data);
  } catch {
    return errorResponse("Website request failed", 500);
  }
}

export async function PUT(req: NextRequest) {
  if (!(await getAdminSession())) return errorResponse("Unauthorized", 401);
  try {
    await connectToDatabase();
    const {profile, skills, projects, education, experiences, certifications, socials} = await req.json();
    if (!profile || !socials || ![skills, projects, education, experiences, certifications].every(Array.isArray)) {
      return errorResponse("Incomplete website data", 400);
    }
    const body = {profile, skills, projects, education, experiences, certifications, socials};

    const updated = await Website.findOneAndUpdate({}, {$set: body}, {
      runValidators: true,
      returnDocument: "after",
      upsert: true,
    });

    await logActivity("website", "Website updated", "Portfolio content saved");

    return successResponse(updated, "Website updated successfully");
  } catch {
    return errorResponse("Website request failed", 500);
  }
}