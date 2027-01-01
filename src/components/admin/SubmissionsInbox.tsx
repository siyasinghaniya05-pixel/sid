"use client";

import { useCallback, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import {
  CheckCircle2,
  Download,
  MessageCircle,
  RefreshCw,
  RotateCcw,
} from "lucide-react";
import type {
  CareerOutcome,
  DisplayedSubmissionStatus,
  SubmissionStatus,
  SubmissionType,
} from "@/types/database";
import {
  getDisplayedStatus,
  isUnviewedNew,
} from "@/lib/submission-status";
import {
  markSubmissionSeenAction,
  markSubmissionUnreadAction,
} from "@/app/admin/actions";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/ToastProvider";
import { CloseSubmissionModal } from "@/components/admin/CloseSubmissionModal";
import {
  STATUS_BADGE_VARIANT,
  type SubmissionRow,
} from "@/components/admin/SubmissionDetailPanel";

const SubmissionDetailPanel = dynamic(
  () =>
    import("@/components/admin/SubmissionDetailPanel").then(
      (mod) => mod.SubmissionDetailPanel
    ),
  { ssr: false }
);

const INBOX_PAGE_SIZE = 25;

export type { SubmissionRow };
export type SubmissionsByType = Record<SubmissionType, SubmissionRow[]>;

const SUBMISSION_TABS: Array<{
  type: SubmissionType;
  label: string;
  columns: Array<{ key: string; label: string }>;
}> = [
  {
    type: "contact",
    label: "Contact Inquiries",
    columns: [
      { key: "name", label: "Name" },
      { key: "email", label: "Email" },
      { key: "phone", label: "Phone" },
      { key: "help_topic", label: "Topic" },
      { key: "message", label: "Message" },
    ],
  },
  {
    type: "quote",
    label: "Project Requests",
    columns: [
      { key: "name", label: "Name" },
      { key: "email", label: "Email" },
      { key: "phone", label: "Phone" },
      { key: "problem_statement", label: "Problem Statement" },
    ],
  },
  {
    type: "project_inquiry",
    label: "Project Inquiries",
    columns: [
      { key: "project_name", label: "Project" },
      { key: "inquiry_intent", label: "Intent" },
      { key: "name", label: "Name" },
      { key: "email", label: "Email" },
      { key: "phone", label: "Phone" },
      { key: "message", label: "Notes" },
    ],
  },
  {
    type: "workshop_booking",
    label: "Workshop Bookings",
    columns: [
      { key: "college_name", label: "Institution / Organization" },
      { key: "organization_type", label: "Type" },
      { key: "contact_person", label: "Contact Person" },
      { key: "contact_phone", label: "Phone" },
      { key: "contact_email", label: "Email" },
      { key: "preferred_date", label: "Preferred Date" },
      { key: "alternate_date", label: "Alternate Date" },
      { key: "confirmed_date", label: "Confirmed Date" },
      { key: "student_count", label: "Participants" },
      { key: "notes", label: "Notes" },
    ],
  },
  {
    type: "career_application",
    label: "Career Applications",
    columns: [
      { key: "opening_title", label: "Role / Opening" },
      { key: "name", label: "Name" },
      { key: "email", label: "Email" },
      { key: "phone", label: "Phone" },
      { key: "college", label: "College / Company" },
      { key: "branch", label: "Branch" },
      { key: "year", label: "Year" },
      { key: "weekly_hours", label: "Hrs/Wk" },
      { key: "resume_url", label: "Resume Link" },
      { key: "skills", label: "Skills" },
      { key: "outcome_tag", label: "Outcome" },
      { key: "status_note", label: "Status Note" },
    ],
  },
  {
    type: "early_access",
    label: "EterNova Platform Updates",
    columns: [{ key: "email", label: "Email" }],
  },
];

function escapeCsvCell(value: unknown): string {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replaceAll('"', '""')}"`;
  }
  return str;
}

function getRowPrimaryTitle(type: SubmissionType, row: SubmissionRow): string {
  if (type === "workshop_booking") {
    return String(row.college_name || row.contact_person || "Workshop Booking");
  }
  if (type === "early_access") {
    return String(row.email || "Early-Access Signup");
  }
  if (type === "project_inquiry") {
    return `${String(row.name || "Buyer")} — ${String(row.project_name || "Project")}`;
  }
  return String(row.name || row.email || "Submission");
}

