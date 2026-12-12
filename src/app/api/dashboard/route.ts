import { report } from "@/lib/traffic";
import { getAdminSession } from "@/lib/admin-session";
import { connectToDatabase } from "@/lib/db";
import { successResponse, errorResponse } from "@/lib/api-response";
import Blog from "@/models/Blog.model";
import Inquiry from "@/models/Inquiry.model";
import Website from "@/models/Website.model";
import ActivityLog, {type IActivityLogDocument} from "@/models/ActivityLog.model";
import type { Dashboard } from "@/services/dashboard.service";

export async function GET() {
  if (!(await getAdminSession())) return errorResponse("Unauthorized", 401);
  try {
    await connectToDatabase();
    const today = new Date();
    today.setUTCHours(0,0,0,0);
    const [live, drafts, site, inbox, unread, recent, week, month, halfYear] = await Promise.all([
      Blog.countDocuments({status:"published"}),
      Blog.countDocuments({status:"draft"}),
      Website.findOne().select("projects").lean(),
      Inquiry.countDocuments(),
      Inquiry.countDocuments({status:"new"}),
      ActivityLog.find().sort({createdAt:-1}).limit(5),
      report("7d",today), report("30d",today), report("6m",today),
    ]);
    const payload: Dashboard = {
      metrics: [
        {id:"articles", label:"Published articles", value:String(live), change:"Live", isPositive:true, helperText:"Visible to readers"},
        {id:"drafts", label:"Draft articles", value:String(drafts), change:"Private", isPositive:false, helperText:"Saved in the editor"},
        {id:"projects", label:"Projects", value:String(site?.projects?.length ?? 0), change:"Website", isPositive:true, helperText:"Saved in your portfolio"},
        {id:"inbox", label:"Client inquiries", value:String(inbox), change:unread+" new", isPositive:!unread, helperText:"Including archived messages"},
      ],
      recent: recent.map((item: IActivityLogDocument) => ({
        id:String(item._id), title:item.title, description:item.description,
        category:item.category, timestamp:item.createdAt.toISOString(),
      })),
      activity: {"7d":week,"30d":month,"6m":halfYear},
    };
    return successResponse(payload);
  } catch { return errorResponse("Cannot load dashboard", 500); }
}
