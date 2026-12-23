import type { SubmissionPayload } from "@/lib/validation";

export interface SubmitResult {
  ok: boolean;
  duplicate?: boolean;
  message: string;
}

export async function submitPublicForm(
  payload: SubmissionPayload
): Promise<SubmitResult> {
  const response = await fetch("/api/submissions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = (await response.json().catch(() => ({}))) as {
    ok?: boolean;
    duplicate?: boolean;
    error?: string;
    message?: string;
  };

  if (!response.ok) {
    throw new Error(
      data.error || "Unable to submit right now. Please try again."
    );
  }

  return {
    ok: true,
    duplicate: data.duplicate,
    message: data.message || "Thank you! We received your submission.",
  };
}
