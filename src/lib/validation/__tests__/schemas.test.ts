import { describe, expect, it } from "vitest";
import {
  adminLoginSchema,
  contactFormSchema,
  earlyAccessFormSchema,
  internshipApplicationFormSchema,
  internshipOpeningInputSchema,
  isValidStatusTransition,
  normalizePhone,
  projectInputSchema,
  projectInquiryFormSchema,
  quoteFormSchema,
  sanitizeText,
  siteSettingsSchema,
  submissionNoteInputSchema,
  submissionStatusSchema,
  workshopBookingFormSchema,
  workshopPhotoInputSchema,
  workshopQuoteInputSchema,
} from "@/lib/validation";

function futureDate(daysAhead: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + daysAhead);
  return d.toISOString().slice(0, 10);
}

describe("Sanitization & Phone Normalization", () => {
  it("strips script/style tags and HTML tags and trims whitespace", () => {
    expect(sanitizeText("  <b>Hello</b> <script>alert(1)</script> World  ")).toBe(
      "Hello  World"
    );
    expect(sanitizeText("   <img src=x onerror=alert(1)>   ")).toBe("");
  });

  it("normalizes Indian mobile numbers and accepts E.164 international fallback", () => {
    expect(normalizePhone("9876543210")).toBe("+919876543210");
    expect(normalizePhone("09876543210")).toBe("+919876543210");
    expect(normalizePhone("+91 98765-43210")).toBe("+919876543210");
    expect(normalizePhone("5876543210")).toBeNull();
    expect(normalizePhone("+915876543210")).toBeNull();
    expect(normalizePhone("+14155552671")).toBe("+14155552671");
    expect(normalizePhone("12345")).toBeNull();
  });
});

describe("contactFormSchema", () => {
  const valid = {
    type: "contact" as const,
    name: "  Dr. A. P. O'Connor-Patel  ",
    email: "  USER@EXAMPLE.COM  ",
    phone: "09876543210",
    help_topic: "Build a Custom Project" as const,
    message: "We want to build an embedded telemetry controller.",
    website: "",
    loaded_at: 1000,
  };

  it("accepts valid payload, normalizes email and phone, and allows empty message", () => {
    const res = contactFormSchema.parse(valid);
    expect(res.name).toBe("Dr. A. P. O'Connor-Patel");
    expect(res.email).toBe("user@example.com");
    expect(res.phone).toBe("+919876543210");

    const noMsg = contactFormSchema.safeParse({ ...valid, message: "   " });
    expect(noMsg.success).toBe(true);
  });

  it("rejects digits/HTML in name, short non-empty message, invalid topic, and honeypot", () => {
    expect(contactFormSchema.safeParse({ ...valid, name: "User123" }).success).toBe(false);
    expect(
      contactFormSchema.safeParse({
        ...valid,
        name: "<script>alert(1)</script>",
      }).success
    ).toBe(false);
    expect(contactFormSchema.safeParse({ ...valid, message: "Hi" }).success).toBe(false);
    expect(
      contactFormSchema.safeParse({ ...valid, message: "a".repeat(1001) }).success
    ).toBe(false);
    expect(
      contactFormSchema.safeParse({ ...valid, help_topic: "Invalid" }).success
    ).toBe(false);
    expect(
      contactFormSchema.safeParse({ ...valid, website: "http://spam.test" }).success
    ).toBe(false);
  });
});

