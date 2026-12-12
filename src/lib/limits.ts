import { createHmac } from "node:crypto";
import mongoose from "mongoose";
import { connectToDatabase } from "./db";

export function digest(value: string) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("Missing signing key");
  return createHmac("sha256", secret).update(value).digest("hex");
}

const schema = new mongoose.Schema({
  _id: String, count: Number, expires: {type:Date,expires:0},
});
const Bucket = mongoose.models.RequestBucket ?? mongoose.model("RequestBucket",schema);

export async function limited(req: Request, kind: string, max: number, seconds: number, key?:string) {
  const source = key ?? (process.env.VERCEL ? req.headers.get("x-forwarded-for")?.split(",")[0].trim() : null) ?? "local";
  const duration = seconds*1000;
  const slot = Math.floor(Date.now()/duration);
  const id = digest([kind,source,slot].join(":"));
  await connectToDatabase();
  const bucket = await Bucket.findOneAndUpdate({_id:id}, {
    $inc:{count:1}, $setOnInsert:{expires:new Date((slot+2)*duration)},
  },{upsert:true,returnDocument:"after"});
  return bucket.count > max;
}
