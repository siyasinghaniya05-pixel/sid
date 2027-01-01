"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CalendarCheck2 } from "lucide-react";
import { siteConfig } from "@/config/site";
import { WORKSHOP_ORGANIZATION_TYPE_OPTIONS } from "@/config/form-options";
import {
  workshopBookingFormSchema,
  type WorkshopBookingFormValues,
} from "@/lib/validation";
import { scrollToFirstFormError } from "@/lib/form-utils";
import { submitPublicForm } from "@/lib/submit-form";
import { useMotionPreferences } from "@/lib/motion";
import { FormSuccessCheck } from "@/components/ui/FormSuccessCheck";
import { FormField, Input, Select, Textarea } from "@/components/ui/FormField";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useToast } from "@/components/ui/ToastProvider";

function formatUtcDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

const TOPICS_PREFIX = "Topics of interest: ";

export function WorkshopBookingForm() {
  const shouldReduceMotion = useReducedMotion();
  const { motionEnabled } = useMotionPreferences();
  const { showToast } = useToast();
  const [serverError, setServerError] = useState<string | null>(null);
  const [sentPhase, setSentPhase] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);

  const { minDate, maxDate } = useMemo(() => {
    const today = new Date();
    const max = new Date(today);
    max.setFullYear(max.getFullYear() + 1);
    return {
      minDate: formatUtcDate(today),
      maxDate: formatUtcDate(max),
    };
  }, []);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    getValues,
    reset,
    formState: { errors, isSubmitting, submitCount },
  } = useForm<WorkshopBookingFormValues>({
    resolver: zodResolver(workshopBookingFormSchema) as never,
    mode: "onBlur",
    reValidateMode: "onChange",
    shouldFocusError: true,
    defaultValues: {
      type: "workshop_booking",
      college_name: "",
      organization_type: "",
      contact_person: "",
      contact_phone: "",
      contact_email: "",
      preferred_date: "",
      alternate_date: "",
      student_count: 60,
      notes: "",
      website: "",
      loaded_at: 0,
    },
  });

  useEffect(() => {
    setValue("loaded_at", Date.now());
  }, [setValue, submitted]);

  const notesValue = useWatch({ control, name: "notes" }) ?? "";
  const notesLength = notesValue.trim().length;

  const toggleTopic = (topic: string) => {
    const next = selectedTopics.includes(topic)
      ? selectedTopics.filter((t) => t !== topic)
      : [...selectedTopics, topic];

    setSelectedTopics(next);

    // Sync selected topics cleanly into existing Notes field ("Topics of interest: ...")
    const current = getValues("notes") ?? "";
    const stripped = current
      .replace(/^Topics of interest:[^\n]*(\n+)?/i, "")
      .trim();
    const prefixLine =
      next.length > 0 ? `${TOPICS_PREFIX}${next.join(", ")}` : "";
    const merged = [prefixLine, stripped].filter(Boolean).join("\n");
    setValue("notes", merged.slice(0, 1000), { shouldValidate: true });
  };

  const submitLabel =
    selectedTopics.length > 0
      ? `Request a Workshop (${selectedTopics.length} ${
          selectedTopics.length === 1 ? "topic" : "topics"
        })`
      : "Request a Workshop";

  const onSubmit = async (values: WorkshopBookingFormValues) => {
    if (isSubmitting || sentPhase) return;
    setServerError(null);
    try {
      await submitPublicForm(values);
      setSentPhase(true);
      showToast(siteConfig.workshopsCopy.bookingSuccessMessage);
      window.setTimeout(() => {
        setSentPhase(false);
        setSubmitted(true);
        setSelectedTopics([]);
        reset();
      }, 450);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to submit workshop request.";
      setServerError(msg);
      showToast(msg, "error");
    }
  };

  return (
    <div className="space-y-4">
      {/* Topic Picker above the booking form (written into Notes, zero schema change) */}
      {!submitted && (
        <div className="card-border p-5 space-y-3">
          <div>
            <p className="text-sm font-semibold text-[#2B1A12]">
              {siteConfig.workshopTopicPicker.label}
            </p>
            <p className="text-xs text-[#6B5848] mt-0.5">
              {siteConfig.workshopTopicPicker.hint}
            </p>
          </div>
          <div
            role="group"
            aria-label={siteConfig.workshopTopicPicker.label}
            className="flex flex-wrap gap-2"
          >
            {siteConfig.workshopTopicPicker.topics.map((topic) => {
              const active = selectedTopics.includes(topic);
              return (
                <button
                  key={topic}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleTopic(topic)}
                  className={`inline-flex min-h-[40px] items-center gap-2 rounded-[6px] border px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C3A21] ${
                    active
                      ? "border-[#B9803F] bg-[#EDE3D3] text-[#2B1A12]"
                      : "border-[#DDD0BC] bg-[#F7F1E8] text-[#2B1A12]/85 hover:border-[#B9803F]"
                  }`}
                >
                  {active && (
                    <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
                      <path
                        d="M3 8.5 L6.5 11.5 L13 4.5"
                        stroke="#5C3A21"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className={motionEnabled ? "bp11-draw" : undefined}
                        style={
                          motionEnabled
                            ? ({
                                "--dash-len": 20,
                                "--draw-dur": "220ms",
                                "--draw-delay": "0ms",
                              } as React.CSSProperties)
                            : undefined
                        }
                      />
                    </svg>
                  )}
                  <span>{topic}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <AnimatePresence mode="wait">
        {submitted ? (
          <motion.div
            key="ws-success"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <FormSuccessCheck
              title={siteConfig.workshopsCopy.bookingSuccessTitle}
              message={siteConfig.workshopsCopy.bookingSuccessMessage}
              actionLabel="Submit Another Request"
              onAction={() => setSubmitted(false)}
              showHomeLink
            />
          </motion.div>
        ) : (
          <motion.form
            key="ws-form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            onSubmit={handleSubmit(onSubmit, scrollToFirstFormError)}
            noValidate
            className="form-panel space-y-4"
          >
            <input type="hidden" {...register("type")} />
            <div className="hidden" aria-hidden="true">
              <label htmlFor="ws-website">Website</label>
              <input
                id="ws-website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                {...register("website")}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                label="Institution / Organization Name"
                htmlFor="ws-org"
                required
                error={errors.college_name?.message}
                shakeKey={submitCount}
              >
                <Input
                  id="ws-org"
                  type="text"
                  autoComplete="organization"
                  placeholder="School, college, company, or group"
                  hasError={!!errors.college_name}
                  {...register("college_name")}
                />
              </FormField>

              <FormField
                label="Type"
                htmlFor="ws-org-type"
                optional
                error={errors.organization_type?.message}
                shakeKey={submitCount}
              >
                <Select
                  id="ws-org-type"
                  hasError={!!errors.organization_type}
                  {...register("organization_type")}
                >
                  <option value="">Select type</option>
                  {WORKSHOP_ORGANIZATION_TYPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </Select>
              </FormField>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <FormField
                label="Contact Person"
                htmlFor="ws-contact"
                required
                error={errors.contact_person?.message}
                shakeKey={submitCount}
              >
                <Input
                  id="ws-contact"
                  type="text"
                  autoComplete="name"
                  placeholder="Coordinator or team lead"
                  hasError={!!errors.contact_person}
                  {...register("contact_person")}
                />
              </FormField>

              <FormField
                label="Contact Phone"
                htmlFor="ws-phone"
                hint="Provide phone or email (or both)"
                error={errors.contact_phone?.message}
                shakeKey={submitCount}
              >
                <Input
                  id="ws-phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder="10-digit mobile number"
                  hasError={!!errors.contact_phone}
                  {...register("contact_phone")}
                />
              </FormField>

              <FormField
                label="Contact Email"
                htmlFor="ws-email"
                hint="Provide phone or email (or both)"
                error={errors.contact_email?.message}
                shakeKey={submitCount}
              >
                <Input
                  id="ws-email"
                  type="email"
                  autoComplete="email"
                  placeholder="contact@organization.org"
                  hasError={!!errors.contact_email}
                  {...register("contact_email")}
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <FormField
                label="Preferred Date"
                htmlFor="ws-date"
                required
                error={errors.preferred_date?.message}
                shakeKey={submitCount}
              >
                <Input
                  id="ws-date"
                  type="date"
                  min={minDate}
                  max={maxDate}
                  hasError={!!errors.preferred_date}
                  {...register("preferred_date")}
                />
              </FormField>

              <FormField
                label="Alternate Date"
                htmlFor="ws-alt-date"
                optional
                error={errors.alternate_date?.message}
                shakeKey={submitCount}
              >
                <Input
                  id="ws-alt-date"
                  type="date"
                  min={minDate}
                  max={maxDate}
                  hasError={!!errors.alternate_date}
                  {...register("alternate_date")}
                />
              </FormField>

              <FormField
                label="Number of Participants"
                htmlFor="ws-count"
                required
                error={errors.student_count?.message}
                shakeKey={submitCount}
              >
                <Input
                  id="ws-count"
                  type="number"
                  min={1}
                  max={2000}
                  step={1}
                  hasError={!!errors.student_count}
                  {...register("student_count")}
                />
              </FormField>
            </div>

            <FormField
              label="Topics / Audience Focus"
              htmlFor="ws-notes"
              optional
              hint="10 to 1000 characters"
              counter={`${notesLength} / 1000`}
              error={errors.notes?.message}
              shakeKey={submitCount}
            >
              <Textarea
                id="ws-notes"
                rows={3}
                maxLength={1000}
                placeholder="Topics or audience focus"
                hasError={!!errors.notes}
                {...register("notes")}
              />
            </FormField>

            {serverError && (
              <p
                role="alert"
                className="rounded-[4px] border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
              >
                {serverError}
              </p>
            )}

            <SubmitButton
              isSubmitting={isSubmitting}
              isSent={sentPhase}
              idleLabel={submitLabel}
              submittingLabel="Submitting Request..."
              idleIcon={<CalendarCheck2 className="h-4 w-4" aria-hidden="true" />}
              className="w-full sm:w-auto"
            />
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
