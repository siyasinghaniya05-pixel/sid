import { Resend } from "resend";
import { siteConfig } from "@/config/site";
import type { SubmissionPayload } from "@/lib/validation";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function formatSubmissionSummary(payload: SubmissionPayload): {
  subject: string;
  rows: Array<[string, string]>;
} {
  switch (payload.type) {
    case "contact":
      return {
        subject: `[${siteConfig.name}] Contact: ${payload.help_topic} — ${payload.name}`,
        rows: [
          ["Type", "Contact Inquiry"],
          ["Topic", payload.help_topic],
          ["Name", payload.name],
          ["Email", payload.email],
          ["Phone", payload.phone],
          ["Message", payload.message || "—"],
        ],
      };
    case "quote":
      return {
        subject: `[${siteConfig.name}] Project Request: ${payload.name}`,
        rows: [
          ["Type", "Build a Project Request"],
          ["Name", payload.name],
          ["Email", payload.email],
          ["Phone", payload.phone],
          ["Problem Statement", payload.problem_statement],
        ],
      };
    case "project_inquiry":
      return {
        subject: `[${siteConfig.name}] Project Inquiry: ${payload.project_name} — ${payload.name}`,
        rows: [
          ["Type", "Project Inquiry / Purchase"],
          ["Project", payload.project_name],
          ["Intent", payload.inquiry_intent],
          ["Name", payload.name],
          ["Email", payload.email],
          ["Phone", payload.phone],
          ["Message", payload.message || "—"],
        ],
      };
    case "workshop_booking":
      return {
        subject: `[${siteConfig.name}] Workshop Request: ${payload.college_name} (${payload.student_count} participants)`,
        rows: [
          ["Submission Type", "Workshop Booking"],
          ["Institution / Organization", payload.college_name],
          ["Type", payload.organization_type || "—"],
          ["Contact Person", payload.contact_person],
          ["Phone", payload.contact_phone || "—"],
          ["Email", payload.contact_email || "—"],
          ["Preferred Date", payload.preferred_date],
          ["Alternate Date", payload.alternate_date || "—"],
          ["Participants", String(payload.student_count)],
          ["Notes", payload.notes || "—"],
        ],
      };
    case "career_application":
      return {
        subject: `[${siteConfig.name}] Career Application: ${payload.name} — ${payload.opening_title || "General Application"}`,
        rows: [
          ["Type", "Career Application"],
          ["Role / Opening", payload.opening_title || "General Application"],
          ["Name", payload.name],
          ["Email", payload.email],
          ["Phone", payload.phone],
          ["College / Company", payload.college],
          ["Branch", payload.branch],
          ["Year", payload.year || "—"],
          ["Skills", payload.skills],
          [
            "Weekly Hours",
            payload.weekly_hours !== null && payload.weekly_hours !== undefined
              ? String(payload.weekly_hours)
              : "—",
          ],
          ["Resume Link", payload.resume_url || "—"],
        ],
      };
    case "early_access":
      return {
        subject: `[${siteConfig.name}] ${siteConfig.platform.name} Updates: ${payload.email}`,
        rows: [
          ["Type", `${siteConfig.platform.name} Updates`],
          ["Email", payload.email],
        ],
      };
  }
}

export async function sendSubmissionNotification(
  payload: SubmissionPayload,
  overrideRecipient?: string,
  submissionId?: string
): Promise<{ sent: boolean; skipped?: boolean; error?: string }> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { sent: false, skipped: true };
  }

  const toEmail =
    process.env.COMPANY_NOTIFICATION_EMAIL || overrideRecipient || "";
  if (!toEmail) {
    return { sent: false, skipped: true };
  }

  const rawFrom = process.env.RESEND_FROM_EMAIL?.trim();
  const addressMatch = rawFrom?.match(/<([^>]+)>/);
  const senderAddress = addressMatch ? addressMatch[1] : rawFrom || "onboarding@resend.dev";
  const fromEmail = `${siteConfig.name} <${senderAddress}>`;

  const baseUrl = siteConfig.url.replace(/\/$/, "");
  const adminUrl = `${baseUrl}/admin?type=${encodeURIComponent(payload.type)}${
    submissionId ? `&id=${encodeURIComponent(submissionId)}` : ""
  }`;

  const { subject, rows } = formatSubmissionSummary(payload);

  const htmlRows = rows
    .map(
      ([label, val]) => `
        <tr>
          <td style="padding:8px 12px;border:1px solid #DDD0BC;font-weight:600;color:#2B1A12;background:#F7F1E8;width:180px;">${escapeHtml(label)}</td>
          <td style="padding:8px 12px;border:1px solid #DDD0BC;color:#2B1A12;white-space:pre-wrap;">${escapeHtml(val)}</td>
        </tr>`
    )
    .join("");

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:640px;margin:0 auto;">
      <h2 style="color:#2B1A12;margin-bottom:12px;">New Website Submission</h2>
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        ${htmlRows}
      </table>
      <p style="margin-top:20px;">
        <a href="${escapeHtml(adminUrl)}" style="display:inline-block;padding:10px 18px;background:#5C3A21;color:#FFFBF5;text-decoration:none;border-radius:6px;font-weight:600;font-size:14px;">
          View in admin
        </a>
      </p>
      <p style="margin-top:20px;color:#6B5848;font-size:13px;">— ${escapeHtml(siteConfig.name)}</p>
    </div>
  `;

  const text = `${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\nView in admin: ${adminUrl}\n\n— ${siteConfig.name}`;

  try {
    const resend = new Resend(apiKey);
    const { error } = await resend.emails.send({
      from: fromEmail,
      to: [toEmail],
      subject,
      html,
      text,
    });

    if (error) {
      return { sent: false, error: error.message };
    }
    return { sent: true };
  } catch (err) {
    return {
      sent: false,
      error: err instanceof Error ? err.message : "Email send failed",
    };
  }
}
