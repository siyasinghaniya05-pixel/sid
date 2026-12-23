"use client";

import { useEffect, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import {
  INTERNSHIP_BRANCHES,
  INTERNSHIP_YEARS,
  internshipApplicationFormSchema,
  type InternshipApplicationFormValues,
} from "@/lib/validation";
import { submitPublicForm } from "@/lib/submit-form";
import { Button } from "@/components/ui/Button";
import { FormField, Input, Textarea } from "@/components/ui/FormField";
import { AnimatedSelect } from "@/components/ui/AnimatedSelect";
import { SubmitButton } from "@/components/ui/SubmitButton";
import { useToast } from "@/components/ui/ToastProvider";

interface InternshipApplicationFormProps {
  selectedOpening: string;
  openingTitles: string[];
  darkCard?: boolean;
}

const BRANCH_OPTIONS = INTERNSHIP_BRANCHES.map((b) => ({ value: b, label: b }));
const YEAR_OPTIONS = INTERNSHIP_YEARS.map((y) => ({ value: y, label: y }));

export function InternshipApplicationForm({
  selectedOpening,
  openingTitles,
  darkCard = false,
}: InternshipApplicationFormProps) {
  const shouldReduceMotion = useReducedMotion();
  const { showToast } = useToast();
  const [serverError, setServerError] = useState<string | null>(null);
  const [sentPhase, setSentPhase] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const trackOptions = [
    { value: "General Track", label: "General Track" },
    ...openingTitles.map((t) => ({ value: t, label: t })),
  ];

  const {
    register,
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isSubmitting, submitCount },
  } = useForm<InternshipApplicationFormValues>({
    resolver: zodResolver(internshipApplicationFormSchema) as never,
    mode: "onBlur",
    reValidateMode: "onChange",
    shouldFocusError: true,
    defaultValues: {
      type: "internship_application",
      name: "",
      email: "",
      phone: "",
      college: "",
      branch: undefined,
      year: undefined,
      skills: "",
      weekly_hours: 15,
      resume_url: "",
      opening_title: selectedOpening || "General Track",
      website: "",
      loaded_at: 0,
    },
  });

  useEffect(() => {
    setValue("loaded_at", Date.now());
  }, [setValue, submitted]);

  useEffect(() => {
    if (selectedOpening) {
      setValue("opening_title", selectedOpening);
    }
  }, [selectedOpening, setValue]);

  const skillsValue = useWatch({ control, name: "skills" }) ?? "";
  const skillsLength = skillsValue.trim().length;

  const onSubmit = async (values: InternshipApplicationFormValues) => {
    if (isSubmitting || sentPhase) return;
    setServerError(null);
    try {
      await submitPublicForm(values);
      setSentPhase(true);
      showToast("Internship application submitted!");
      window.setTimeout(() => {
        setSentPhase(false);
        setSubmitted(true);
        reset();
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
          key="int-success"
          initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className={`rounded-[10px] p-8 text-center space-y-4 ${
            darkCard
              ? "border border-[#D9A05B]/40 bg-white/[0.05] text-[#F7F1E8]"
              : "border border-[#D9A05B] bg-[#FFFBF5] text-[#2B1A12]"
          }`}
        >
          <div
            className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${
              darkCard
                ? "bg-[#D9A05B]/20 text-[#D9A05B]"
                : "bg-[#EDE3D3] text-[#5C3A21]"
            }`}
          >
            <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
          </div>
          <h3 className="font-heading text-xl font-bold">
            Internship Application Submitted!
          </h3>
          <p
            className={`text-sm sm:text-base max-w-md mx-auto ${
              darkCard ? "text-[#F7F1E8]/80" : "text-[#6B5848]"
            }`}
          >
            Thank you for applying. Shortlisted candidates will receive a short
            practical task as Step 2 of the selection process.
          </p>
          <Button
            type="button"
            variant={darkCard ? "teal" : "navy"}
            onClick={() => setSubmitted(false)}
          >
            Submit Another Application
          </Button>
        </motion.div>
      ) : (
        <motion.form
          key="int-form"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className={
            darkCard
              ? "space-y-4"
              : "space-y-4 rounded-[10px] border border-[#DDD0BC] bg-[#FFFBF5] p-6 sm:p-8 shadow-[0_2px_10px_rgba(43,26,18,0.04)]"
          }
        >
          <input type="hidden" {...register("type")} />
          <div className="hidden" aria-hidden="true">
            <label htmlFor="int-website">Website</label>
            <input
              id="int-website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              {...register("website")}
            />
          </div>

          <FormField
            label="Track / Opening"
            htmlFor="int-opening"
            darkSurface={darkCard}
            error={errors.opening_title?.message}
            shakeKey={submitCount}
          >
            <Controller
              control={control}
              name="opening_title"
              render={({ field }) => (
                <AnimatedSelect
                  id="int-opening"
                  ref={field.ref}
                  value={field.value ?? "General Track"}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  options={trackOptions}
                  hasError={!!errors.opening_title}
                />
              )}
            />
          </FormField>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              label="Name"
              htmlFor="int-name"
              required
              darkSurface={darkCard}
              error={errors.name?.message}
              shakeKey={submitCount}
            >
              <Input
                id="int-name"
                type="text"
                autoComplete="name"
                placeholder="Your full name"
                hasError={!!errors.name}
                {...register("name")}
              />
            </FormField>

            <FormField
              label="College"
              htmlFor="int-college"
              required
              darkSurface={darkCard}
              error={errors.college?.message}
              shakeKey={submitCount}
            >
              <Input
                id="int-college"
                type="text"
                autoComplete="organization"
                placeholder="Your college or university"
                hasError={!!errors.college}
                {...register("college")}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              label="Email"
              htmlFor="int-email"
              required
              darkSurface={darkCard}
              error={errors.email?.message}
              shakeKey={submitCount}
            >
              <Input
                id="int-email"
                type="email"
                autoComplete="email"
                placeholder="you@college.edu"
                hasError={!!errors.email}
                {...register("email")}
              />
            </FormField>

            <FormField
              label="Phone / WhatsApp"
              htmlFor="int-phone"
              required
              darkSurface={darkCard}
              error={errors.phone?.message}
              shakeKey={submitCount}
            >
              <Input
                id="int-phone"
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
              htmlFor="int-branch"
              required
              darkSurface={darkCard}
              error={errors.branch?.message}
              shakeKey={submitCount}
            >
              <Controller
                control={control}
                name="branch"
                render={({ field }) => (
                  <AnimatedSelect
                    id="int-branch"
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
              htmlFor="int-year"
              required
              darkSurface={darkCard}
              error={errors.year?.message}
              shakeKey={submitCount}
            >
              <Controller
                control={control}
                name="year"
                render={({ field }) => (
                  <AnimatedSelect
                    id="int-year"
                    ref={field.ref}
                    value={field.value ?? ""}
                    onChange={field.onChange}
                    onBlur={field.onBlur}
                    options={YEAR_OPTIONS}
                    placeholder="Select year"
                    hasError={!!errors.year}
                  />
                )}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <FormField
              label="Skills"
              htmlFor="int-skills"
              required
              hint="3 to 500 characters"
              counter={`${skillsLength} / 500`}
              darkSurface={darkCard}
              error={errors.skills?.message}
              shakeKey={submitCount}
              className="sm:col-span-2"
            >
              <Textarea
                id="int-skills"
                rows={3}
                maxLength={500}
                placeholder="C/C++, Python, KiCad, SolidWorks"
                hasError={!!errors.skills}
                {...register("skills")}
              />
            </FormField>

            <FormField
              label="Weekly Hours Available"
              htmlFor="int-hours"
              required
              hint="1 to 60 hours/week"
              darkSurface={darkCard}
              error={errors.weekly_hours?.message}
              shakeKey={submitCount}
            >
              <Input
                id="int-hours"
                type="number"
                min={1}
                max={60}
                step={1}
                hasError={!!errors.weekly_hours}
                {...register("weekly_hours")}
              />
            </FormField>
          </div>

          <FormField
            label="Resume Link"
            htmlFor="int-resume"
            optional
            hint="Valid https:// link only"
            darkSurface={darkCard}
            error={errors.resume_url?.message}
            shakeKey={submitCount}
          >
            <Input
              id="int-resume"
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
              className="rounded-[4px] border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800"
            >
              {serverError}
            </p>
          )}

          <div className="pt-1">
            <SubmitButton
              isSubmitting={isSubmitting}
              isSent={sentPhase}
              idleLabel="Submit Internship Application"
              submittingLabel="Submitting..."
              variant={darkCard ? "teal" : "primary"}
              idleIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
            />
          </div>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
