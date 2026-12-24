"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  CalendarCheck,
  Check,
  ChevronDown,
  Clock,
  Copy,
  ExternalLink,
  EyeOff,
  Layers,
  Loader2,
  Mail,
  MessageCircle,
  Phone,
  RotateCcw,
  Save,
  Send,
  X,
} from "lucide-react";
import type {
  CareerOutcome,
  DisplayedSubmissionStatus,
  ProjectBranch,
  SubmissionNote,
  SubmissionStatus,
  SubmissionType,
} from "@/types/database";
import { siteConfig } from "@/config/site";
import { sanitizeText } from "@/lib/validation";
import { getDisplayedStatus } from "@/lib/submission-status";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { BrandVisualBlock } from "@/components/ui/BrandVisualBlock";
import { Button } from "@/components/ui/Button";
import { FormField, Input, Select, Textarea } from "@/components/ui/FormField";
import { useToast } from "@/components/ui/ToastProvider";

export interface SubmissionProjectPreview {
  id: string;
  title: string;
  media_url: string;
  media_type: "image" | "video";
  branch: ProjectBranch;
}

export type SubmissionRow = Record<string, unknown> & {
  id: string;
  status: SubmissionStatus;
  created_at: string;
  viewed_at?: string | null;
  viewed_by?: string | null;
  viewed_by_email?: string | null;
  contacted_at?: string | null;
  contacted_by?: string | null;
  closed_at?: string | null;
  closed_by?: string | null;
  closing_note?: string | null;
  confirmed_date?: string | null;
  status_note?: string | null;
  outcome_tag?: CareerOutcome | null;
  project?: SubmissionProjectPreview | null;
};

export const STATUS_BADGE_VARIANT: Record<
  DisplayedSubmissionStatus,
  BadgeVariant
> = {
  New: "statusNew",
  Seen: "statusSeen",
  Contacted: "statusContacted",
  Closed: "statusClosed",
};

const TYPE_TITLES: Record<SubmissionType, string> = {
  contact: "Contact Inquiry",
  quote: "Project Request",
  project_inquiry: "Project Inquiry",
  workshop_booking: "Workshop Booking",
  career_application: "Career Application",
  early_access: `${siteConfig.platform.name} Updates`,
};

export function getSubmissionContactInfo(
  type: SubmissionType,
  row: SubmissionRow
): { name: string; phone: string; email: string; context: string } {
  const name = String(row.name ?? row.contact_person ?? "").trim();
  const phone =
    type === "early_access"
      ? ""
      : String(row.phone ?? row.contact_phone ?? "").trim();
  const email = String(row.email ?? row.contact_email ?? "").trim();

  let context = TYPE_TITLES[type];
  if (type === "project_inquiry" && row.project_name) {
    context = `project "${String(row.project_name)}"`;
  } else if (type === "workshop_booking" && row.college_name) {
    context = `workshop request for ${String(row.college_name)}`;
  } else if (type === "career_application") {
    context = `career application (${String(row.opening_title || "General Application")})`;
  } else if (type === "quote") {
    context = "project build request";
  } else if (type === "contact" && row.help_topic) {
    context = String(row.help_topic);
  } else if (type === "early_access") {
    context = `${siteConfig.platform.name} updates`;
  }

  return { name, phone, email, context };
}

function buildPrefilledMessages(
  type: SubmissionType,
  row: SubmissionRow
): { waUrl: string | null; telUrl: string | null; mailtoUrl: string | null } {
  const { name, phone, email, context } = getSubmissionContactInfo(type, row);
  const greetingName = name || "there";
  const digits = phone.replace(/\D/g, "");

  const orgName = String(
    row.college_name || "your institution or organization"
  ).trim();
  const waText =
    type === "workshop_booking"
      ? `Hello ${greetingName}, thank you for your workshop request for ${orgName}.`
      : `Hi ${greetingName}, this is ${siteConfig.name} following up on your ${context} inquiry.`;
  const waUrl =
    digits.length >= 7
      ? `https://wa.me/${digits}?text=${encodeURIComponent(waText)}`
      : null;

  const telUrl = phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : null;

  const emailSubject = `[${siteConfig.name}] Re: Your ${TYPE_TITLES[type]}`;
  const emailBody =
    type === "workshop_booking"
      ? `Hello ${greetingName},\n\nThank you for your workshop request for ${orgName}.\n\nBest regards,\n${siteConfig.name}\n`
      : `Hi ${greetingName},\n\nThank you for reaching out to ${siteConfig.name} regarding ${context}.\n\nBest regards,\n${siteConfig.name}\n`;
  const mailtoUrl = email
    ? `mailto:${email}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`
    : null;

  return { waUrl, telUrl, mailtoUrl };
}