describe("quoteFormSchema", () => {
  const valid = {
    type: "quote" as const,
    name: "Rohan Sharma",
    email: "rohan@company.com",
    phone: "9876543210",
    problem_statement: "We need an edge-AI camera system for PCB defect detection.",
    budget_range: "₹25,000 – ₹75,000 / $300–$900" as const,
    timeline: "2–4 weeks" as const,
    website: "",
    loaded_at: 1000,
  };

  it("accepts valid quote request", () => {
    expect(quoteFormSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects whitespace-only, script-only, too-short, too-long problem statements, and invalid enums", () => {
    expect(
      quoteFormSchema.safeParse({ ...valid, problem_statement: "   " }).success
    ).toBe(false);
    expect(
      quoteFormSchema.safeParse({
        ...valid,
        problem_statement: "<script>alert('xss')</script>short",
      }).success
    ).toBe(false);
    expect(
      quoteFormSchema.safeParse({ ...valid, problem_statement: "a".repeat(2001) })
        .success
    ).toBe(false);
    expect(
      quoteFormSchema.safeParse({ ...valid, budget_range: "Free" }).success
    ).toBe(false);
    expect(
      quoteFormSchema.safeParse({ ...valid, timeline: "Tomorrow" }).success
    ).toBe(false);
  });
});

describe("projectInquiryFormSchema", () => {
  const valid = {
    type: "project_inquiry" as const,
    project_id: "proj-1",
    project_name: "Vision-Guided Quality Inspection System",
    name: "Meera Nair",
    email: "meera@example.com",
    phone: "+91 9123456789",
    inquiry_intent: "Buy Ready Project" as const,
    message: "",
    website: "",
    loaded_at: 1000,
  };

  it("accepts valid inquiry and rejects missing project ID or bad email", () => {
    expect(projectInquiryFormSchema.safeParse(valid).success).toBe(true);
    expect(
      projectInquiryFormSchema.safeParse({ ...valid, project_id: "   " }).success
    ).toBe(false);
    expect(
      projectInquiryFormSchema.safeParse({
        ...valid,
        email: `${"a".repeat(250)}@b.com`,
      }).success
    ).toBe(false);
  });
});

describe("workshopBookingFormSchema", () => {
  const valid = {
    type: "workshop_booking" as const,
    college_name: "Pune Institute of Engineering",
    contact_person: "Prof. Kulkarni",
    contact_phone: "9876543210",
    contact_email: "",
    preferred_date: futureDate(14),
    alternate_date: futureDate(21),
    student_count: 120,
    notes: "",
    website: "",
    loaded_at: 1000,
  };

  it("accepts phone-only, email-only, or both", () => {
    expect(workshopBookingFormSchema.safeParse(valid).success).toBe(true);
    expect(
      workshopBookingFormSchema.safeParse({
        ...valid,
        contact_phone: "",
        contact_email: "hod@college.edu",
      }).success
    ).toBe(true);
  });

  it("rejects both phone & email empty, invalid filled contact, past dates, >12 months, and out-of-range student count", () => {
    expect(
      workshopBookingFormSchema.safeParse({
        ...valid,
        contact_phone: "",
        contact_email: "",
      }).success
    ).toBe(false);

    expect(
      workshopBookingFormSchema.safeParse({
        ...valid,
        contact_phone: "12345",
        contact_email: "hod@college.edu",
      }).success
    ).toBe(false);

    expect(
      workshopBookingFormSchema.safeParse({
        ...valid,
        preferred_date: futureDate(-2),
      }).success
    ).toBe(false);

    expect(
      workshopBookingFormSchema.safeParse({
        ...valid,
        preferred_date: futureDate(400),
      }).success
    ).toBe(false);

    expect(
      workshopBookingFormSchema.safeParse({
        ...valid,
        alternate_date: futureDate(-1),
      }).success
    ).toBe(false);

    expect(
      workshopBookingFormSchema.safeParse({ ...valid, student_count: 0 }).success
    ).toBe(false);
    expect(
      workshopBookingFormSchema.safeParse({ ...valid, student_count: 2001 }).success
    ).toBe(false);
    expect(
      workshopBookingFormSchema.safeParse({ ...valid, student_count: 12.5 }).success
    ).toBe(false);
  });
});

describe("internshipApplicationFormSchema", () => {
  const valid = {
    type: "internship_application" as const,
    name: "Siddharth Rao",
    email: "sid@college.edu",
    phone: "9876543210",
    college: "VJTI Mumbai",
    branch: "CS/AI" as const,
    year: "3rd" as const,
    skills: "Python, TypeScript, React, PyTorch",
    weekly_hours: 20,
    resume_url: "https://drive.google.com/file/d/123",
    opening_title: "General Track",
    website: "",
    loaded_at: 1000,
  };

  it("accepts valid internship application with optional https resume", () => {
    expect(internshipApplicationFormSchema.safeParse(valid).success).toBe(true);
    expect(
      internshipApplicationFormSchema.safeParse({ ...valid, resume_url: "" }).success
    ).toBe(true);
  });

  it("rejects non-https resume URL, out-of-range weekly hours, and invalid branch/year", () => {
    expect(
      internshipApplicationFormSchema.safeParse({
        ...valid,
        resume_url: "http://example.com/resume.pdf",
      }).success
    ).toBe(false);
    expect(
      internshipApplicationFormSchema.safeParse({ ...valid, weekly_hours: 0 }).success
    ).toBe(false);
    expect(
      internshipApplicationFormSchema.safeParse({ ...valid, weekly_hours: 61 }).success
    ).toBe(false);
    expect(
      internshipApplicationFormSchema.safeParse({ ...valid, branch: "Civil" }).success
    ).toBe(false);
    expect(
      internshipApplicationFormSchema.safeParse({ ...valid, year: "5th" }).success
    ).toBe(false);
  });
});

describe("earlyAccessFormSchema", () => {
  it("normalizes lowercase email and rejects invalid or honeypot", () => {
    const parsed = earlyAccessFormSchema.parse({
      type: "early_access",
      email: "  Engineer@Startup.IO ",
      website: "",
      loaded_at: 1000,
    });
    expect(parsed.email).toBe("engineer@startup.io");

    expect(
      earlyAccessFormSchema.safeParse({
        type: "early_access",
        email: "not-an-email",
      }).success
    ).toBe(false);
    expect(
      earlyAccessFormSchema.safeParse({
        type: "early_access",
        email: "a@b.com",
        website: "bot",
      }).success
    ).toBe(false);
  });
});

describe("Admin Schemas", () => {
  it("enforces admin login password >= 8 chars and valid email", () => {
    expect(
      adminLoginSchema.safeParse({ email: "admin@test.com", password: "short" })
        .success
    ).toBe(false);
    expect(
      adminLoginSchema.safeParse({
        email: "admin@test.com",
        password: "strongpassword1",
      }).success
    ).toBe(true);
  });

  it("enforces project title 3-100, description 10-200, and branch enum", () => {
    expect(
      projectInputSchema.safeParse({
        title: "AI Kit",
        branch: "CS/AI",
        description: "A valid short project description.",
        media_url: "/images/projects/cs-vision.svg",
        media_type: "image",
      }).success
    ).toBe(true);

    expect(
      projectInputSchema.safeParse({
        title: "AI",
        branch: "CS/AI",
        description: "Too short",
        media_url: "",
      }).success
    ).toBe(false);

    expect(
      projectInputSchema.safeParse({
        title: "Valid Title",
        branch: "CS/AI",
        description: "a".repeat(201),
        media_url: "/a.png",
      }).success
    ).toBe(false);
  });

  it("enforces workshop photo alt_text and quote 10-300 + institution", () => {
    expect(
      workshopPhotoInputSchema.safeParse({
        image_url: "/a.jpg",
        alt_text: "",
        caption: "Demo",
      }).success
    ).toBe(false);

    expect(
      workshopQuoteInputSchema.safeParse({
        quote: "Great practical demo for students.",
        author_label: "Prof. Rao",
        institution_label: "COEP",
      }).success
    ).toBe(true);

    expect(
      workshopQuoteInputSchema.safeParse({
        quote: "Too short",
        author_label: "A",
        institution_label: "",
      }).success
    ).toBe(false);
  });

  it("enforces internship opening future deadline", () => {
    expect(
      internshipOpeningInputSchema.safeParse({
        title: "AI Intern",
        domain: "AI & ML",
        description: "Work on computer vision pipelines.",
        deadline: futureDate(-1),
      }).success
    ).toBe(false);

    expect(
      internshipOpeningInputSchema.safeParse({
        title: "AI Intern",
        domain: "AI & ML",
        description: "Work on computer vision pipelines.",
        deadline: futureDate(30),
      }).success
    ).toBe(true);
  });

  it("enforces https social URLs and valid phone in site settings", () => {
    expect(
      siteSettingsSchema.safeParse({
        contact_email: "hello@test.com",
        contact_phone: "9876543210",
        whatsapp_number: "919876543210",
        address: "Innovation Hub, Pune",
        linkedin_url: "http://linkedin.com",
        instagram_url: "https://instagram.com/a",
        youtube_url: "https://youtube.com/a",
      }).success
    ).toBe(false);

    expect(
      siteSettingsSchema.safeParse({
        contact_email: "hello@test.com",
        contact_phone: "9876543210",
        whatsapp_number: "919876543210",
        address: "Innovation Hub, Pune",
        linkedin_url: "https://linkedin.com/company/a",
        instagram_url: "https://instagram.com/a",
        youtube_url: "https://youtube.com/a",
      }).success
    ).toBe(true);

    expect(
      siteSettingsSchema.safeParse({
        contact_email: "",
        contact_phone: "",
        whatsapp_number: "",
        address: "",
        linkedin_url: "",
        instagram_url: "",
        youtube_url: "",
      }).success
    ).toBe(true);
  });

  it("enforces valid submission status transitions and note sanitization", () => {
    expect(isValidStatusTransition("New", "Contacted")).toBe(true);
    expect(isValidStatusTransition("New", "Closed")).toBe(true);
    expect(isValidStatusTransition("Contacted", "Closed")).toBe(true);
    expect(isValidStatusTransition("Closed", "Contacted")).toBe(true);

    expect(isValidStatusTransition("New", "New")).toBe(false);
    expect(isValidStatusTransition("Contacted", "New")).toBe(false);
    expect(isValidStatusTransition("Closed", "New")).toBe(false);
    expect(isValidStatusTransition("Closed", "Closed")).toBe(false);

    const statusParsed = submissionStatusSchema.safeParse({
      type: "internship_application",
      id: "11111111-1111-4111-8111-111111111111",
      status: "Closed",
      closing_note: "  <b>Selected</b> after technical trial  ",
      outcome_tag: "Selected",
    });
    expect(statusParsed.success).toBe(true);
    if (statusParsed.success) {
      expect(statusParsed.data.closing_note).toBe(
        "Selected after technical trial"
      );
      expect(statusParsed.data.outcome_tag).toBe("Selected");
    }

    expect(
      submissionStatusSchema.safeParse({
        type: "contact",
        id: "11111111-1111-4111-8111-111111111111",
        status: "Closed",
        closing_note: "x".repeat(501),
      }).success
    ).toBe(false);

    const noteParsed = submissionNoteInputSchema.safeParse({
      submission_type: "contact",
      submission_id: "11111111-1111-4111-8111-111111111111",
      note: "  <script>alert(1)</script>Called, will confirm next week  ",
    });
    expect(noteParsed.success).toBe(true);
    if (noteParsed.success) {
      expect(noteParsed.data.note).toBe("Called, will confirm next week");
    }

    expect(
      submissionNoteInputSchema.safeParse({
        submission_type: "contact",
        submission_id: "11111111-1111-4111-8111-111111111111",
        note: "   ",
      }).success
    ).toBe(false);
  });
});
