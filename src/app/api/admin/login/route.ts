import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { adminLoginSchema } from "@/lib/validation";
import {
  checkLoginLockout,
  clearLoginFailures,
  getClientIp,
  recordFailedLogin,
} from "@/lib/rate-limit";

export async function POST(request: Request) {
  const ip = getClientIp(request);

  try {
    const body = await request.json();
    const parsed = adminLoginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    const lockoutKey = `admin-login:${ip}:${parsed.data.email}`;
    const lock = checkLoginLockout(lockoutKey);
    if (lock.locked) {
      return NextResponse.json(
        {
          error:
            "Too many failed login attempts. Please wait 15 minutes and try again.",
        },
        {
          status: 429,
          headers: { "Retry-After": String(lock.retryAfterSeconds) },
        }
      );
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Authentication service is not configured." },
        { status: 503 }
      );
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error || !data.user) {
      const fail = recordFailedLogin(lockoutKey);
      // Small progressive delay on failed attempts
      await new Promise((r) => setTimeout(r, Math.min(fail.attempts * 300, 1500)));
      return NextResponse.json(
        {
          error: fail.locked
            ? "Too many failed login attempts. Please wait 15 minutes and try again."
            : "Invalid credentials",
        },
        { status: fail.locked ? 429 : 401 }
      );
    }

    // Verify admin role in admin_users table
    const { data: adminRow } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", data.user.id)
      .maybeSingle();

    if (!adminRow) {
      await supabase.auth.signOut();
      recordFailedLogin(lockoutKey);
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    clearLoginFailures(lockoutKey);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Admin login error:", err);
    return NextResponse.json(
      { error: "Invalid credentials" },
      { status: 401 }
    );
  }
}