function getRowSubtitle(type: SubmissionType, row: SubmissionRow): string {
  if (type === "contact") {
    return `${String(row.help_topic || "")} · ${String(row.email || "")}${
      row.phone ? ` · ${String(row.phone)}` : ""
    }`;
  }
  if (type === "quote") {
    return `${String(row.email || "")}${row.phone ? ` · ${String(row.phone)}` : ""}`;
  }
  if (type === "project_inquiry") {
    return `${String(row.inquiry_intent || "")} · ${String(row.email || "")} · ${String(row.phone || "")}`;
  }
  if (type === "workshop_booking") {
    return `${String(row.contact_person || "")}${
      row.organization_type ? ` · ${String(row.organization_type)}` : ""
    } · ${String(row.student_count || 0)} participants · Pref: ${String(row.preferred_date || "")}`;
  }
  if (type === "career_application") {
    return `${String(row.opening_title || "General Application")} · ${String(row.college || "")} · ${String(row.branch || "")}${
      row.outcome_tag ? ` · ${String(row.outcome_tag)}` : ""
    }`;
  }
  return "EterNova Platform updates list";
}

interface SubmissionsInboxProps {
  data: SubmissionsByType;
  adminEmail: string;
  onDataChange: (next: SubmissionsByType) => void;
  initialType?: SubmissionType;
  initialSubmissionId?: string;
}

