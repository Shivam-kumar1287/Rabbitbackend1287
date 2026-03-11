import nodemailer from "nodemailer";

function getTransporter() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const secure = String(process.env.SMTP_SECURE || "false").toLowerCase() === "true";
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) {
    throw new Error("SMTP is not configured. Please set SMTP_HOST/SMTP_USER/SMTP_PASS.");
  }

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
  });
}

export async function sendSummaryEmail({ to, summary }) {
  if (!to) throw new Error("Recipient email is required.");
  if (!summary) throw new Error("Summary is required.");

  const rawFrom = process.env.SMTP_FROM || process.env.SMTP_USER;
  const from = String(rawFrom || "").replace("${SMTP_USER}", process.env.SMTP_USER || "");
  if (!from) throw new Error("SMTP_FROM/SMTP_USER is not configured.");

  const transporter = getTransporter();

  await transporter.sendMail({
    from,
    to,
    subject: "Sales Insight Summary",
    text: summary,
  });
}
