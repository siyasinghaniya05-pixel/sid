"use client";

import { useEffect, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import {
  CAREER_BRANCH_OPTIONS,
  CAREER_YEAR_OPTIONS,
} from "@/config/form-options";
import {
  careerApplicationFormSchema,
  type CareerApplicationFormValues,
} from "@/lib/validation";
import { submitPublicForm } from "@/lib/submit-form";
import { Button } from "@/components/ui/Button";
import { FormField, Input, Textarea } from "@/components/ui/FormField";
import { AnimatedSelect } from "@/components/ui/AnimatedSelect";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useToast } from "@/components/ui/ToastProvider";

interface CareerApplicationFormProps {
  selectedOpening?: string;
  onDone?: () => void;
}

const BRANCH_OPTIONS = [...CAREER_BRANCH_OPTIONS];
const YEAR_OPTIONS = [
  { value: "", label: "Not applicable / Prefer not to say" },
  ...CAREER_YEAR_OPTIONS,
];

export function CareerApplicationForm({
  selectedOpening = "General Application",
  onDone,
}: CareerApplicationFormProps) {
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
  } = useForm<CareerApplicationFormValues>({
    resolver: zodResolver(careerApplicationFormSchema) as never,
    mode: "onBlur",
    reValidateMode: "onChange",
    shouldFocusError: true,
    defaultValues: {
      type: "career_application",
      name: "",
      email: "",
      phone: "",
      college: "",
      branch: undefined,
      year: "",
      skills: "",
      weekly_hours: null,
      resume_url: "",
      opening_title: selectedOpening,
      website: "",
      loaded_at: 0,
    },
  });

  useEffect(() => {
    setValue("loaded_at", Date.now());
  }, [setValue, submitted, selectedOpening]);

  useEffect(() => {
    setValue("opening_title", selectedOpening);
  }, [selectedOpening, setValue]);

  const skillsValue = useWatch({ control, name: "skills" }) ?? "";
  const skillsLength = skillsValue.trim().length;

  const onSubmit = async (values: CareerApplicationFormValues) => {
    if (isSubmitting || sentPhase) return;
    setServerError(null);
    try {
      await submitPublicForm(values);
      setSentPhase(true);
      showToast("Application submitted.");
      window.setTimeout(() => {
        setSentPhase(false);
        setSubmitted(true);
        reset({
          type: "career_application",
          name: "",
          email: "",
          phone: "",
          college: "",
          branch: undefined,
          year: "",
          skills: "",
          weekly_hours: null,
          resume_url: "",
          opening_title: selectedOpening,
          website: "",
          loaded_at: 0,
        });
      }, 450);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Failed to submit application.";
      setServerError(msg);
      showToast(msg, "error");
    }
  };

  return (
    <AnimatePresence mode="wait">
      {submitted ? (
        <motion.div
          key="career-success"
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="rounded-[10px] border border-[#D9A05B] bg-[#FFFBF5] p-8 text-center text-[#2B1A12] space-y-4"
        >
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EDE3D3] text-[#5C3A21]">
            <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
          </div>
          <h3 className="font-heading text-xl font-bold">
            Application Submitted
          </h3>
          <p className="text-sm text-[#6B5848] max-w-md mx-auto">
            Your application has been received. Our team will review your
            profile and follow up if there is a fit.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button
              type="button"
              variant="outline-dark"
              onClick={() => setSubmitted(false)}
            >
              Submit Another Application
            </Button>
            {onDone && (
              <Button type="button" variant="navy" onClick={onDone}>
                Done
              </Button>
            )}
          </div>
        </motion.div>
      ) : (
        <motion.form
          key="career-form"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-4"
        >
          <input type="hidden" {...register("type")} />
          <input type="hidden" {...register("opening_title")} />
          <div className="hidden" aria-hidden="true">
            <label htmlFor="career-website">Website</label>
            <input
              id="career-website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              {...register("website")}
            />
          </div>

          {selectedOpening && selectedOpening !== "General Application" && (
            <FormField
              label="Role"
              htmlFor="career-role"
              required
            >
              <Input
                id="career-role"
                readOnly
                value={selectedOpening}
                className="bg-[#EDE3D3]! font-medium text-[#2B1A12]"
              />
            </FormField>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              label="Name"
              htmlFor="career-name"
              required
              error={errors.name?.message}
              shakeKey={submitCount}
            >
              <Input
                id="career-name"
                type="text"
                autoComplete="name"
                placeholder="Your full name"
                hasError={!!errors.name}
                {...register("name")}
              />
            </FormField>

            <FormField
              label="College or Company"
              htmlFor="career-college"
              required
              error={errors.college?.message}
              shakeKey={submitCount}
            >
              <Input
                id="career-college"
                type="text"
                autoComplete="organization"
                placeholder="College or company name"
                hasError={!!errors.college}
                {...register("college")}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              label="Email"
              htmlFor="career-email"
              required
              error={errors.email?.message}
              shakeKey={submitCount}
            >
              <Input
                id="career-email"
                type="email"
                autoComplete="email"
                placeholder="you@domain.com"
                hasError={!!errors.email}
                {...register("email")}
              />
            </FormField>

            <FormField
              label="Phone / WhatsApp"
              htmlFor="career-phone"
              required
              error={errors.phone?.message}
              shakeKey={submitCount}
            >
              <Input
                id="career-phone"
                type="tel"
                autoComplete="tel"
                placeholder="10-digit mobile number"
                hasError={!!errors.phone}
                {...register("phone")}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              label="Branch"
              htmlFor="career-branch"
              required
              error={errors.branch?.message}
              shakeKey={submitCount}
            >
              <Controller
                control={control}
                name="branch"
                render={({ field }) => (
                  <AnimatedSelect
                    id="career-branch"
                    ref={field.ref}
                    value={field.value ?? ""}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    options={BRANCH_OPTIONS}
                    placeholder="Select branch"
                    hasError={!!errors.branch}
                  />
                )}
              />
            </FormField>

            <FormField
              label="Year"
              htmlFor="career-year"
              optional
              error={errors.year?.message}
              shakeKey={submitCount}
            >
              <Controller
                control={control}
                name="year"
                render={({ field }) => (
                  <AnimatedSelect
                    id="career-year"
                    ref={field.ref}
                    value={field.value ?? ""}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    options={YEAR_OPTIONS}
                    placeholder="Select year (if student)"
                    hasError={!!errors.year}
                  />
                )}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <FormField
              label="Skills"
              htmlFor="career-skills"
              required
              hint="3 to 500 characters"
              counter={`${skillsLength} / 500`}
              error={errors.skills?.message}
              shakeKey={submitCount}
              className="sm:col-span-2"
            >
              <Textarea
                id="career-skills"
                rows={3}
                maxLength={500}
                placeholder="C/C++, Python, KiCad, SolidWorks"
                hasError={!!errors.skills}
                {...register("skills")}
              />
            </FormField>

            <FormField
              label="Weekly Hours Available"
              htmlFor="career-hours"
              optional
              hint="1 to 60 hours/week"
              error={errors.weekly_hours?.message}
              shakeKey={submitCount}
            >
              <Input
                id="career-hours"
                type="number"
                min={1}
                max={60}
                step={1}
                placeholder="e.g. 20"
                hasError={!!errors.weekly_hours}
                {...register("weekly_hours")}
              />
            </FormField>
          </div>

          <FormField
            label="Resume Link"
            htmlFor="career-resume"
            optional
            hint="Valid https:// link only"
            error={errors.resume_url?.message}
            shakeKey={submitCount}
          >
            <Input
              id="career-resume"
              type="url"
              autoComplete="url"
              placeholder="https://drive.google.com/..."
              hasError={!!errors.resume_url}
              {...register("resume_url")}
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

          <div className="pt-1 flex justify-end">
            <SubmitButton
              isSubmitting={isSubmitting}
              isSent={sentPhase}
              idleLabel="Submit Application"
              submittingLabel="Submitting..."
              variant="primary"
              idleIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
            />
          </div>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