export function SubmissionsInbox({
  data,
  adminEmail,
  onDataChange,
  initialType,
  initialSubmissionId,
}: SubmissionsInboxProps) {
  const shouldReduceMotion = useReducedMotion();
  const { showToast } = useToast();

  const [activeType, setActiveType] = useState<SubmissionType>(
    initialType ?? "contact"
  );
  const [statusFilter, setStatusFilter] = useState<
    "All" | DisplayedSubmissionStatus
  >("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);

  const [selectedId, setSelectedId] = useState<string | null>(() => {
    if (!initialSubmissionId) return null;
    const list = data[initialType ?? "contact"] ?? [];
    return list.some((r) => r.id === initialSubmissionId)
      ? initialSubmissionId
      : null;
  });
  const [openContactMenu, setOpenContactMenu] = useState(false);

  const [closeModalRow, setCloseModalRow] = useState<SubmissionRow | null>(
    null
  );
  const [closingBusy, setClosingBusy] = useState(false);
  const [closeError, setCloseError] = useState<string | null>(null);

  const activeTab =
    SUBMISSION_TABS.find((t) => t.type === activeType) ?? SUBMISSION_TABS[0];

  const allTypeRows = useMemo(() => data[activeType] ?? [], [data, activeType]);

  const statusCounts = useMemo(() => {
    return {
      All: allTypeRows.length,
      New: allTypeRows.filter((r) => getDisplayedStatus(r) === "New").length,
      Seen: allTypeRows.filter((r) => getDisplayedStatus(r) === "Seen").length,
      Contacted: allTypeRows.filter(
        (r) => getDisplayedStatus(r) === "Contacted"
      ).length,
      Closed: allTypeRows.filter((r) => getDisplayedStatus(r) === "Closed")
        .length,
    };
  }, [allTypeRows]);

  const rows = useMemo(() => {
    if (statusFilter === "All") return allTypeRows;
    return allTypeRows.filter((row) => getDisplayedStatus(row) === statusFilter);
  }, [allTypeRows, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(rows.length / INBOX_PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const pagedRows = useMemo(() => {
    const start = (safePage - 1) * INBOX_PAGE_SIZE;
    return rows.slice(start, start + INBOX_PAGE_SIZE);
  }, [rows, safePage]);

  const selectedRow = useMemo(() => {
    if (!selectedId) return null;
    return allTypeRows.find((r) => r.id === selectedId) ?? null;
  }, [allTypeRows, selectedId]);

  const handleTypeSelect = (type: SubmissionType) => {
    setActiveType(type);
    setCurrentPage(1);
    setSelectedId(null);
    setOpenContactMenu(false);
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const res = await fetch(
        `/api/admin/submissions?type=${activeType}&export=all`
      );
      const json = await res.json();
      if (res.ok && Array.isArray(json.rows)) {
        onDataChange({ ...data, [activeType]: json.rows as SubmissionRow[] });
      }
    } finally {
      setRefreshing(false);
    }
  };

  const handleAutoMarkSeen = useCallback(
    async (row: SubmissionRow) => {
      if (row.status !== "New" || row.viewed_at) return;

      const previousList = data[activeType] ?? [];
      const optimisticNow = new Date().toISOString();
      const optimisticRow: SubmissionRow = {
        ...row,
        viewed_at: optimisticNow,
        viewed_by: adminEmail,
        viewed_by_email: adminEmail,
      };

      onDataChange({
        ...data,
        [activeType]: previousList.map((r) =>
          r.id === row.id ? optimisticRow : r
        ),
      });

      const res = await markSubmissionSeenAction({
        type: activeType,
        id: row.id,
      });

      if (!res.ok || !res.row) {
        onDataChange({ ...data, [activeType]: previousList });
        showToast(
          res.error || "Unable to mark submission as seen. Changes reverted.",
          "error"
        );
        return;
      }

      onDataChange({
        ...data,
        [activeType]: previousList.map((r) =>
          r.id === row.id ? res.row! : r
        ),
      });
    },
    [activeType, adminEmail, data, onDataChange, showToast]
  );

  const handleMarkUnread = useCallback(
    async (row: SubmissionRow) => {
      const previousList = data[activeType] ?? [];
      const optimisticRow: SubmissionRow = {
        ...row,
        viewed_at: null,
        viewed_by: null,
        viewed_by_email: null,
      };

      onDataChange({
        ...data,
        [activeType]: previousList.map((r) =>
          r.id === row.id ? optimisticRow : r
        ),
      });

      const res = await markSubmissionUnreadAction({
        type: activeType,
        id: row.id,
      });

      if (!res.ok || !res.row) {
        onDataChange({ ...data, [activeType]: previousList });
        showToast(
          res.error || "Unable to mark submission as unread. Changes reverted.",
          "error"
        );
        return;
      }

      onDataChange({
        ...data,
        [activeType]: previousList.map((r) =>
          r.id === row.id ? res.row! : r
        ),
      });
      showToast("Marked as unread");
    },
    [activeType, data, onDataChange, showToast]
  );

  const performStatusTransition = async (
    row: SubmissionRow,
    nextStatus: SubmissionStatus,
    extras?: {
      closing_note?: string;
      confirmed_date?: string;
      outcome_tag?: CareerOutcome;
    }
  ): Promise<boolean> => {
    const previousList = data[activeType] ?? [];
    const optimisticRow: SubmissionRow = {
      ...row,
      status: nextStatus,
      viewed_at: nextStatus === "New" ? null : row.viewed_at,
      viewed_by: nextStatus === "New" ? null : row.viewed_by,
      viewed_by_email: nextStatus === "New" ? null : row.viewed_by_email,
      closing_note:
        nextStatus === "Closed"
          ? extras?.closing_note ?? row.closing_note
          : row.closing_note,
      confirmed_date:
        extras?.confirmed_date !== undefined
          ? extras.confirmed_date || null
          : row.confirmed_date,
      outcome_tag:
        extras?.outcome_tag !== undefined ? extras.outcome_tag : row.outcome_tag,
    };

    onDataChange({
      ...data,
      [activeType]: previousList.map((r) => (r.id === row.id ? optimisticRow : r)),
    });

    try {
      const res = await fetch("/api/admin/submissions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: activeType,
          id: row.id,
          status: nextStatus,
          closing_note: extras?.closing_note ?? "",
          confirmed_date: extras?.confirmed_date ?? "",
          outcome_tag: extras?.outcome_tag ?? "",
        }),
      });
      const json = await res.json();

      if (!res.ok || !json.row) {
        onDataChange({ ...data, [activeType]: previousList });
        const errMsg =
          json.error || "Unable to update submission status. Changes reverted.";
        if (nextStatus === "Closed") {
          setCloseError(errMsg);
        }
        showToast(errMsg, "error");
        return false;
      }

      onDataChange({
        ...data,
        [activeType]: previousList.map((r) =>
          r.id === row.id ? (json.row as SubmissionRow) : r
        ),
      });

      const toastLabel =
        nextStatus === "Closed"
          ? "Submission moved to Closed"
          : nextStatus === "New"
            ? "Submission reset to New"
            : row.status === "Closed" && nextStatus === "Contacted"
              ? "Submission reopened as Contacted"
              : "Submission marked as Contacted";
      showToast(toastLabel, "success");
      return true;
    } catch {
      onDataChange({ ...data, [activeType]: previousList });
      const errMsg = "Network error while updating status. Changes reverted.";
      if (nextStatus === "Closed") {
        setCloseError(errMsg);
      }
      showToast(errMsg, "error");
      return false;
    }
  };

  const handleConfirmCloseModal = async (payload: {
    closing_note: string;
    confirmed_date?: string;
    outcome_tag?: CareerOutcome;
  }) => {
    if (!closeModalRow || closingBusy) return;
    setCloseError(null);
    setClosingBusy(true);
    const ok = await performStatusTransition(closeModalRow, "Closed", payload);
    setClosingBusy(false);
    if (ok) {
      setCloseModalRow(null);
    }
  };

  const handleUpdateExtras = async (
    row: SubmissionRow,
    payload: {
      confirmed_date?: string;
      status_note?: string;
      outcome_tag?: CareerOutcome;
    }
  ): Promise<boolean> => {
    const previousList = data[activeType] ?? [];
    try {
      const res = await fetch("/api/admin/submissions", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: activeType,
          id: row.id,
          action: "update_extras",
          confirmed_date: payload.confirmed_date ?? "",
          status_note: payload.status_note ?? "",
          outcome_tag: payload.outcome_tag,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.row) {
        showToast(json.error || "Failed to update submission details", "error");
        return false;
      }
      onDataChange({
        ...data,
        [activeType]: previousList.map((r) =>
          r.id === row.id ? (json.row as SubmissionRow) : r
        ),
      });
      showToast("Details updated");
      return true;
    } catch {
      showToast("Network error while saving details", "error");
      return false;
    }
  };

  const handleExportCsv = () => {
    const headers = [
      "ID",
      "Status",
      "Submitted At",
      "Seen at",
      "Contacted At",
      "Contacted By",
      "Closed At",
      "Closed By",
      "Closing Note",
      ...activeTab.columns.map((c) => c.label),
    ];
    const csvRows = [
      headers.map(escapeCsvCell).join(","),
      ...rows.map((row) =>
        [
          row.id,
          getDisplayedStatus(row),
          row.created_at,
          row.viewed_at ?? "",
          row.contacted_at ?? "",
          row.contacted_by ?? "",
          row.closed_at ?? "",
          row.closed_by ?? "",
          row.closing_note ?? "",
          ...activeTab.columns.map((c) => row[c.key]),
        ]
          .map(escapeCsvCell)
          .join(",")
      ),
    ];

    const blob = new Blob([csvRows.join("\n")], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${activeType}-submissions-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-xl font-bold text-[#2B1A12]">
            Submissions Inbox
          </h2>
          <p className="text-sm text-[#6B5848]">
            Click any row to open full details, follow-up channels, internal
            notes, and activity log.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline-dark"
            size="sm"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <RefreshCw
              className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
            />
            <span>Refresh</span>
          </Button>
          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={handleExportCsv}
            disabled={rows.length === 0}
          >
            <Download className="h-4 w-4" />
            <span>Export CSV ({rows.length})</span>
          </Button>
        </div>
      </div>

      {/* Submission Type Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#DDD0BC] pb-4">
        {SUBMISSION_TABS.map((tab) => {
          const count = data[tab.type]?.length ?? 0;
          const newCount =
            data[tab.type]?.filter((r) => isUnviewedNew(r)).length ?? 0;
          const isSelected = activeType === tab.type;

          return (
            <button
              key={tab.type}
              type="button"
              onClick={() => handleTypeSelect(tab.type)}
              className={`inline-flex items-center gap-2 rounded-[6px] px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                isSelected
                  ? "bg-[#2B1A12] text-[#F7F1E8]"
                  : "bg-[#F7F1E8] border border-[#DDD0BC] text-[#2B1A12] hover:bg-[#EDE3D3]"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  isSelected
                    ? "bg-white/20 text-[#FFFBF5]"
                    : "bg-[#FFFBF5] text-[#6B5848]"
                }`}
              >
                {count}
              </span>
              {newCount > 0 && (
                <span className="rounded-full bg-[#A8692B] px-1.5 py-0.5 text-[10px] font-bold text-[#FFFBF5]">
                  {newCount} new
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Status Filter Tabs with Count Badges */}
      <div
        role="tablist"
        aria-label="Filter submissions by status"
        className="flex flex-wrap items-center gap-2 text-xs sm:text-sm"
      >
        {(["All", "New", "Seen", "Contacted", "Closed"] as const).map(
          (status) => {
            const isSelected = statusFilter === status;
            return (
              <button
                key={status}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  setStatusFilter(status);
                  setCurrentPage(1);
                }}
                className={`inline-flex items-center gap-2 rounded-[6px] px-3.5 py-1.5 font-medium transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-[#5C3A21] text-[#FFFBF5]"
                    : "border border-[#DDD0BC] bg-[#F7F1E8] text-[#2B1A12] hover:bg-[#EDE3D3]"
                }`}
              >
                <span>{status}</span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    isSelected
                      ? "bg-white/20 text-[#FFFBF5]"
                      : "bg-[#FFFBF5] text-[#6B5848]"
                  }`}
                >
                  {statusCounts[status]}
                </span>
              </button>
            );
          }
        )}
      </div>

      {/* Submissions List */}
      {rows.length === 0 ? (
        <div className="rounded-[10px] border border-dashed border-[#DDD0BC] bg-[#F7F1E8] p-10 text-center text-sm text-[#6B5848]">
          No submissions found under <strong>{activeTab.label}</strong>
          {statusFilter !== "All" ? ` with status "${statusFilter}"` : ""}.
        </div>
      ) : (
        <m.div layout={!shouldReduceMotion} className="space-y-2.5">
          <AnimatePresence mode="popLayout">
            {pagedRows.map((row) => {
              const displayedStatus = getDisplayedStatus(row);
              const isNew = displayedStatus === "New";
              const isClosed = displayedStatus === "Closed";

              return (
                <m.div
                  key={row.id}
                  layout={!shouldReduceMotion}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: isClosed ? 0.85 : 1, y: 0 }}
                  exit={
                    shouldReduceMotion
                      ? { opacity: 0 }
                      : { opacity: 0.2, x: 18 }
                  }
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  onClick={() => {
                    setOpenContactMenu(false);
                    setSelectedId(row.id);
                  }}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setOpenContactMenu(false);
                      setSelectedId(row.id);
                    }
                  }}
                  className={`group rounded-[10px] border p-4 transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isNew
                      ? "border-[#D9A05B] bg-[#FFFBF5] shadow-[0_2px_10px_rgba(168,105,43,0.08)] hover:border-[#A8692B]"
                      : "border-[#DDD0BC] bg-[#FFFBF5] hover:border-[#A8692B]"
                  }`}
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      {isNew && (
                        <span
                          aria-label="New submission"
                          className="h-2.5 w-2.5 rounded-full bg-[#A8692B] shrink-0"
                        />
                      )}
                      <span
                        className={`text-sm sm:text-base text-[#2B1A12] truncate ${
                          isNew ? "font-bold" : "font-normal"
                        }`}
                      >
                        {getRowPrimaryTitle(activeType, row)}
                      </span>
                      <AnimatePresence mode="wait">
                        <m.span
                          key={displayedStatus}
                          initial={{ opacity: 0.5 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0.5 }}
                          transition={{ duration: 0.18 }}
                        >
                          <Badge variant={STATUS_BADGE_VARIANT[displayedStatus]}>
                            {isNew && (
                              <span
                                aria-hidden="true"
                                className="h-1.5 w-1.5 rounded-full bg-[#FFFBF5]"
                              />
                            )}
                            <span>{displayedStatus}</span>
                          </Badge>
                        </m.span>
                      </AnimatePresence>
                    </div>

                    <p
                      className={`text-xs sm:text-sm text-[#6B5848] truncate ${
                        isNew ? "font-medium text-[#2B1A12]/80" : ""
                      }`}
                    >
                      {getRowSubtitle(activeType, row)}
                    </p>
                    <p className="text-[11px] text-[#6B5848]">
                      {new Date(row.created_at).toLocaleString()}
                    </p>
                  </div>

                  {/* Quick-Action Icons */}
                  <div
                    className="flex items-center gap-2 shrink-0 self-end sm:self-center"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      title="Contact"
                      aria-label="Open contact options"
                      onClick={() => {
                        setOpenContactMenu(true);
                        setSelectedId(row.id);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-[4px] bg-[#5C3A21] px-2.5 py-1.5 text-xs font-semibold text-[#FFFBF5] hover:bg-[#462B17] transition-colors cursor-pointer"
                    >
                      <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Contact</span>
                    </button>

                    {isClosed ? (
                      <button
                        type="button"
                        title="Reopen"
                        aria-label="Reopen submission"
                        onClick={() =>
                          void performStatusTransition(row, "Contacted")
                        }
                        className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#DDD0BC] bg-[#FFFBF5] px-2.5 py-1.5 text-xs font-semibold text-[#2B1A12] hover:bg-[#EDE3D3] transition-colors cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Reopen</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        title="Close"
                        aria-label="Close submission"
                        onClick={() => {
                          setCloseError(null);
                          setCloseModalRow(row);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#DDD0BC] bg-[#FFFBF5] px-2.5 py-1.5 text-xs font-semibold text-[#2B1A12] hover:bg-[#EDE3D3] transition-colors cursor-pointer"
                      >
                        <CheckCircle2
                          className="h-3.5 w-3.5 text-[#6B5848]"
                          aria-hidden="true"
                        />
                        <span>Close</span>
                      </button>
                    )}
                  </div>
                </m.div>
              );
            })}
          </AnimatePresence>
        </m.div>
      )}

      {rows.length > INBOX_PAGE_SIZE && (
        <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#DDD0BC] text-xs sm:text-sm">
          <span className="text-[#6B5848]">
            Page <strong className="text-[#2B1A12]">{safePage}</strong> of{" "}
            <strong className="text-[#2B1A12]">{totalPages}</strong> (
            {rows.length} total)
          </span>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline-dark"
              size="sm"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            >
              Previous
            </Button>
            <Button
              type="button"
              variant="outline-dark"
              size="sm"
              disabled={safePage >= totalPages}
              onClick={() =>
                setCurrentPage((p) => Math.min(totalPages, p + 1))
              }
            >
              Next
            </Button>
          </div>
        </div>
      )}

      {/* Detail Slide-Over Panel */}
      <AnimatePresence>
        {selectedRow && (
          <SubmissionDetailPanel
            key={selectedRow.id}
            submission={selectedRow}
            submissionType={activeType}
            initialOpenContact={openContactMenu}
            suspendEscape={Boolean(closeModalRow)}
            onClosePanel={() => {
              setSelectedId(null);
              setOpenContactMenu(false);
            }}
            onRequestCloseModal={(row) => {
              setCloseError(null);
              setCloseModalRow(row);
            }}
            onStatusTransition={(row, nextStatus) =>
              performStatusTransition(row, nextStatus)
            }
            onAutoMarkSeen={handleAutoMarkSeen}
            onMarkUnread={handleMarkUnread}
            onUpdateExtras={handleUpdateExtras}
          />
        )}
      </AnimatePresence>

      {/* Close Submission Confirmation Dialog */}
      <CloseSubmissionModal
        key={closeModalRow?.id ?? "closed"}
        open={Boolean(closeModalRow)}
        submissionType={activeType}
        submissionLabel={
          closeModalRow ? getRowPrimaryTitle(activeType, closeModalRow) : ""
        }
        defaultConfirmedDate={String(closeModalRow?.confirmed_date ?? "")}
        defaultOutcomeTag={
          (closeModalRow?.outcome_tag as CareerOutcome) ?? ""
        }
        submitting={closingBusy}
        errorMessage={closeError}
        onConfirm={handleConfirmCloseModal}
        onCancel={() => {
          if (!closingBusy) {
            setCloseError(null);
            setCloseModalRow(null);
          }
        }}
      />
    </div>
  );
}
