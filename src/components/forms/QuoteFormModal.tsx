"use client";

import { useEffect, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, Send } from "lucide-react";
import {
  BUDGET_RANGES,
  QUOTE_TIMELINES,
  quoteFormSchema,
  type QuoteFormValues,
} from "@/lib/validation";
import { submitPublicForm } from "@/lib/submit-form";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { FormField, Input, Textarea } from "@/components/ui/FormField";
import { AnimatedSelect } from "@/components/ui/AnimatedSelect";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useToast } from "@/components/ui/ToastProvider";

interface QuoteFormModalProps {
  open: boolean;
  onClose: () => void;
}

const BUDGET_OPTIONS = BUDGET_RANGES.map((b) => ({ value: b, label: b }));
const TIMELINE_OPTIONS = QUOTE_TIMELINES.map((t) => ({ value: t, label: t }));

export function QuoteFormModal({ open, onClose }: QuoteFormModalProps) {
  const shouldReduceMotion = useReducedMotion();
  const { showToast } = useToast();
  const [serverError, setServerError] = useState<string | null>(null);
  const [sentPhase, setSentPhase] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting, submitCount },
  } = useForm<QuoteFormValues>({
    resolver: zodResolver(quoteFormSchema) as never,
    mode: "onBlur",
    reValidateMode: "onChange",
    shouldFocusError: true,
    defaultValues: {
      type: "quote",
      name: "",
      email: "",
      phone: "",
      problem_statement: "",
      budget_range: undefined,
      timeline: undefined,
      website: "",
      loaded_at: 0,
    },
  });

  useEffect(() => {
    if (open) {
      setValue("loaded_at", Date.now());
    }
  }, [open, setValue]);

  const problemValue = useWatch({ control, name: "problem_statement" }) ?? "";
  const problemLength = problemValue.trim().length;

  const handleClose = () => {
    setSubmitted(false);
    setSentPhase(false);
    setServerError(null);
    onClose();
  };

  const onSubmit = async (values: QuoteFormValues) => {
    if (isSubmitting || sentPhase) return;
    setServerError(null);
    try {
      await submitPublicForm(values);
      setSentPhase(true);
      showToast("Quote request sent!");
      window.setTimeout(() => {
        setSentPhase(false);
        setSubmitted(true);
        reset();
      }, 450);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to submit quote request.";
      setServerError(msg);
      showToast(msg, "error");
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title="Request a Custom Project Quote"
      subtitle="Tell us about your problem statement and goals. We’ll respond with scope and timeline options."
      maxWidthClass="max-w-xl"
    >
      <AnimatePresence mode="wait">
        {submitted ? (
          <motion.div
            key="quote-success"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="py-6 text-center space-y-4"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EDE3D3] text-[#5C3A21]">
              <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
            </div>
            <h4 className="font-heading text-xl font-bold text-[#2B1A12]">
              Quote Request Received
            </h4>
            <p className="text-sm text-[#6B5848] max-w-md mx-auto">
              Thank you for sharing your problem statement. Our engineering team
              will review your requirements and get back to you shortly.
            </p>
            <Button onClick={handleClose} variant="navy">
              Done
            </Button>
          </motion.div>
        ) : (
          <motion.form
            key="quote-form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="space-y-4"
          >
            <input type="hidden" {...register("type")} />
            <div className="hidden" aria-hidden="true">
              <label htmlFor="quote-website">Website</label>
              <input
                id="quote-website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                {...register("website")}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                label="Full Name"
                htmlFor="quote-name"
                required
                error={errors.name?.message}
                shakeKey={submitCount}
              >
                <Input
                  id="quote-name"
                  type="text"
                  autoComplete="name"
                  placeholder="Your full name"
                  hasError={!!errors.name}
                  {...register("name")}
                />
              </FormField>

              <FormField
                label="Email Address"
                htmlFor="quote-email"
                required
                error={errors.email?.message}
                shakeKey={submitCount}
              >
                <Input
                  id="quote-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@company.com"
                  hasError={!!errors.email}
                  {...register("email")}
                />
              </FormField>
            </div>

            <FormField
              label="Phone / WhatsApp Number"
              htmlFor="quote-phone"
              required
              error={errors.phone?.message}
              shakeKey={submitCount}
            >
              <Input
                id="quote-phone"
                type="tel"
                autoComplete="tel"
                placeholder="10-digit mobile number"
                hasError={!!errors.phone}
                {...register("phone")}
              />
            </FormField>

            <FormField
              label="Problem Statement & Requirements"
              htmlFor="quote-problem"
              required
              error={errors.problem_statement?.message}
              hint={`${problemLength} / 2000 characters (minimum 20)`}
              shakeKey={submitCount}
            >
              <Textarea
                id="quote-problem"
                rows={4}
                maxLength={2000}
                placeholder="Describe the software, hardware, embedded, or CAD solution..."
                hasError={!!errors.problem_statement}
                {...register("problem_statement")}
              />
            </FormField>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                label="Estimated Budget Range"
                htmlFor="quote-budget"
                required
                alwaysFloat
                error={errors.budget_range?.message}
                shakeKey={submitCount}
              >
                <Controller
                  control={control}
                  name="budget_range"
                  render={({ field }) => (
                    <AnimatedSelect
                      id="quote-budget"
                      ref={field.ref}
                      value={field.value ?? ""}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      options={BUDGET_OPTIONS}
                      placeholder="Select budget range"
                      hasError={!!errors.budget_range}
                    />
                  )}
                />
              </FormField>

              <FormField
                label="Target Timeline"
                htmlFor="quote-timeline"
                required
                alwaysFloat
                error={errors.timeline?.message}
                shakeKey={submitCount}
              >
                <Controller
                  control={control}
                  name="timeline"
                  render={({ field }) => (
                    <AnimatedSelect
                      id="quote-timeline"
                      ref={field.ref}
                      value={field.value ?? ""}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      options={TIMELINE_OPTIONS}
                      placeholder="Select timeline"
                      hasError={!!errors.timeline}
                    />
                  )}
                />
              </FormField>
            </div>

            {serverError && (
              <p
                role="alert"
                className="rounded-[4px] border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700"
              >
                {serverError}
              </p>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button type="button" variant="outline-dark" onClick={handleClose}>
                Cancel
              </Button>
              <SubmitButton
                isSubmitting={isSubmitting}
                isSent={sentPhase}
                idleLabel="Submit Quote Request"
                submittingLabel="Submitting..."
                size="md"
                idleIcon={<Send className="h-4 w-4" aria-hidden="true" />}
              />
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </Modal>
  );
}
