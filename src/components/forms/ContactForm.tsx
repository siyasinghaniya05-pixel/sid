"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, Send } from "lucide-react";
import type { ContactHelpTopic } from "@/types/database";
import { CONTACT_HELP_TOPIC_OPTIONS } from "@/config/form-options";
import { contactFormSchema, type ContactFormValues } from "@/lib/validation";
import { submitPublicForm } from "@/lib/submit-form";
import { Button } from "@/components/ui/Button";
import { FormField, Input, Textarea } from "@/components/ui/FormField";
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
      showToast("Inquiry sent successfully!");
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
          className="rounded-[10px] border border-[#D9A05B] bg-[#FFFBF5] p-8 text-center space-y-4"
        >
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EDE3D3] text-[#5C3A21]">
            <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
          </div>
          <h3 className="font-heading text-xl font-bold text-[#2B1A12]">
            Message Sent!
          </h3>
          <p className="text-sm sm:text-base text-[#6B5848] max-w-md mx-auto">
            Thank you for reaching out. Our team has received your inquiry and
            will respond via email or WhatsApp shortly.
          </p>
          <Button
            type="button"
            variant="navy"
            onClick={() => setSubmitted(false)}
          >
            Send Another Message
          </Button>
        </motion.div>
      ) : (
        <motion.form
          key="contact-form"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-4 rounded-[10px] border border-[#DDD0BC] bg-[#FFFBF5] p-6 sm:p-8 shadow-[0_2px_10px_rgba(43,26,18,0.04)]"
        >
          <div className="space-y-1 pb-2 border-b border-[#DDD0BC]">
            <span className="text-xs font-semibold uppercase tracking-[0.8px] text-[#824B18]">
              DIRECT INQUIRY
            </span>
            <h2 className="font-heading text-2xl font-bold text-[#2B1A12]">
              Send us a message
            </h2>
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
