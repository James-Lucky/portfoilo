import { request } from "./request";
import type { TInquiryStatus } from "@/types/PagesTypes";

export interface Inquiry {
  _id:string;
  name:string;
  email:string;
  subject:string;
  message:string;
  createdAt:string;
  status:TInquiryStatus;
  reply?:string;
}
export const getInquiries = () => request<Inquiry[]>("inquiries");
export const setStatus = (id:string, status:TInquiryStatus) =>
  request<Inquiry>("inquiries/" + id, "PATCH", {status});
export const removeInquiry = (id:string) => request<null>("inquiries/" + id,"DELETE");
export const replyToInquiry = (id:string, reply:string) =>
  request<Inquiry>("inquiries/" + id + "/reply","POST",{reply});
