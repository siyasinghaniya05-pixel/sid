"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CalendarCheck2, CheckCircle2 } from "lucide-react";
import { siteConfig } from "@/config/site";
import { WORKSHOP_ORGANIZATION_TYPE_OPTIONS } from "@/config/form-options";
import {
  workshopBookingFormSchema,
  type WorkshopBookingFormValues,
} from "@/lib/validation";
import { submitPublicForm } from "@/lib/submit-form";
import { Button } from "@/components/ui/Button";
import { FormField, Input, Select, Textarea } from "@/components/ui/FormField";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useToast } from "@/components/ui/ToastProvider";

function formatUtcDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function WorkshopBookingForm() {
  const shouldReduceMotion = useReducedMotion();
  const { showToast } = useToast();
  const [serverError, setServerError] = useState<string | null>(null);
  const [sentPhase, setSentPhase] = useState(false);
  const [submitted, setSubmitted] = useState(false);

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
    <AnimatePresence mode="wait">
      {submitted ? (
        <motion.div
          key="ws-success"
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="rounded-[10px] border border-[#D9A05B] bg-[#FFFBF5] p-8 text-center space-y-4"
        >
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EDE3D3] text-[#5C3A21]">
            <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
          </div>
          <h3 className="font-heading text-xl font-bold text-[#2B1A12]">
            {siteConfig.workshopsCopy.bookingSuccessTitle}
          </h3>
          <p className="text-sm sm:text-base text-[#6B5848] max-w-md mx-auto">
            {siteConfig.workshopsCopy.bookingSuccessMessage}
          </p>
          <Button
            type="button"
            variant="navy"
            onClick={() => setSubmitted(false)}
          >
            Submit Another Request
          </Button>
        </motion.div>
      ) : (
        <motion.form
          key="ws-form"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-4 rounded-[10px] border border-[#DDD0BC] bg-[#FFFBF5] p-6 sm:p-8 shadow-[0_2px_10px_rgba(43,26,18,0.04)]"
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
            idleLabel="Request a Workshop"
            submittingLabel="Submitting Request..."
            idleIcon={<CalendarCheck2 className="h-4 w-4" aria-hidden="true" />}
            className="w-full sm:w-auto"
          />
        </motion.form>
      )}
    </AnimatePresence>
  );
}
