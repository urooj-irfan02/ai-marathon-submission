import "server-only";
import nodemailer from "nodemailer";
import { IDEAFEST } from "@/lib/config";
import { env } from "@/lib/env";

export interface EmailSendResult {
  sent: boolean;
  reason?: "not_configured" | "send_failed";
  error?: string;
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function wrapEmailLayout({
  eyebrow,
  title,
  accentColor,
  bodyHtml,
}: {
  eyebrow: string;
  title: string;
  accentColor: string;
  bodyHtml: string;
}) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body style="margin:0;padding:24px;background-color:#FAF8F5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#1A1614;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;margin:0 auto;background-color:#FFFFFF;border:1px solid #E1D9CC;border-radius:6px;overflow:hidden;">
    <tr>
      <td style="height:4px;background-color:${accentColor};font-size:0;line-height:0;">&nbsp;</td>
    </tr>
    <tr>
      <td style="padding:28px 28px 16px;">
        <p style="margin:0;font-size:11px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:#615850;">
          ${escapeHtml(eyebrow)}
        </p>
        <h1 style="margin:8px 0 0;font-size:22px;line-height:1.3;font-weight:700;color:#1A1614;">
          ${escapeHtml(title)}
        </h1>
      </td>
    </tr>
    <tr>
      <td style="padding:0 28px 24px;font-size:14px;line-height:1.6;color:#2E2926;">
        ${bodyHtml}
      </td>
    </tr>
    <tr>
      <td style="padding:16px 28px;background-color:#F3EFE8;border-top:1px solid #E1D9CC;font-size:12px;color:#615850;">
        <strong>${escapeHtml(IDEAFEST.organizer)}</strong>, ${escapeHtml(IDEAFEST.department)}, Indus University<br />
        ${escapeHtml(IDEAFEST.date)} | ${escapeHtml(IDEAFEST.time)} | ${escapeHtml(IDEAFEST.venue)}
      </td>
    </tr>
  </table>
</body>
</html>`;
}

async function sendMail({
  to,
  subject,
  html,
  text,
}: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<EmailSendResult> {
  const smtp = env.smtp;
  if (!smtp) {
    console.warn("[email] SMTP_USER/SMTP_PASS not set; skipping email send.");
    return { sent: false, reason: "not_configured" };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: smtp.host,
      port: smtp.port,
      secure: smtp.port === 465,
      auth: {
        user: smtp.user,
        pass: smtp.pass,
      },
    });

    await transporter.sendMail({
      from: smtp.from,
      to,
      subject,
      text,
      html,
    });
    return { sent: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("[email] send failed:", message);
    return { sent: false, reason: "send_failed", error: message };
  }
}

export async function sendIdeafestReceivedEmail(params: {
  to: string;
  leaderName: string;
  teamName: string;
  projectTitle: string;
  referenceId: string;
  transactionId: string;
}) {
  const subject = `IDEAFEST 2027 Registration Received (${params.referenceId})`;
  const text = [
    `Assalam-o-Alaikum ${params.leaderName},`,
    "",
    `Your registration for ${IDEAFEST.title} has been received and is currently Pending Review.`,
    "",
    `Reference ID: ${params.referenceId}`,
    `Team Name: ${params.teamName}`,
    `Project Title: ${params.projectTitle}`,
    `Transaction ID: ${params.transactionId}`,
    "",
    "Our team will verify your PKR 500 Easypaisa payment screenshot and send you another email as soon as your registration is approved or if any issue needs fixing.",
    "",
    `Event: ${IDEAFEST.date}, ${IDEAFEST.time}`,
    `Venue: ${IDEAFEST.venue}`,
    "",
    `Regards,`,
    `${IDEAFEST.organizer}, Indus University`,
  ].join("\n");

  const html = wrapEmailLayout({
    eyebrow: "IDEAFEST 2027 · Registration Received",
    title: "We have received your registration",
    accentColor: "#A8550A",
    bodyHtml: `
      <p style="margin:0 0 12px;">Assalam-o-Alaikum <strong>${escapeHtml(params.leaderName)}</strong>,</p>
      <p style="margin:0 0 16px;">Your team registration for <strong>${escapeHtml(IDEAFEST.title)}</strong> has been received and is currently <strong>Pending Review</strong>. Please wait while our organizers verify your PKR 500 payment proof.</p>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F7F3EC;border:1px solid #E1D9CC;border-radius:4px;margin:0 0 16px;">
        <tr><td style="padding:10px 14px;border-bottom:1px solid #E1D9CC;font-size:12px;color:#615850;">Reference ID</td><td style="padding:10px 14px;border-bottom:1px solid #E1D9CC;font-family:monospace;font-weight:700;text-align:right;color:#1A1614;">${escapeHtml(params.referenceId)}</td></tr>
        <tr><td style="padding:10px 14px;border-bottom:1px solid #E1D9CC;font-size:12px;color:#615850;">Team Name</td><td style="padding:10px 14px;border-bottom:1px solid #E1D9CC;font-weight:600;text-align:right;color:#1A1614;">${escapeHtml(params.teamName)}</td></tr>
        <tr><td style="padding:10px 14px;border-bottom:1px solid #E1D9CC;font-size:12px;color:#615850;">Project Title</td><td style="padding:10px 14px;border-bottom:1px solid #E1D9CC;font-weight:600;text-align:right;color:#1A1614;">${escapeHtml(params.projectTitle)}</td></tr>
        <tr><td style="padding:10px 14px;font-size:12px;color:#615850;">Transaction ID</td><td style="padding:10px 14px;font-family:monospace;text-align:right;color:#1A1614;">${escapeHtml(params.transactionId)}</td></tr>
      </table>
      <p style="margin:0;">Save your Reference ID. You will receive another email once your payment is verified and your registration is approved.</p>
    `,
  });

  return sendMail({ to: params.to, subject, html, text });
}

export async function sendIdeafestApprovedEmail(params: {
  to: string;
  leaderName: string;
  teamName: string;
  projectTitle: string;
  referenceId: string;
  adminNote?: string | null;
}) {
  const subject = `IDEAFEST 2027 Registration Approved (${params.referenceId})`;
  const noteBlock = params.adminNote
    ? `\nOrganizer Note: ${params.adminNote}\n`
    : "";
  const text = [
    `Assalam-o-Alaikum ${params.leaderName},`,
    "",
    `Congratulations! Your team registration for ${IDEAFEST.title} has been APPROVED.`,
    "",
    `Reference ID: ${params.referenceId}`,
    `Team Name: ${params.teamName}`,
    `Project Title: ${params.projectTitle}`,
    noteBlock,
    `Date: ${IDEAFEST.date}`,
    `Time: ${IDEAFEST.time}`,
    `Venue: ${IDEAFEST.venue}`,
    "",
    "Please arrive on time with your project presentation ready. We look forward to seeing your team at IDEAFEST 2027!",
    "",
    "Regards,",
    `${IDEAFEST.organizer}, Indus University`,
  ].join("\n");

  const html = wrapEmailLayout({
    eyebrow: "IDEAFEST 2027 · Registration Approved",
    title: "Your team is confirmed!",
    accentColor: "#167C56",
    bodyHtml: `
      <p style="margin:0 0 12px;">Assalam-o-Alaikum <strong>${escapeHtml(params.leaderName)}</strong>,</p>
      <p style="margin:0 0 16px;">Congratulations! Your PKR 500 payment has been verified and your registration for <strong>${escapeHtml(IDEAFEST.title)}</strong> is officially <strong>Approved</strong>.</p>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F7F3EC;border:1px solid #E1D9CC;border-radius:4px;margin:0 0 16px;">
        <tr><td style="padding:10px 14px;border-bottom:1px solid #E1D9CC;font-size:12px;color:#615850;">Reference ID</td><td style="padding:10px 14px;border-bottom:1px solid #E1D9CC;font-family:monospace;font-weight:700;text-align:right;color:#1A1614;">${escapeHtml(params.referenceId)}</td></tr>
        <tr><td style="padding:10px 14px;border-bottom:1px solid #E1D9CC;font-size:12px;color:#615850;">Team Name</td><td style="padding:10px 14px;border-bottom:1px solid #E1D9CC;font-weight:600;text-align:right;color:#1A1614;">${escapeHtml(params.teamName)}</td></tr>
        <tr><td style="padding:10px 14px;font-size:12px;color:#615850;">Project Title</td><td style="padding:10px 14px;font-weight:600;text-align:right;color:#1A1614;">${escapeHtml(params.projectTitle)}</td></tr>
      </table>
      ${
        params.adminNote
          ? `<div style="margin:0 0 16px;padding:12px 14px;background-color:#ECF7F2;border:1px solid #B6DFCE;border-radius:4px;font-size:13px;"><strong>Organizer Note:</strong> ${escapeHtml(params.adminNote)}</div>`
          : ""
      }
      <p style="margin:0;">Please arrive on time at <strong>${escapeHtml(IDEAFEST.venue)}</strong> with your working prototype and 2 to 3 minute video presentation ready.</p>
    `,
  });

  return sendMail({ to: params.to, subject, html, text });
}

export async function sendIdeafestRejectedEmail(params: {
  to: string;
  leaderName: string;
  teamName: string;
  projectTitle: string;
  referenceId: string;
  reason: string;
}) {
  const subject = `IDEAFEST 2027 Registration Update (${params.referenceId})`;
  const text = [
    `Assalam-o-Alaikum ${params.leaderName},`,
    "",
    `Your team registration for ${IDEAFEST.title} (${params.referenceId}) could not be approved at this time.`,
    "",
    `Team Name: ${params.teamName}`,
    `Project Title: ${params.projectTitle}`,
    `Reason for Rejection: ${params.reason}`,
    "",
    "Please review the reason above and contact the Computing AI Society organizers if you need help resolving this issue.",
    "",
    "Regards,",
    `${IDEAFEST.organizer}, Indus University`,
  ].join("\n");

  const html = wrapEmailLayout({
    eyebrow: "IDEAFEST 2027 · Action Required",
    title: "Your registration could not be approved",
    accentColor: "#C4161C",
    bodyHtml: `
      <p style="margin:0 0 12px;">Assalam-o-Alaikum <strong>${escapeHtml(params.leaderName)}</strong>,</p>
      <p style="margin:0 0 16px;">Thank you for applying to <strong>${escapeHtml(IDEAFEST.title)}</strong>. Unfortunately, your registration (<strong>${escapeHtml(params.referenceId)}</strong>) for team <strong>${escapeHtml(params.teamName)}</strong> was <strong>Rejected</strong> after review.</p>
      <div style="margin:0 0 16px;padding:12px 14px;background-color:#FCEEEF;border:1px solid #E9B9BE;border-radius:4px;font-size:13px;color:#7A1219;">
        <p style="margin:0 0 4px;font-size:11px;font-weight:700;letter-spacing:0.05em;text-transform:uppercase;">Reason for Rejection</p>
        <p style="margin:0;white-space:pre-wrap;">${escapeHtml(params.reason)}</p>
      </div>
      <p style="margin:0;">Please contact the Computing AI Society team if you believe this was a mistake or need assistance correcting your payment proof.</p>
    `,
  });

  return sendMail({ to: params.to, subject, html, text });
}
