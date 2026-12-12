import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const schema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  subject: { type: String, required: true },
  message: { type: String, required: true },
  status: { type: String, enum: ["new", "replied", "archived"], default: "new" },
  reply: String,
}, {timestamps: true});

type Inquiry = InferSchemaType<typeof schema>;
export default (mongoose.models.Inquiry as Model<Inquiry> | undefined) ??
  mongoose.model<Inquiry>("Inquiry", schema);
