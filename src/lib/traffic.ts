import mongoose from "mongoose";
import type { TAnalyticsRange } from "@/types/PagesTypes";

const schema = new mongoose.Schema({
  visitor: {type:String,required:true},
  kind: {type:String,enum:["home","article","project"],required:true},
  label: String,
  at: {type:Date,default:Date.now,expires:200*86400},
});
export const Visit = mongoose.models.Visit ?? mongoose.model("Visit",schema);

export async function report(range:TAnalyticsRange, today:Date) {
  const start = new Date(today);
  const months = range === "6m";
  if (months) start.setUTCMonth(start.getUTCMonth()-5,1);
  else start.setUTCDate(start.getUTCDate()-(range==="7d"?6:29));
  const count = range==="7d"?7:6;
  const width = range==="30d"?5:1;
  const buckets = Array.from({length:count},(_,i)=>{
    const d = new Date(start);
    if (months) d.setUTCMonth(start.getUTCMonth()+i);
    else d.setUTCDate(start.getUTCDate()+i*width);
    return d;
  });
  const rank = (kind:string) => [
    {$match:{kind}},{$group:{_id:"$label",total:{$sum:1}}},
    {$sort:{total:-1 as const,_id:1 as const}},{$limit:5},
  ];
  const pages = {$match:{kind:{$ne:"project"}}};
  const unique = {views:{$sum:1}, ids:{$addToSet:"$visitor"}};
  const [summary] = await Visit.aggregate([
    {$match:{at:{$gte:start}}},
    {$facet:{
      totals:[pages,{$group:{_id:null,...unique}},{$project:{views:1,visitors:{$size:"$ids"}}}],
      points:[pages,{$bucket:{groupBy:"$at",boundaries:[...buckets,new Date(today.getTime()+86400000)],output:unique}},
        {$project:{views:1,visitors:{$size:"$ids"}}}],
      projects:rank("project"),articles:rank("article"),
    }},
  ]);
  return {
    views:summary.totals[0]?.views ?? 0, visitors:summary.totals[0]?.visitors ?? 0,
    projects:summary.projects,articles:summary.articles,
    points:buckets.map(date=>{
      const entry = summary.points.find((row:{_id:Date})=>row._id.getTime()===date.getTime());
      const label = date.toLocaleDateString("en-GB",{timeZone:"UTC",...(months?{month:"short"}:width===5?{day:"numeric",month:"short"}:{weekday:"short"})});
      return {label,views:entry?.views ?? 0,visitors:entry?.visitors ?? 0};
    }),
  };
}