interface SubmissionDetailPanelProps {
  submission: SubmissionRow;
  submissionType: SubmissionType;
  initialOpenContact?: boolean;
  suspendEscape?: boolean;
  onClosePanel: () => void;
  onRequestCloseModal: (row: SubmissionRow) => void;
  onStatusTransition: (
    row: SubmissionRow,
    nextStatus: SubmissionStatus
  ) => Promise<boolean>;
  onAutoMarkSeen: (row: SubmissionRow) => Promise<void>;
  onMarkUnread: (row: SubmissionRow) => Promise<void>;
  onUpdateExtras: (
    row: SubmissionRow,
    payload: {
      confirmed_date?: string;
      status_note?: string;
      outcome_tag?: CareerOutcome;
    }
  ) => Promise<boolean>;
}

export function SubmissionDetailPanel({
  submission,
  submissionType,
  initialOpenContact = false,
  suspendEscape = false,
  onClosePanel,
  onRequestCloseModal,
  onStatusTransition,
  onAutoMarkSeen,
  onMarkUnread,
  onUpdateExtras,
}: SubmissionDetailPanelProps) {
  const shouldReduceMotion = useReducedMotion();
  const { showToast } = useToast();

  const [contactMenuOpen, setContactMenuOpen] = useState(initialOpenContact);
  const [statusBusy, setStatusBusy] = useState(false);
  const [unreadBusy, setUnreadBusy] = useState(false);
  const [copiedField, setCopiedField] = useState<"Phone" | "Email" | null>(
    null
  );
  const seenAttemptedIdRef = useRef<string | null>(null);

  const displayedStatus = getDisplayedStatus(submission);

  useEffect(() => {
    if (seenAttemptedIdRef.current === submission.id) return;
    if (submission.status === "New" && !submission.viewed_at) {
      seenAttemptedIdRef.current = submission.id;
      void onAutoMarkSeen(submission);
    } else {
      seenAttemptedIdRef.current = submission.id;
    }
  }, [submission, onAutoMarkSeen]);

  // Per-type editable extras state
  const [confirmedDate, setConfirmedDate] = useState(
    String(submission.confirmed_date ?? "")
  );
  const [statusNote, setStatusNote] = useState(
    String(submission.status_note ?? "")
  );
  const [outcomeTag, setOutcomeTag] = useState<CareerOutcome>(
    (submission.outcome_tag as CareerOutcome) ?? ""
  );
  const [savingExtras, setSavingExtras] = useState(false);

  // Internal notes state
  const [notes, setNotes] = useState<SubmissionNote[]>([]);
  const [notesLoading, setNotesLoading] = useState(true);
  const [noteInput, setNoteInput] = useState("");
  const [savingNote, setSavingNote] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(
      `/api/admin/submissions/notes?type=${encodeURIComponent(submissionType)}&id=${encodeURIComponent(submission.id)}`
    )
      .then((res) => res.json())
      .then((json) => {
        if (active && Array.isArray(json.notes)) {
          setNotes(json.notes as SubmissionNote[]);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setNotesLoading(false);
      });

    return () => {
      active = false;
    };
  }, [submission.id, submissionType]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (suspendEscape) return;
      if (e.key === "Escape") {
        if (contactMenuOpen) {
          setContactMenuOpen(false);
        } else {
          onClosePanel();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [contactMenuOpen, onClosePanel, suspendEscape]);

  const { phone, email } = getSubmissionContactInfo(submissionType, submission);
  const { waUrl, telUrl, mailtoUrl } = buildPrefilledMessages(
    submissionType,
    submission
  );

  const handleMarkContacted = async () => {
    if (statusBusy) return;
    setStatusBusy(true);
    await onStatusTransition(submission, "Contacted");
    setStatusBusy(false);
  };

  const handleReopen = async () => {
    if (statusBusy) return;
    setStatusBusy(true);
    await onStatusTransition(submission, "Contacted");
    setStatusBusy(false);
  };

  const triggerContactFollowUpToast = () => {
    setContactMenuOpen(false);
    if (submission.status === "New") {
      showToast("Mark as contacted?", "info", {
        label: "Yes",
        onClick: () => {
          void onStatusTransition(submission, "Contacted");
        },
      });
    }
  };

  const handleCopy = async (value: string, label: "Phone" | "Email") => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(label);
      window.setTimeout(() => {
        setCopiedField((prev) => (prev === label ? null : prev));
      }, 1500);
      showToast(`${label} copied`);
      triggerContactFollowUpToast();
    } catch {
      showToast(`Unable to copy ${label.toLowerCase()}`, "error");
    }
  };

  const handleAddNote = async (e: FormEvent) => {
    e.preventDefault();
    if (savingNote) return;
    const clean = sanitizeText(noteInput);
    if (!clean) {
      showToast("Enter a note before adding", "error");
      return;
    }
    if (clean.length > 500) {
      showToast("Note cannot exceed 500 characters", "error");
      return;
    }

    setSavingNote(true);
    try {
      const res = await fetch("/api/admin/submissions/notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submission_type: submissionType,
          submission_id: submission.id,
          note: clean,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        showToast(json.error || "Failed to save note", "error");
        return;
      }
      setNotes((prev) => [json.note as SubmissionNote, ...prev]);
      setNoteInput("");
      showToast("Internal note saved");
    } catch {
      showToast("Network error while saving note", "error");
    } finally {
      setSavingNote(false);
    }
  };

  const handleSaveExtras = async () => {
    if (savingExtras) return;
    const cleanNote = sanitizeText(statusNote);
    if (cleanNote.length > 500) {
      showToast("Status note cannot exceed 500 characters", "error");
      return;
    }
    setSavingExtras(true);
    await onUpdateExtras(submission, {
      confirmed_date:
        submissionType === "workshop_booking" ? confirmedDate : undefined,
      status_note:
        submissionType === "career_application" ? cleanNote : undefined,
      outcome_tag:
        submissionType === "career_application" ? outcomeTag : undefined,
    });
    setSavingExtras(false);
  };

  const handleMarkUnreadClick = async () => {
    if (unreadBusy || statusBusy) return;
    setUnreadBusy(true);
    await onMarkUnread(submission);
    setUnreadBusy(false);
  };

  const handleStatusDropdownChange = async (nextStatus: SubmissionStatus) => {
    if (statusBusy) return;
    if (nextStatus === "Closed") {
      onRequestCloseModal(submission);
      return;
    }
    if (nextStatus === submission.status && !(nextStatus === "New" && submission.viewed_at)) {
      return;
    }
    setStatusBusy(true);
    await onStatusTransition(submission, nextStatus);
    setStatusBusy(false);
  };

  const renderActionButtons = (mobileBar = false) => (
    <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
      <select
        aria-label="Status"
        value={submission.status}
        disabled={statusBusy}
        onChange={(e) =>
          void handleStatusDropdownChange(e.target.value as SubmissionStatus)
        }
        className="min-h-[38px] rounded-[4px] border border-[#DDD0BC] bg-[#FFFBF5] px-2.5 py-1.5 text-xs font-semibold text-[#2B1A12] focus:border-[#5C3A21] focus:outline-none cursor-pointer"
      >
        <option value="New">Status: New</option>
        <option value="Contacted">Status: Contacted</option>
        <option value="Closed">Status: Closed</option>
      </select>

      {submission.viewed_at && (
        <Button
          type="button"
          variant="outline-dark"
          size="sm"
          disabled={unreadBusy || statusBusy}
          onClick={handleMarkUnreadClick}
        >
          <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Mark as unread</span>
        </Button>
      )}

      {submission.status === "New" && (
        <Button
          type="button"
          variant="outline-dark"
          size="sm"
          disabled={statusBusy}
          onClick={handleMarkContacted}
        >
          <Check className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Mark as Contacted</span>
        </Button>
      )}

      {/* 1. Solid Coffee Contact Dropdown */}
      <div className="relative">
        <Button
          type="button"
          variant="primary"
          size="sm"
          aria-expanded={contactMenuOpen}
          onClick={() => setContactMenuOpen((prev) => !prev)}
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          <span>Contact</span>
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform duration-150 ${
              contactMenuOpen ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          />
        </Button>

        <AnimatePresence>
          {contactMenuOpen && (
            <motion.div
              initial={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: mobileBar ? 6 : -6 }
              }
              animate={
                shouldReduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }
              }
              exit={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: mobileBar ? 6 : -6 }
              }
              transition={{ duration: 0.18, ease: "easeOut" }}
              className={`absolute right-0 ${
                mobileBar ? "bottom-full mb-2" : "top-full mt-2"
              } w-64 rounded-[10px] border border-[#DDD0BC] bg-[#FFFBF5] p-2 shadow-[0_14px_32px_rgba(43,26,18,0.18)] z-50 space-y-1`}
            >
              {!waUrl && !telUrl && !mailtoUrl ? (
                <p className="px-3 py-2 text-xs text-[#6B5848]">
                  No contact phone or email available.
                </p>
              ) : (
                <>
                  {telUrl && (
                    <a
                      href={telUrl}
                      onClick={triggerContactFollowUpToast}
                      className="flex sm:flex items-center justify-between gap-2 rounded-[6px] bg-[#3A6B4C] sm:bg-transparent px-3 py-2.5 sm:py-2 text-sm font-semibold sm:font-medium text-[#FFFBF5] sm:text-[#2B1A12] hover:bg-[#2B1A12] sm:hover:bg-[#EDE3D3] transition-colors"
                    >
                      <span className="inline-flex items-center gap-2">
                        <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>Call {phone}</span>
                      </span>
                      <span className="sm:hidden text-[10px] uppercase tracking-wider">
                        Tap
                      </span>
                    </a>
                  )}

                  {waUrl && (
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={triggerContactFollowUpToast}
                      className="flex items-center gap-2 rounded-[6px] px-3 py-2 text-sm font-medium text-[#2B1A12] hover:bg-[#EDE3D3] transition-colors"
                    >
                      <MessageCircle
                        className="h-4 w-4 text-[#3A6B4C] shrink-0"
                        aria-hidden="true"
                      />
                      <span>WhatsApp</span>
                      <ExternalLink
                        className="h-3 w-3 ml-auto text-[#6B5848]"
                        aria-hidden="true"
                      />
                    </a>
                  )}

                  {mailtoUrl && (
                    <a
                      href={mailtoUrl}
                      onClick={triggerContactFollowUpToast}
                      className="flex items-center gap-2 rounded-[6px] px-3 py-2 text-sm font-medium text-[#2B1A12] hover:bg-[#EDE3D3] transition-colors"
                    >
                      <Mail
                        className="h-4 w-4 text-[#5C3A21] shrink-0"
                        aria-hidden="true"
                      />
                      <span>Email</span>
                    </a>
                  )}

                  {(phone || email) && (
                    <div className="my-1 border-t border-[#DDD0BC]" />
                  )}

                  {phone && (
                    <button
                      type="button"
                      onClick={() => handleCopy(phone, "Phone")}
                      className="flex w-full items-center gap-2 rounded-[6px] px-3 py-2 text-left text-xs font-medium text-[#6B5848] hover:bg-[#EDE3D3] hover:text-[#2B1A12] cursor-pointer"
                    >
                      {copiedField === "Phone" ? (
                        <Check
                          className="h-3.5 w-3.5 shrink-0 text-[#3A6B4C]"
                          aria-hidden="true"
                        />
                      ) : (
                        <Copy
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <span>
                        {copiedField === "Phone" ? "Copied" : "Copy phone"}
                      </span>
                    </button>
                  )}

                  {email && (
                    <button
                      type="button"
                      onClick={() => handleCopy(email, "Email")}
                      className="flex w-full items-center gap-2 rounded-[6px] px-3 py-2 text-left text-xs font-medium text-[#6B5848] hover:bg-[#EDE3D3] hover:text-[#2B1A12] cursor-pointer"
                    >
                      {copiedField === "Email" ? (
                        <Check
                          className="h-3.5 w-3.5 shrink-0 text-[#3A6B4C]"
                          aria-hidden="true"
                        />
                      ) : (
                        <Copy
                          className="h-3.5 w-3.5 shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <span>
                        {copiedField === "Email" ? "Copied" : "Copy email"}
                      </span>
                    </button>
                  )}
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 2. Outlined Close or Reopen */}
      {submission.status === "Closed" ? (
        <Button
          type="button"
          variant="outline-dark"
          size="sm"
          disabled={statusBusy}
          onClick={handleReopen}
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reopen</span>
        </Button>
      ) : (
        <Button
          type="button"
          variant="outline-dark"
          size="sm"
          disabled={statusBusy}
          onClick={() => onRequestCloseModal(submission)}
        >
          <span>Close</span>
        </Button>
      )}
    </div>
  );

  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        onClick={onClosePanel}
        className="fixed inset-0 bg-[#2B1A12]/45 backdrop-blur-xs"
      />

      {/* Slide-in Detail Sheet (full-screen mobile, right drawer desktop) */}
      <motion.aside
        role="dialog"
        aria-modal="true"
        aria-label="Submission detail"
        initial={shouldReduceMotion ? { opacity: 0 } : { x: "100%" }}
        animate={shouldReduceMotion ? { opacity: 1 } : { x: 0 }}
        exit={shouldReduceMotion ? { opacity: 0 } : { x: "100%" }}
        transition={{ duration: 0.2, ease: "easeOut" }}
        className="relative z-10 flex h-full w-full sm:max-w-2xl flex-col bg-[#FFFBF5] text-[#2B1A12] border-l border-[#DDD0BC] shadow-2xl"
      >
        {/* Top Sticky Header (with Desktop Action Bar top-right) */}
        <div className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-[#DDD0BC] bg-[#F7F1E8] px-5 py-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onClosePanel}
              aria-label="Close detail view"
              className="rounded-[4px] border border-[#DDD0BC] bg-[#FFFBF5] p-1.5 text-[#6B5848] hover:text-[#2B1A12] cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-[0.8px] text-[#824B18]">
                  {TYPE_TITLES[submissionType]}
                </span>
                <AnimatePresence mode="wait">
                  <motion.span
                    key={displayedStatus}
                    initial={{ opacity: 0.4 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0.4 }}
                    transition={{ duration: 0.2, ease: "easeOut" }}
                  >
                    <Badge variant={STATUS_BADGE_VARIANT[displayedStatus]}>
                      {displayedStatus === "New" && (
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 rounded-full bg-[#FFFBF5]"
                        />
                      )}
                      <span>{displayedStatus}</span>
                    </Badge>
                  </motion.span>
                </AnimatePresence>
              </div>
              <p className="text-xs text-[#6B5848] mt-0.5 truncate">
                Submitted {new Date(submission.created_at).toLocaleString()}
              </p>
            </div>
          </div>

          {/* Desktop Action Bar (top right) */}
          <div className="hidden sm:flex items-center">
            {renderActionButtons(false)}
          </div>
        </div>

        {/* Scrollable Detail Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {/* Per-type primary showcase */}
          {submissionType === "project_inquiry" && (
            <div className="rounded-[10px] border border-[#DDD0BC] bg-[#F7F1E8] p-4 flex flex-col sm:flex-row gap-4 items-start">
              <div className="relative h-24 w-32 shrink-0 overflow-hidden rounded-[6px] border border-[#DDD0BC] bg-[#2B1A12]">
                {submission.project?.media_url ? (
                  submission.project.media_type === "video" ? (
                    <video
                      src={submission.project.media_url}
                      muted
                      playsInline
                      preload="metadata"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Image
                      src={submission.project.media_url}
                      alt={submission.project.title}
                      fill
                      sizes="128px"
                      className="object-cover"
                    />
                  )
                ) : (
                  <BrandVisualBlock
                    icon={Layers}
                    className="h-full aspect-auto rounded-none border-0"
                  />
                )}
              </div>
              <div className="space-y-1.5 min-w-0 flex-1">
                <p className="text-[11px] font-semibold uppercase tracking-[0.8px] text-[#824B18]">
                  PROJECT INQUIRED
                </p>
                <h3 className="font-heading text-lg font-bold text-[#2B1A12]">
                  {String(
                    submission.project?.title || submission.project_name || ""
                  )}
                </h3>
                <Link
                  href={
                    submission.project?.branch
                      ? `/projects?branch=${encodeURIComponent(submission.project.branch)}`
                      : "/projects"
                  }
                  target="_blank"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#5C3A21] hover:underline"
                >
                  <span>View project in catalog</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </Link>
              </div>
            </div>
          )}

          {/* Submitted Fields Grid */}
          {submissionType === "early_access" ? (
            <div className="rounded-[10px] border border-[#DDD0BC] bg-[#F7F1E8] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.8px] text-[#824B18]">
                SIGNUP EMAIL
              </p>
              <p className="mt-1 text-base font-semibold text-[#2B1A12] break-all">
                {String(submission.email ?? "")}
              </p>
            </div>
          ) : (
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-[10px] border border-[#DDD0BC] bg-[#F7F1E8]/65 p-4">
              {submissionType === "contact" && (
                <>
                  <FieldItem label="Name" value={submission.name} />
                  <FieldItem label="Email" value={submission.email} />
                  <FieldItem label="Phone" value={submission.phone} />
                  <FieldItem label="Topic" value={submission.help_topic} />
                  <FieldItem
                    label="Message"
                    value={submission.message || "—"}
                    fullWidth
                  />
                </>
              )}

              {submissionType === "quote" && (
                <>
                  <FieldItem label="Name" value={submission.name} />
                  <FieldItem label="Email" value={submission.email} />
                  <FieldItem label="Phone" value={submission.phone} />
                  <FieldItem
                    label="Problem Statement"
                    value={submission.problem_statement}
                    fullWidth
                  />
                </>
              )}

              {submissionType === "project_inquiry" && (
                <>
                  <FieldItem label="Name" value={submission.name} />
                  <FieldItem label="Email" value={submission.email} />
                  <FieldItem label="Phone" value={submission.phone} />
                  <FieldItem
                    label="Intent"
                    value={submission.inquiry_intent}
                  />
                  <FieldItem
                    label="Notes"
                    value={submission.message || "—"}
                    fullWidth
                  />
                </>
              )}

              {submissionType === "workshop_booking" && (
                <>
                  <FieldItem
                    label="Institution / Organization"
                    value={submission.college_name}
                  />
                  <FieldItem
                    label="Type"
                    value={submission.organization_type || "—"}
                  />
                  <FieldItem
                    label="Contact Person"
                    value={submission.contact_person}
                  />
                  <FieldItem
                    label="Phone"
                    value={submission.contact_phone || "—"}
                  />
                  <FieldItem
                    label="Email"
                    value={submission.contact_email || "—"}
                  />
                  <FieldItem
                    label="Preferred Date"
                    value={submission.preferred_date}
                  />
                  <FieldItem
                    label="Alternate Date"
                    value={submission.alternate_date || "—"}
                  />
                  <FieldItem
                    label="Participants"
                    value={submission.student_count}
                  />
                  <FieldItem
                    label="Confirmed Date"
                    value={submission.confirmed_date || "Not confirmed yet"}
                  />
                  <FieldItem
                    label="Notes"
                    value={submission.notes || "—"}
                    fullWidth
                  />
                </>
              )}

              {submissionType === "career_application" && (
                <>
                  <FieldItem label="Name" value={submission.name} />
                  <FieldItem label="Email" value={submission.email} />
                  <FieldItem label="Phone" value={submission.phone} />
                  <FieldItem
                    label="College / Company"
                    value={submission.college}
                  />
                  <FieldItem label="Branch" value={submission.branch} />
                  <FieldItem
                    label="Year"
                    value={submission.year ? submission.year : "—"}
                  />
                  <FieldItem
                    label="Role / Opening"
                    value={submission.opening_title || "General Application"}
                  />
                  <FieldItem
                    label="Weekly Hours"
                    value={
                      submission.weekly_hours !== null &&
                      submission.weekly_hours !== undefined &&
                      submission.weekly_hours !== ""
                        ? `${submission.weekly_hours} hrs/week`
                        : "—"
                    }
                  />
                  {Boolean(submission.outcome_tag) && (
                    <FieldItem
                      label="Outcome"
                      value={submission.outcome_tag}
                    />
                  )}
                  <FieldItem
                    label="Skills"
                    value={submission.skills}
                    fullWidth
                  />
                  <div className="sm:col-span-2">
                    <dt className="text-[11px] font-semibold uppercase tracking-[0.8px] text-[#824B18]">
                      RESUME LINK
                    </dt>
                    <dd className="mt-1 text-sm text-[#2B1A12]">
                      {submission.resume_url ? (
                        <a
                          href={String(submission.resume_url)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 font-medium text-[#5C3A21] underline break-all"
                        >
                          <span>{String(submission.resume_url)}</span>
                          <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                        </a>
                      ) : (
                        "—"
                      )}
                    </dd>
                  </div>
                </>
              )}
            </dl>
          )}

          {/* Workshop Extras Editor */}
          {submissionType === "workshop_booking" && (
            <div className="rounded-[10px] border border-[#DDD0BC] bg-[#FFFBF5] p-4 space-y-3">
              <div className="flex items-center gap-2">
                <CalendarCheck
                  className="h-4 w-4 text-[#5C3A21]"
                  aria-hidden="true"
                />
                <h4 className="text-sm font-bold text-[#2B1A12]">
                  Confirmed Workshop Date
                </h4>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 sm:items-end">
                <div className="flex-1">
                  <FormField
                    label="Confirmed Date"
                    htmlFor="detail-confirmed-date"
                    optional
                  >
                    <Input
                      id="detail-confirmed-date"
                      type="date"
                      value={confirmedDate}
                      onChange={(e) => setConfirmedDate(e.target.value)}
                    />
                  </FormField>
                </div>
                <Button
                  type="button"
                  variant="outline-dark"
                  size="sm"
                  disabled={savingExtras}
                  onClick={handleSaveExtras}
                >
                  {savingExtras ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Save className="h-3.5 w-3.5" />
                  )}
                  <span>Save Date</span>
                </Button>
              </div>
            </div>
          )}

          {/* Career Extras Editor */}
          {submissionType === "career_application" && (
            <div className="rounded-[10px] border border-[#DDD0BC] bg-[#FFFBF5] p-4 space-y-4">
              <h4 className="text-sm font-bold text-[#2B1A12]">
                Evaluation &amp; Status Note
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <FormField
                  label="Outcome Tag"
                  htmlFor="detail-outcome-tag"
                  optional
                >
                  <Select
                    id="detail-outcome-tag"
                    value={outcomeTag}
                    onChange={(e) =>
                      setOutcomeTag(e.target.value as CareerOutcome)
                    }
                  >
                    <option value="">Not set</option>
                    <option value="Selected">Selected</option>
                    <option value="Not selected">Not selected</option>
                    <option value="On hold">On hold</option>
                  </Select>
                </FormField>

                <FormField
                  label="Status Note"
                  htmlFor="detail-status-note"
                  optional
                  hint="Up to 500 characters"
                  counter={`${statusNote.trim().length} / 500`}
                >
                  <Input
                    id="detail-status-note"
                    maxLength={500}
                    value={statusNote}
                    onChange={(e) => setStatusNote(e.target.value)}
                    placeholder="e.g. Shortlisted for 15-min interview"
                  />
                </FormField>
              </div>

              <div className="flex justify-end">
                <Button
                  type="button"
                  variant="outline-dark"
                  size="sm"
                  disabled={savingExtras}
                  onClick={handleSaveExtras}
                >
                  {savingExtras ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Save className="h-3.5 w-3.5" />
                  )}
                  <span>Save Evaluation</span>
                </Button>
              </div>
            </div>
          )}

          {/* Internal Admin Notes */}
          <div className="rounded-[10px] border border-[#DDD0BC] bg-[#FFFBF5] p-4 space-y-4">
            <div>
              <h4 className="text-sm font-bold text-[#2B1A12]">
                Internal Notes (Admin Only)
              </h4>
              <p className="text-xs text-[#6B5848]">
                Timestamped follow-up notes visible only inside the Admin Panel.
              </p>
            </div>

            <form onSubmit={handleAddNote} noValidate className="space-y-2.5">
              <Textarea
                rows={2}
                maxLength={500}
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder="Add a note (e.g. Called, will confirm next week)"
              />
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-[#6B5848]">
                  {noteInput.trim().length} / 500 characters
                </span>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={savingNote}
                >
                  {savingNote ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Send className="h-3.5 w-3.5" />
                  )}
                  <span>Add Note</span>
                </Button>
              </div>
            </form>

            {notesLoading ? (
              <p className="text-xs text-[#6B5848]">Loading notes...</p>
            ) : notes.length === 0 ? (
              <p className="text-xs text-[#6B5848]">No internal notes yet.</p>
            ) : (
              <ul className="space-y-2.5 border-t border-[#DDD0BC] pt-3">
                {notes.map((n) => (
                  <li
                    key={n.id}
                    className="rounded-[8px] border border-[#DDD0BC] bg-[#F7F1E8] px-3.5 py-2.5 text-sm"
                  >
                    <p className="text-[#2B1A12] whitespace-pre-wrap">
                      {n.note}
                    </p>
                    <p className="mt-1 text-[11px] text-[#6B5848]">
                      {n.created_by} ·{" "}
                      {new Date(n.created_at).toLocaleString()}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Activity Log */}
          <div className="rounded-[10px] border border-[#DDD0BC] bg-[#F7F1E8] p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#5C3A21]" aria-hidden="true" />
              <h4 className="text-sm font-bold text-[#2B1A12]">Activity Log</h4>
            </div>
            <ul className="space-y-2 text-xs text-[#2B1A12]/85">
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#A8692B] shrink-0" />
                <span>
                  <strong>Submitted</strong> on{" "}
                  {new Date(submission.created_at).toLocaleString()}
                </span>
              </li>

              {submission.viewed_at && (
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#8C7D70] shrink-0" />
                  <span>
                    <strong>Viewed</strong> by{" "}
                    {submission.viewed_by_email ||
                      submission.viewed_by ||
                      "Admin"}{" "}
                    at {new Date(submission.viewed_at).toLocaleString()}
                  </span>
                </li>
              )}

              {submission.contacted_at && (
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#5C3A21] shrink-0" />
                  <span>
                    <strong>Contacted</strong> by{" "}
                    {submission.contacted_by || "Admin"} at{" "}
                    {new Date(submission.contacted_at).toLocaleString()}
                  </span>
                </li>
              )}

              {submission.closed_at && (
                <li className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#7A6B60] shrink-0" />
                  <span>
                    <strong>Closed</strong> by {submission.closed_by || "Admin"}{" "}
                    at {new Date(submission.closed_at).toLocaleString()}
                    {submission.closing_note
                      ? ` — Note: "${submission.closing_note}"`
                      : ""}
                  </span>
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Mobile Sticky Action Bar (bottom) */}
        <div className="sm:hidden sticky bottom-0 z-20 border-t border-[#DDD0BC] bg-[#F7F1E8] px-4 py-3">
          {renderActionButtons(true)}
        </div>
      </motion.aside>
    </div>
  );
}

function FieldItem({
  label,
  value,
  fullWidth = false,
}: {
  label: string;
  value: unknown;
  fullWidth?: boolean;
}) {
  return (
    <div className={fullWidth ? "sm:col-span-2" : ""}>
      <dt className="text-[11px] font-semibold uppercase tracking-[0.8px] text-[#824B18]">
        {label}
      </dt>
      <dd className="mt-0.5 text-sm text-[#2B1A12] whitespace-pre-wrap break-words">
        {String(value ?? "—")}
      </dd>
    </div>
  );
}
