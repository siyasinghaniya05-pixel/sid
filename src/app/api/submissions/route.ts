import { NextResponse, after } from "next/server";
import { submissionSchema, type SubmissionPayload } from "@/lib/validation";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { createSupabaseAnonClient, getSiteSettings } from "@/lib/supabase/public";
import { sendSubmissionNotification } from "@/lib/email";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const MIN_SUBMIT_ELAPSED_MS = 2000;

// In-memory fallback set for duplicate early-access emails when DB is unconfigured
const fallbackEarlyAccessEmails = new Set<string>();

interface PersistResult {
  persisted: boolean;
  submissionId?: string;
  duplicate?: boolean;
  invalidProject?: boolean;
}

function logAndThrowSupabaseError(
  type: SubmissionPayload["type"],
  table: string,
  error: {
    code?: string;
    message: string;
    details?: string | null;
    hint?: string | null;
  }
): never {
  console.error("Supabase submission insert error:", {
    type,
    table,
    code: error.code ?? null,
    message: error.message,
    details: error.details ?? null,
    hint: error.hint ?? null,
  });
  throw new Error(`Submission insert failed (${table})`);
}

async function persistSubmission(payload: SubmissionPayload): Promise<PersistResult> {
  const supabase = createSupabaseAnonClient();
  const submissionId = crypto.randomUUID();

  if (!supabase) {
    if (payload.type === "project_inquiry") {
      return { persisted: false, invalidProject: true };
    }
    if (payload.type === "early_access") {
      if (fallbackEarlyAccessEmails.has(payload.email)) {
        return { persisted: false, duplicate: true };
      }
      fallbackEarlyAccessEmails.add(payload.email);
    }
    return { persisted: false, submissionId };
  }

  switch (payload.type) {
    case "contact": {
      const { error } = await supabase.from("contact_inquiries").insert({
        id: submissionId,
        name: payload.name,
        email: payload.email,
        phone: payload.phone,
        help_topic: payload.help_topic,
        message: payload.message,
        status: "New",
      });
      if (error) {
        logAndThrowSupabaseError(payload.type, "contact_inquiries", error);
      }
      return { persisted: true, submissionId };
    }

    case "quote": {
      const { error } = await supabase.from("quote_requests").insert({
        id: submissionId,
        name: payload.name,
        email: payload.email,
        phone: payload.phone,
        problem_statement: payload.problem_statement,
        status: "New",
      });
      if (error) {
        logAndThrowSupabaseError(payload.type, "quote_requests", error);
      }
      return { persisted: true, submissionId };
    }

    case "project_inquiry": {
      if (!UUID_REGEX.test(payload.project_id)) {
        return { persisted: false, invalidProject: true };
      }

      const { data: projectRow, error: projectErr } = await supabase
        .from("projects")
        .select("id, title")
        .eq("id", payload.project_id)
        .eq("is_published", true)
        .maybeSingle();

      if (projectErr) {
        console.error("Supabase project lookup error:", {
          code: projectErr.code ?? null,
          message: projectErr.message,
          details: projectErr.details ?? null,
        });
      }

      if (projectErr || !projectRow) {
        return { persisted: false, invalidProject: true };
      }

      const { error } = await supabase.from("project_inquiries").insert({
        id: submissionId,
        project_id: projectRow.id,
        project_name: projectRow.title,
        name: payload.name,
        email: payload.email,
        phone: payload.phone,
        inquiry_intent: payload.inquiry_intent,
        message: payload.message || "",
        status: "New",
      });
      if (error) {
        logAndThrowSupabaseError(payload.type, "project_inquiries", error);
      }
      return { persisted: true, submissionId };
    }

    case "workshop_booking": {
      const { error } = await supabase.from("workshop_bookings").insert({
        id: submissionId,
        college_name: payload.college_name,
        organization_type: payload.organization_type || null,
        contact_person: payload.contact_person,
        contact_phone: payload.contact_phone || "",
        contact_email: payload.contact_email || "",
        preferred_date: payload.preferred_date,
        alternate_date: payload.alternate_date || null,
        student_count: payload.student_count,
        notes: payload.notes || "",
        status: "New",
      });
      if (error) {
        logAndThrowSupabaseError(payload.type, "workshop_bookings", error);
      }
      return { persisted: true, submissionId };
    }

    case "career_application": {
      const { error } = await supabase.from("career_applications").insert({
        id: submissionId,
        name: payload.name,
        email: payload.email,
        phone: payload.phone,
        college: payload.college,
        branch: payload.branch,
        year: payload.year || "",
        skills: payload.skills,
        weekly_hours:
          payload.weekly_hours !== null && payload.weekly_hours !== undefined
            ? payload.weekly_hours
            : null,
        resume_url: payload.resume_url || "",
        opening_title: payload.opening_title || "General Application",
        status: "New",
      });
      if (error) {
        logAndThrowSupabaseError(payload.type, "career_applications", error);
      }
      return { persisted: true, submissionId };
    }

    case "early_access": {
      const { error } = await supabase.from("early_access_signups").insert({
        id: submissionId,
        email: payload.email,
        status: "New",
      });
      if (error) {
        if (error.code === "23505") {
          return { persisted: true, duplicate: true };
        }
        logAndThrowSupabaseError(payload.type, "early_access_signups", error);
      }
      return { persisted: true, submissionId };
    }
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();

    // 1. Honeypot check before schema errors leak anything
    if (typeof body?.website === "string" && body.website.trim().length > 0) {
      return NextResponse.json(
        { error: "Submission rejected. Please refresh and try again." },
        { status: 400 }
      );
    }

    // 2. Reject submissions made under 2 seconds after page load
    const loadedAt = Number(body?.loaded_at);
    const now = Date.now();
    if (
      !Number.isFinite(loadedAt) ||
      loadedAt <= 0 ||
      now - loadedAt < MIN_SUBMIT_ELAPSED_MS
    ) {
      return NextResponse.json(
        {
          error:
            "Submission sent too quickly. Please review your details and try again.",
        },
        { status: 400 }
      );
    }

    // 3. Shared Zod validation & sanitization
    const parsed = submissionSchema.safeParse(body);
    if (!parsed.success) {
      console.error("Submission Zod validation error:", {
        type: body?.type ?? "unknown",
        issues: parsed.error.flatten().fieldErrors,
      });
      return NextResponse.json(
        {
          error: "Please check the highlighted fields and try again.",
          issues: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    // 4. Rate limit: 5 submissions per IP per 10 minutes per form
    const ip = getClientIp(request);
    const rate = checkRateLimit(
      `submissions:${parsed.data.type}:${ip}`,
      5,
      10 * 60 * 1000
    );
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error:
            "Too many submissions from your connection. Please wait a few minutes and try again.",
        },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        }
      );
    }

    // 5. Persist via parameterized Supabase client (no SELECT returning on anon)
    const dbResult = await persistSubmission(parsed.data);

    if (dbResult.invalidProject) {
      return NextResponse.json(
        { error: "Selected project was not found or is no longer available." },
        { status: 400 }
      );
    }

    if (dbResult.duplicate) {
      return NextResponse.json(
        {
          ok: true,
          duplicate: true,
          persisted: dbResult.persisted,
          emailed: false,
          message: "You're already on the list",
        },
        { status: 200 }
      );
    }

    // 6. Send Resend email notification after HTTP response via Next.js after()
    after(async () => {
      try {
        const settings = await getSiteSettings();
        const emailResult = await sendSubmissionNotification(
          parsed.data,
          settings.contact_email,
          dbResult.submissionId
        );
        if (!emailResult.sent && !emailResult.skipped) {
          console.error(
            "Resend email warning (non-blocking):",
            emailResult.error
          );
        }
      } catch (emailErr) {
        console.error("Resend email error (non-blocking):", emailErr);
      }
    });

    return NextResponse.json(
      {
        ok: true,
        persisted: dbResult.persisted,
        emailed: false,
        message: "Submission received successfully.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Submission API error:", err);
    return NextResponse.json(
      {
        error:
          "Something went wrong while processing your submission. Please try again shortly.",
      },
      { status: 500 }
    );
  }
}
