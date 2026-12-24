"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Save } from "lucide-react";
import type { SiteSettings } from "@/types/database";
import { siteSettingsSchema } from "@/lib/validation";
import { Button } from "@/components/ui/Button";
import { FormField, Input, Textarea } from "@/components/ui/FormField";
import { useToast } from "@/components/ui/ToastProvider";

export function SettingsManager({
  initialSettings,
}: {
  initialSettings: SiteSettings;
}) {
  const { showToast } = useToast();
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setFeedback(null);
    setFieldErrors({});

    const parsed = siteSettingsSchema.safeParse(settings);
    if (!parsed.success) {
      const errs = parsed.error.flatten().fieldErrors;
      setFieldErrors({
        company_name: errs.company_name?.[0] ?? "",
        contact_email: errs.contact_email?.[0] ?? "",
        contact_phone: errs.contact_phone?.[0] ?? "",
        whatsapp_number: errs.whatsapp_number?.[0] ?? "",
        address: errs.address?.[0] ?? "",
        linkedin_url: errs.linkedin_url?.[0] ?? "",
        instagram_url: errs.instagram_url?.[0] ?? "",
        youtube_url: errs.youtube_url?.[0] ?? "",
      });
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save settings");
      setSettings(data.settings);
      setFeedback({
        type: "success",
        text: "Site settings saved! Footer and Contact page are updated.",
      });
      showToast("Site settings saved!");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save settings";
      setFeedback({
        type: "error",
        text: msg,
      });
      showToast(msg, "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} noValidate className="space-y-6 max-w-3xl">
      <div>
        <h2 className="font-heading text-xl font-bold text-[#2B1A12]">
          Site Contact & Social Settings
        </h2>
        <p className="text-sm text-slate-600">
          Update official contact info and social links (https:// URLs) displayed
          in the Footer, Contact page, and mobile WhatsApp button.
        </p>
      </div>

      {feedback && (
        <p
          role="status"
          className={`rounded-xl px-4 py-2.5 text-sm font-medium ${
            feedback.type === "success"
              ? "bg-teal-50 text-teal-800 border border-teal-200"
              : "bg-rose-50 text-rose-700 border border-rose-200"
          }`}
        >
          {feedback.text}
        </p>
      )}

      <FormField
        label="Company Name"
        htmlFor="set-company-name"
        required
        error={fieldErrors.company_name}
        hint="Displayed in the header wordmark, footer, and page titles."
      >
        <Input
          id="set-company-name"
          value={settings.company_name || "EterNova"}
          hasError={!!fieldErrors.company_name}
          onChange={(e) =>
            setSettings((s) => ({ ...s, company_name: e.target.value }))
          }
        />
      </FormField>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          label="Official Email"
          htmlFor="set-email"
          optional
          error={fieldErrors.contact_email}
        >
          <Input
            id="set-email"
            type="email"
            value={settings.contact_email}
            hasError={!!fieldErrors.contact_email}
            onChange={(e) =>
              setSettings((s) => ({ ...s, contact_email: e.target.value }))
            }
          />
        </FormField>

        <FormField
          label="Display Phone Number"
          htmlFor="set-phone"
          optional
          error={fieldErrors.contact_phone}
        >
          <Input
            id="set-phone"
            type="tel"
            value={settings.contact_phone}
            hasError={!!fieldErrors.contact_phone}
            onChange={(e) =>
              setSettings((s) => ({ ...s, contact_phone: e.target.value }))
            }
          />
        </FormField>
      </div>

      <FormField
        label="WhatsApp Number (digits with country code)"
        htmlFor="set-wa"
        optional
        error={fieldErrors.whatsapp_number}
        hint="Leave blank to hide WhatsApp buttons until configured."
      >
        <Input
          id="set-wa"
          value={settings.whatsapp_number}
          hasError={!!fieldErrors.whatsapp_number}
          onChange={(e) =>
            setSettings((s) => ({ ...s, whatsapp_number: e.target.value }))
          }
        />
      </FormField>

      <FormField
        label="City / Office Address"
        htmlFor="set-addr"
        optional
        error={fieldErrors.address}
      >
        <Textarea
          id="set-addr"
          rows={2}
          value={settings.address}
          hasError={!!fieldErrors.address}
          onChange={(e) =>
            setSettings((s) => ({ ...s, address: e.target.value }))
          }
        />
      </FormField>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <FormField
          label="LinkedIn URL (https://)"
          htmlFor="set-li"
          optional
          error={fieldErrors.linkedin_url}
        >
          <Input
            id="set-li"
            type="url"
            value={settings.linkedin_url}
            hasError={!!fieldErrors.linkedin_url}
            onChange={(e) =>
              setSettings((s) => ({ ...s, linkedin_url: e.target.value }))
            }
          />
        </FormField>

        <FormField
          label="Instagram URL (https://)"
          htmlFor="set-ig"
          optional
          error={fieldErrors.instagram_url}
        >
          <Input
            id="set-ig"
            type="url"
            value={settings.instagram_url}
            hasError={!!fieldErrors.instagram_url}
            onChange={(e) =>
              setSettings((s) => ({ ...s, instagram_url: e.target.value }))
            }
          />
        </FormField>

        <FormField
          label="YouTube URL (https://)"
          htmlFor="set-yt"
          optional
          error={fieldErrors.youtube_url}
        >
          <Input
            id="set-yt"
            type="url"
            value={settings.youtube_url}
            hasError={!!fieldErrors.youtube_url}
            onChange={(e) =>
              setSettings((s) => ({ ...s, youtube_url: e.target.value }))
            }
          />
        </FormField>
      </div>

      <Button type="submit" variant="primary" size="lg" disabled={saving}>
        {saving ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Save className="h-4 w-4" />
        )}
        <span>{saving ? "Saving Settings..." : "Save Site Settings"}</span>
      </Button>
    </form>
  );
}
