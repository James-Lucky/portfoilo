import ActivityLog from "@/models/ActivityLog.model";
import type { TUpdateCategory } from "@/types/PagesTypes";

export async function logActivity(category: TUpdateCategory, title: string, description: string) {
  try { await ActivityLog.create({category, title, description}); }
  catch { console.error("Failed to record CMS activity"); }
}
