import nodemailer from "nodemailer";

export async function sendReply(to: string, subject: string, text: string) {
  const user = process.env.SMTP_EMAIL;
  const pass = process.env.SMTP_PASSWORD?.replace(/\s/g, "");
  if (!user || !pass) throw new Error("Missing SMTP configuration");
  const smtp = nodemailer.createTransport({ service: "gmail", auth: { user, pass } });
  await smtp.sendMail({ from: user, to, subject: "Re: " + subject, text });
}
