"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Send } from "lucide-react";
import type { ContactHelpTopic } from "@/types/database";
import { siteConfig } from "@/config/site";
import { CONTACT_HELP_TOPIC_OPTIONS } from "@/config/form-options";
import { contactFormSchema, type ContactFormValues } from "@/lib/validation";
import { scrollToFirstFormError } from "@/lib/form-utils";
import { submitPublicForm } from "@/lib/submit-form";
import { useMotionPreferences } from "@/lib/motion";
import { FormField, Input, Textarea } from "@/components/ui/FormField";
import { FormSuccessCheck } from "@/components/ui/FormSuccessCheck";
import { AnimatedSelect } from "@/components/ui/AnimatedSelect";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useToast } from "@/components/ui/ToastProvider";

const TOPIC_MAP: Record<string, ContactHelpTopic> = {
  "custom-project": "Build a Custom Project",
  "ready-project": "Buy a Ready Project",
  workshop: "Book a Workshop",
  careers: "Careers / Join Us",
  internship: "Careers / Join Us",
  other: "Other",
};

const HELP_OPTIONS = [...CONTACT_HELP_TOPIC_OPTIONS];

export function ContactForm() {
  const searchParams = useSearchParams();
  const topicParam = searchParams.get("topic")?.toLowerCase() ?? "";
  const preselectedTopic: ContactHelpTopic =
    TOPIC_MAP[topicParam] ?? "Build a Custom Project";

  const shouldReduceMotion = useReducedMotion();
  const { motionEnabled } = useMotionPreferences();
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
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema) as never,
    mode: "onBlur",
    reValidateMode: "onChange",
    shouldFocusError: true,
    defaultValues: {
      type: "contact",
      name: "",
      email: "",
      phone: "",
      help_topic: preselectedTopic,
      message: "",
      website: "",
      loaded_at: 0,
    },
  });

  useEffect(() => {
    setValue("loaded_at", Date.now());
  }, [setValue, submitted]);

  const selectedTopic = useWatch({ control, name: "help_topic" });
  const messageValue = useWatch({ control, name: "message" }) ?? "";
  const messageLength = messageValue.trim().length;

  useEffect(() => {
    if (topicParam && TOPIC_MAP[topicParam]) {
      setValue("help_topic", TOPIC_MAP[topicParam]);
    }
  }, [topicParam, setValue]);

  const onSubmit = async (values: ContactFormValues) => {
    if (isSubmitting || sentPhase) return;
    setServerError(null);
    try {
      await submitPublicForm(values);
      setSentPhase(true);
      showToast("Inquiry submitted.");
      window.setTimeout(() => {
        setSentPhase(false);
        setSubmitted(true);
        reset({
          ...values,
          name: "",
          email: "",
          phone: "",
          message: "",
          website: "",
          loaded_at: 0,
        });
      }, 450);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to send message.";
      setServerError(msg);
      showToast(msg, "error");
    }
  };

  return (
    <AnimatePresence mode="wait">
      {submitted ? (
        <motion.div
          key="contact-success"
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
        >
          <FormSuccessCheck
            title="Message Sent"
            message="Your inquiry has been received. Our team will respond via email or WhatsApp shortly."
            actionLabel="Send Another Message"
            onAction={() => setSubmitted(false)}
            showHomeLink
          />
        </motion.div>
      ) : (
        <motion.form
          key="contact-form"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          onSubmit={handleSubmit(onSubmit, scrollToFirstFormError)}
          noValidate
          className="form-panel space-y-5"
        >
          <div className="space-y-1 pb-2 border-b border-[#DDD0BC]">
            <span className="text-xs font-semibold uppercase tracking-[0.8px] text-[#824B18]">
              DIRECT INQUIRY
            </span>
            <h2 className="font-heading text-2xl font-bold text-[#2B1A12]">
              Send us a message
            </h2>
          </div>

          {/* 5 Selectable Help-Topic Tiles synced with the dropdown */}
          <div className="space-y-2">
            <p className="text-sm font-medium text-[#2B1A12]">
              Quick select topic
            </p>
            <div
              role="group"
              aria-label="Select how we can help"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5"
            >
              {siteConfig.contactHelpCards.map((card) => {
                const isSelected = selectedTopic === card.topic;
                return (
                  <button
                    key={card.topic}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() =>
                      setValue("help_topic", card.topic as ContactHelpTopic, {
                        shouldValidate: true,
                      })
                    }
                    className={`flex min-h-[48px] items-center justify-between gap-2 rounded-[10px] border px-3.5 py-2.5 text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C3A21] ${
                      isSelected
                        ? "border-[#B9803F] bg-[#EDE3D3]/75"
                        : "border-[#DDD0BC] bg-[#F7F1E8] hover:border-[#B9803F]"
                    }`}
                  >
                    <div className="min-w-0">
                      <span className="block text-xs font-semibold text-[#2B1A12] truncate">
                        {card.shortLabel}
                      </span>
                      <span className="block text-[11px] text-[#6B5848] truncate">
                        {card.hint}
                      </span>
                    </div>
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                        isSelected
                          ? "border-[#B9803F] bg-[#FFFBF5]"
                          : "border-[#DDD0BC] bg-[#FFFBF5]"
                      }`}
                      aria-hidden="true"
                    >
                      {isSelected && (
                        <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none">
                          <path
                            d="M3 8.5 L6.5 11.5 L13 4.5"
                            stroke="#5C3A21"
                            strokeWidth="2.2"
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
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <input type="hidden" {...register("type")} />
          <div className="hidden" aria-hidden="true">
            <label htmlFor="contact-website">Website</label>
            <input
              id="contact-website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              {...register("website")}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              label="Full Name"
              htmlFor="contact-name"
              required
              error={errors.name?.message}
              shakeKey={submitCount}
            >
              <Input
                id="contact-name"
                type="text"
                autoComplete="name"
                placeholder="Your full name"
                hasError={!!errors.name}
                {...register("name")}
              />
            </FormField>

            <FormField
              label="Email Address"
              htmlFor="contact-email"
              required
              error={errors.email?.message}
              shakeKey={submitCount}
            >
              <Input
                id="contact-email"
                type="email"
                autoComplete="email"
                placeholder="you@domain.com"
                hasError={!!errors.email}
                {...register("email")}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              label="Phone / WhatsApp Number"
              htmlFor="contact-phone"
              required
              error={errors.phone?.message}
              shakeKey={submitCount}
            >
              <Input
                id="contact-phone"
                type="tel"
                autoComplete="tel"
                placeholder="10-digit mobile number"
                hasError={!!errors.phone}
                {...register("phone")}
              />
            </FormField>

            <FormField
              label="How can we help?"
              htmlFor="contact-topic"
              required
              error={errors.help_topic?.message}
              shakeKey={submitCount}
            >
              <Controller
                control={control}
                name="help_topic"
                render={({ field }) => (
                  <AnimatedSelect
                    id="contact-topic"
                    ref={field.ref}
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    options={HELP_OPTIONS}
                    hasError={!!errors.help_topic}
                  />
                )}
              />
            </FormField>
          </div>

          <FormField
            label="Your Message"
            htmlFor="contact-message"
            optional
            hint="10 to 1000 characters"
            counter={`${messageLength} / 1000`}
            error={errors.message?.message}
            shakeKey={submitCount}
          >
            <Textarea
              id="contact-message"
              rows={4}
              maxLength={1000}
              placeholder="Tell us about your project, workshop request, or career question"
              hasError={!!errors.message}
              {...register("message")}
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
            idleLabel="Send Message"
            submittingLabel="Sending..."
            idleIcon={<Send className="h-4 w-4" aria-hidden="true" />}
            className="w-full sm:w-auto"
          />
        </motion.form>
      )}
    </AnimatePresence>
  );
}
