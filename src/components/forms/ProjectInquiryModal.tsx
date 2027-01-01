"use client";

import { useEffect, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, Send } from "lucide-react";
import type { Project } from "@/types/database";
import { PROJECT_INQUIRY_INTENT_OPTIONS } from "@/config/form-options";
import {
  projectInquiryFormSchema,
  type ProjectInquiryFormValues,
} from "@/lib/validation";
import { submitPublicForm } from "@/lib/submit-form";
import { scrollToFirstFormError } from "@/lib/form-utils";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { FormField, Input, Textarea } from "@/components/ui/FormField";
import { AnimatedSelect } from "@/components/ui/AnimatedSelect";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useToast } from "@/components/ui/ToastProvider";

interface ProjectInquiryModalProps {
  project: Project | null;
  onClose: () => void;
}

const INTENT_OPTIONS = [...PROJECT_INQUIRY_INTENT_OPTIONS];

export function ProjectInquiryModal({
  project,
  onClose,
}: ProjectInquiryModalProps) {
  const shouldReduceMotion = useReducedMotion();
  const { showToast } = useToast();
  const [serverError, setServerError] = useState<string | null>(null);
  const [sentPhase, setSentPhase] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, submitCount },
  } = useForm<ProjectInquiryFormValues>({
    resolver: zodResolver(projectInquiryFormSchema) as never,
    mode: "onBlur",
    reValidateMode: "onChange",
    shouldFocusError: true,
    defaultValues: {
      type: "project_inquiry",
      project_id: project?.id ?? "",
      project_name: project?.title ?? "",
      name: "",
      email: "",
      phone: "",
      inquiry_intent: "Buy Ready Project",
      message: "",
      website: "",
      loaded_at: 0,
    },
  });

  useEffect(() => {
    if (project) {
      reset({
        type: "project_inquiry",
        project_id: project.id,
        project_name: project.title,
        name: "",
        email: "",
        phone: "",
        inquiry_intent: "Buy Ready Project",
        message: "",
        website: "",
        loaded_at: Date.now(),
      });
    }
  }, [project, reset]);

  const messageValue = useWatch({ control, name: "message" }) ?? "";
  const messageLength = messageValue.trim().length;

  const handleClose = () => {
    setSubmitted(false);
    setSentPhase(false);
    setServerError(null);
    onClose();
  };

  const onSubmit = async (values: ProjectInquiryFormValues) => {
    if (isSubmitting || sentPhase) return;
    setServerError(null);
    try {
      await submitPublicForm(values);
      setSentPhase(true);
      showToast("Project inquiry submitted.");
      window.setTimeout(() => {
        setSentPhase(false);
        setSubmitted(true);
        reset();
      }, 450);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Unable to submit inquiry.";
      setServerError(msg);
      showToast(msg, "error");
    }
  };

  return (
    <Modal
      open={!!project}
      onClose={handleClose}
      title="Inquire / Buy Project"
      subtitle={project ? `${project.branch} · ${project.title}` : undefined}
      maxWidthClass="max-w-lg"
    >
      <AnimatePresence mode="wait">
        {submitted ? (
          <motion.div
            key="pi-success"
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
              Inquiry Submitted
            </h4>
            <p className="text-sm text-[#6B5848] max-w-sm mx-auto">
              We’ve received your request for{" "}
              <span className="font-semibold text-[#2B1A12]">
                {project?.title}
              </span>
              . Our team will share pricing, demo access, and deliverables soon.
            </p>
            <Button onClick={handleClose} variant="navy">
              Back to Catalog
            </Button>
          </motion.div>
        ) : (
          <motion.form
            key="pi-form"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            onSubmit={handleSubmit(onSubmit, scrollToFirstFormError)}
            noValidate
            className="space-y-4"
          >
            <input type="hidden" {...register("type")} />
            <input type="hidden" {...register("project_id")} />
            <div className="hidden" aria-hidden="true">
              <label htmlFor="pi-website">Website</label>
              <input
                id="pi-website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                {...register("website")}
              />
            </div>

            <FormField
              label="Selected Project"
              htmlFor="pi-project-name"
              required
              error={errors.project_name?.message}
            >
              <Input
                id="pi-project-name"
                readOnly
                className="bg-[#EDE3D3]! font-medium text-[#2B1A12]"
                {...register("project_name")}
              />
            </FormField>

            <FormField
              label="I would like to"
              htmlFor="pi-intent"
              required
              error={errors.inquiry_intent?.message}
              shakeKey={submitCount}
            >
              <Controller
                control={control}
                name="inquiry_intent"
                render={({ field }) => (
                  <AnimatedSelect
                    id="pi-intent"
                    ref={field.ref}
                    value={field.value}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    options={INTENT_OPTIONS}
                    hasError={!!errors.inquiry_intent}
                  />
                )}
              />
            </FormField>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                label="Full Name"
                htmlFor="pi-name"
                required
                error={errors.name?.message}
                shakeKey={submitCount}
              >
                <Input
                  id="pi-name"
                  type="text"
                  autoComplete="name"
                  placeholder="Your full name"
                  hasError={!!errors.name}
                  {...register("name")}
                />
              </FormField>

              <FormField
                label="Email Address"
                htmlFor="pi-email"
                required
                error={errors.email?.message}
                shakeKey={submitCount}
              >
                <Input
                  id="pi-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@domain.com"
                  hasError={!!errors.email}
                  {...register("email")}
                />
              </FormField>
            </div>

            <FormField
              label="Phone / WhatsApp Number"
              htmlFor="pi-phone"
              required
              error={errors.phone?.message}
              shakeKey={submitCount}
            >
              <Input
                id="pi-phone"
                type="tel"
                autoComplete="tel"
                placeholder="10-digit mobile number"
                hasError={!!errors.phone}
                {...register("phone")}
              />
            </FormField>

            <FormField
              label="Additional Notes"
              htmlFor="pi-message"
              optional
              hint="10 to 1000 characters"
              counter={`${messageLength} / 1000`}
              error={errors.message?.message}
              shakeKey={submitCount}
            >
              <Textarea
                id="pi-message"
                rows={3}
                maxLength={1000}
                placeholder="Customization or deadline details"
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

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button type="button" variant="outline-dark" onClick={handleClose}>
                Cancel
              </Button>
              <SubmitButton
                isSubmitting={isSubmitting}
                isSent={sentPhase}
                idleLabel="Send Inquiry"
                submittingLabel="Sending..."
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
