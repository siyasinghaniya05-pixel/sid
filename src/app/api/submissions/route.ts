import { NextResponse } from "next/server";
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

async function persistSubmission(payload: SubmissionPayload): Promise<PersistResult> {
  const supabase = createSupabaseAnonClient();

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
    return { persisted: false };
  }

  switch (payload.type) {
    case "contact": {
      const { data, error } = await supabase
        .from("contact_inquiries")
        .insert({
          name: payload.name,
          email: payload.email,
          phone: payload.phone,
          help_topic: payload.help_topic,
          message: payload.message,
          status: "New",
        })
        .select("id")
        .single();
      if (error) throw new Error(error.message);
      return { persisted: true, submissionId: data?.id };
    }

    case "quote": {
      const { data, error } = await supabase
        .from("quote_requests")
        .insert({
          name: payload.name,
          email: payload.email,
          phone: payload.phone,
          problem_statement: payload.problem_statement,
          budget_range: payload.budget_range,
          timeline: payload.timeline,
          status: "New",
        })
        .select("id")
        .single();
      if (error) throw new Error(error.message);
      return { persisted: true, submissionId: data?.id };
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

      if (projectErr || !projectRow) {
        return { persisted: false, invalidProject: true };
      }

      const { data, error } = await supabase
        .from("project_inquiries")
        .insert({
          project_id: projectRow.id,
          project_name: projectRow.title,
          name: payload.name,
          email: payload.email,
          phone: payload.phone,
          inquiry_intent: payload.inquiry_intent,
          message: payload.message || "",
          status: "New",
        })
        .select("id")
        .single();
      if (error) throw new Error(error.message);
      return { persisted: true, submissionId: data?.id };
    }

    case "workshop_booking": {
      const { data, error } = await supabase
        .from("workshop_bookings")
        .insert({
          college_name: payload.college_name,
          contact_person: payload.contact_person,
          contact_phone: payload.contact_phone || "",
          contact_email: payload.contact_email || "",
          preferred_date: payload.preferred_date,
          alternate_date: payload.alternate_date || null,
          student_count: payload.student_count,
          notes: payload.notes || "",
          status: "New",
        })
        .select("id")
        .single();
      if (error) throw new Error(error.message);
      return { persisted: true, submissionId: data?.id };
    }

    case "internship_application": {
      const { data, error } = await supabase
        .from("internship_applications")
        .insert({
          name: payload.name,
          email: payload.email,
          phone: payload.phone,
          college: payload.college,
          branch: payload.branch,
          year: payload.year,
          skills: payload.skills,
          weekly_hours: payload.weekly_hours,
          resume_url: payload.resume_url || "",
          opening_title: payload.opening_title || "General Track",
          status: "New",
        })
        .select("id")
        .single();
      if (error) throw new Error(error.message);
      return { persisted: true, submissionId: data?.id };
    }

    case "early_access": {
      const { data, error } = await supabase
        .from("early_access_signups")
        .insert({
          email: payload.email,
          status: "New",
        })
        .select("id")
        .single();
      if (error) {
        if (error.code === "23505") {
          return { persisted: true, duplicate: true };
        }
        throw new Error(error.message);
      }
      return { persisted: true, submissionId: data?.id };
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
    if (!Number.isFinite(loadedAt) || loadedAt <= 0 || now - loadedAt < MIN_SUBMIT_ELAPSED_MS) {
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

    // 5. Persist via parameterized Supabase client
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

    // 6. Send email notification (never fails the user's saved submission)
    const settings = await getSiteSettings();
    const emailResult = await sendSubmissionNotification(
      parsed.data,
      settings.contact_email,
      dbResult.submissionId
    );
    if (!emailResult.sent && !emailResult.skipped) {
      console.warn("Resend email warning:", emailResult.error);
    }

    return NextResponse.json(
      {
        ok: true,
        persisted: dbResult.persisted,
        emailed: emailResult.sent,
        message: "Submission received successfully.",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Submission error:", err);
    return NextResponse.json(
      {
        error:
          "Something went wrong while processing your submission. Please try again shortly.",
      },
      { status: 500 }
    );
  }
}
