"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, Sparkles } from "lucide-react";
import { siteConfig } from "@/config/site";
import {
  earlyAccessFormSchema,
  type EarlyAccessFormValues,
} from "@/lib/validation";
import { submitPublicForm } from "@/lib/submit-form";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { FormField, Input } from "@/components/ui/FormField";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useToast } from "@/components/ui/ToastProvider";

interface EarlyAccessModalProps {
  open: boolean;
  onClose: () => void;
}

export function EarlyAccessModal({ open, onClose }: EarlyAccessModalProps) {
  const shouldReduceMotion = useReducedMotion();
  const { showToast } = useToast();
  const [serverError, setServerError] = useState<string | null>(null);
  const [sentPhase, setSentPhase] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting, submitCount },
  } = useForm<EarlyAccessFormValues>({
    resolver: zodResolver(earlyAccessFormSchema) as never,
    mode: "onBlur",
    reValidateMode: "onChange",
    shouldFocusError: true,
    defaultValues: {
      type: "early_access",
      email: "",
      website: "",
      loaded_at: 0,
    },
  });

  useEffect(() => {
    if (open) {
      setValue("loaded_at", Date.now());
    }
  }, [open, setValue]);

  const handleClose = () => {
    setSuccessMessage(null);
    setSentPhase(false);
    setServerError(null);
    onClose();
  };

  const onSubmit = async (values: EarlyAccessFormValues) => {
    if (isSubmitting || sentPhase) return;
    setServerError(null);
    try {
      const res = await submitPublicForm(values);
      const msg = res.duplicate
        ? "You're already on the list"
        : "You're on the updates list.";
      setSentPhase(true);
      showToast(msg, res.duplicate ? "info" : "success");
      window.setTimeout(() => {
        setSentPhase(false);
        setSuccessMessage(msg);
        reset();
      }, 450);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to join updates list.";
      setServerError(msg);
      showToast(msg, "error");
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={`${siteConfig.eternalPlatform.name} — ${siteConfig.eternalPlatform.ctaLabel}`}
      subtitle={`${siteConfig.eternalPlatform.line} Leave your email to receive updates.`}
    >
      <AnimatePresence mode="wait">
        {successMessage ? (
          <motion.div
            key="ea-success"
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
              {successMessage}
            </h4>
            <p className="text-sm text-[#6B5848] max-w-sm mx-auto">
              We’ll notify you when updates for{" "}
              {siteConfig.eternalPlatform.name} are ready.
            </p>
            <Button onClick={handleClose} variant="navy">
              Close
            </Button>
          </motion.div>
        ) : (
          <motion.form
            key="ea-form"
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
              <label htmlFor="ea-website">Website</label>
              <input
                id="ea-website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                {...register("website")}
              />
            </div>

            <FormField
              label="Email Address"
              htmlFor="ea-email"
              required
              error={errors.email?.message}
              shakeKey={submitCount}
            >
              <Input
                id="ea-email"
                type="email"
                autoComplete="email"
                placeholder="you@domain.com"
                hasError={!!errors.email}
                {...register("email")}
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
                idleLabel="Notify Me"
                submittingLabel="Joining..."
                variant="teal"
                size="md"
                idleIcon={<Sparkles className="h-4 w-4" aria-hidden="true" />}
              />
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </Modal>
  );
}
