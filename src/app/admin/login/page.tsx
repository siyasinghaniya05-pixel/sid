"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Loader2, Lock, AlertCircle } from "lucide-react";
import { siteConfig } from "@/config/site";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { adminLoginSchema } from "@/lib/validation";
import { BrandWordmark, LogoMark } from "@/components/layout/LogoMark";
import { Button } from "@/components/ui/Button";
import { FormField, Input } from "@/components/ui/FormField";
import type { z } from "zod";

type LoginFormValues = z.infer<typeof adminLoginSchema>;

export default function AdminLoginPage() {
  const router = useRouter();
  const configured = isSupabaseConfigured();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, submitCount },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(adminLoginSchema) as never,
    mode: "onBlur",
    reValidateMode: "onChange",
    shouldFocusError: true,
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    if (isSubmitting) return;
    setServerError(null);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setServerError(data.error || "Invalid credentials");
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setServerError("Invalid credentials");
    }
  };

  return (
    <div className="min-h-screen bg-[#EDE3D3] flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-[10px] border border-[#DDD0BC] bg-[#FFFBF5] p-6 sm:p-8 text-[#2B1A12] shadow-[0_12px_32px_rgba(43,26,18,0.12)]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <LogoMark />
            <div>
              <p className="leading-tight">
                <BrandWordmark name={siteConfig.name} />
              </p>
              <p className="text-xs font-medium text-[#6B5848]">
                Admin Panel Sign In
              </p>
            </div>
          </div>
          <span className="flex h-9 w-9 items-center justify-center rounded-[4px] bg-[#2B1A12] text-[#D9A05B]">
            <Lock className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>

        {!configured ? (
          <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 space-y-2">
            <div className="flex items-center gap-2 font-semibold">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>Supabase Not Configured Yet</span>
            </div>
            <p className="text-xs leading-relaxed">
              Add <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code>{" "}
              and{" "}
              <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>{" "}
              to <code className="font-mono">.env.local</code>, run the SQL
              migrations, and add your admin user to{" "}
              <code className="font-mono">public.admin_users</code>.
            </p>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="mt-6 space-y-4"
          >
            <FormField
              label="Admin Email"
              htmlFor="admin-email"
              required
              error={errors.email?.message}
              shakeKey={submitCount}
            >
              <Input
                id="admin-email"
                type="email"
                autoComplete="email"
                placeholder="admin@yourcompany.com"
                hasError={!!errors.email}
                {...register("email")}
              />
            </FormField>

            <FormField
              label="Password"
              htmlFor="admin-password"
              required
              error={errors.password?.message}
              shakeKey={submitCount}
            >
              <Input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                placeholder="••••••••"
                hasError={!!errors.password}
                {...register("password")}
              />
            </FormField>

            {serverError && (
              <p
                role="alert"
                className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
              >
                {serverError}
              </p>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full"
              disabled={isSubmitting}
            >
              {isSubmitting && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              <span>
                {isSubmitting ? "Signing in..." : "Sign In to Admin Panel"}
              </span>
            </Button>
          </form>
        )}

        <div className="mt-6 border-t border-[#DDD0BC] pt-4 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#6B5848] hover:text-[#5C3A21]"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Public Website</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
