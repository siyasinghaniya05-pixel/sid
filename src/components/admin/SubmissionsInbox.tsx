"use client";

import { useMemo, useState } from "react";
import { Download, RefreshCw } from "lucide-react";
import type { SubmissionStatus, SubmissionType } from "@/types/database";
import { Button } from "@/components/ui/Button";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";

export type SubmissionRow = Record<string, unknown> & {
  id: string;
  status: SubmissionStatus;
  created_at: string;
};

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
    label: "Quote Requests",
    columns: [
      { key: "name", label: "Name" },
      { key: "email", label: "Email" },
      { key: "phone", label: "Phone" },
      { key: "budget_range", label: "Budget" },
      { key: "timeline", label: "Timeline" },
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
      { key: "college_name", label: "College / School" },
      { key: "contact_person", label: "Contact Person" },
      { key: "contact_phone", label: "Phone" },
      { key: "contact_email", label: "Email" },
      { key: "preferred_date", label: "Preferred Date" },
      { key: "alternate_date", label: "Alternate Date" },
      { key: "student_count", label: "Students" },
      { key: "notes", label: "Notes" },
    ],
  },
  {
    type: "internship_application",
    label: "Internship Applications",
    columns: [
      { key: "name", label: "Name" },
      { key: "email", label: "Email" },
      { key: "phone", label: "Phone" },
      { key: "college", label: "College" },
      { key: "branch", label: "Branch" },
      { key: "year", label: "Year" },
      { key: "weekly_hours", label: "Hrs/Wk" },
      { key: "resume_url", label: "Resume Link" },
      { key: "opening_title", label: "Track" },
      { key: "skills", label: "Skills" },
    ],
  },
  {
    type: "early_access",
    label: "Early-Access Signups",
    columns: [{ key: "email", label: "Email" }],
  },
];

const STATUS_BADGE: Record<SubmissionStatus, BadgeVariant> = {
  New: "blue",
  Contacted: "amber",
  Closed: "teal",
};

function escapeCsvCell(value: unknown): string {
  const str = String(value ?? "");
  if (/[",\n\r]/.test(str)) {
    return `"${str.replaceAll('"', '""')}"`;
  }
  return str;
}

export function SubmissionsInbox({
  initialData,
}: {
  initialData: SubmissionsByType;
}) {
  const [data, setData] = useState<SubmissionsByType>(initialData);
  const [activeType, setActiveType] = useState<SubmissionType>("contact");
  const [statusFilter, setStatusFilter] = useState<"All" | SubmissionStatus>(
    "All"
  );
  const [refreshing, setRefreshing] = useState(false);

  const activeTab =
    SUBMISSION_TABS.find((t) => t.type === activeType) ?? SUBMISSION_TABS[0];

  const rows = useMemo(() => {
    const list = data[activeType] ?? [];
    if (statusFilter === "All") return list;
    return list.filter((row) => row.status === statusFilter);
  }, [data, activeType, statusFilter]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      const res = await fetch(`/api/admin/submissions?type=${activeType}`);
      const json = await res.json();
      if (res.ok && Array.isArray(json.rows)) {
        setData((prev) => ({ ...prev, [activeType]: json.rows }));
      }
    } finally {
      setRefreshing(false);
    }
  };

  const handleStatusChange = async (id: string, status: SubmissionStatus) => {
    setData((prev) => ({
      ...prev,
      [activeType]: prev[activeType].map((r) =>
        r.id === id ? { ...r, status } : r
      ),
    }));

    await fetch("/api/admin/submissions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: activeType, id, status }),
    });
  };

  const handleExportCsv = () => {
    const headers = [
      "ID",
      "Status",
      "Submitted At",
      ...activeTab.columns.map((c) => c.label),
    ];
    const csvRows = [
      headers.map(escapeCsvCell).join(","),
      ...rows.map((row) =>
        [
          row.id,
          row.status,
          row.created_at,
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
          <p className="text-sm text-slate-600">
            Review inquiries across all 6 forms, update follow-up status, and
            export CSV reports.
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

      {/* Type Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-4">
        {SUBMISSION_TABS.map((tab) => {
          const count = data[tab.type]?.length ?? 0;
          const newCount =
            data[tab.type]?.filter((r) => r.status === "New").length ?? 0;
          const isSelected = activeType === tab.type;

          return (
            <button
              key={tab.type}
              type="button"
              onClick={() => setActiveType(tab.type)}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                isSelected
                  ? "bg-[#2B1A12] text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  isSelected
                    ? "bg-white/20 text-white"
                    : "bg-white text-slate-700"
                }`}
              >
                {count}
              </span>
              {newCount > 0 && (
                <span className="rounded-full bg-[#A8692B] px-1.5 py-0.5 text-[10px] font-bold text-[#071529]">
                  {newCount} new
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Status Filter */}
      <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
        <span className="font-medium text-slate-500">Filter by status:</span>
        {(["All", "New", "Contacted", "Closed"] as const).map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setStatusFilter(status)}
            className={`rounded-lg px-3 py-1 font-medium cursor-pointer ${
              statusFilter === status
                ? "bg-[#5C3A21] text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {/* Submissions List */}
      {rows.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-sm text-slate-600">
          No submissions found under <strong>{activeTab.label}</strong>
          {statusFilter !== "All" ? ` with status "${statusFilter}"` : ""}.
        </div>
      ) : (
        <div className="space-y-3">
          {rows.map((row) => (
            <div
              key={row.id}
              className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <Badge variant={STATUS_BADGE[row.status]}>{row.status}</Badge>
                  <span className="text-xs text-slate-500">
                    {new Date(row.created_at).toLocaleString()}
                  </span>
                </div>

                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600">
                  <span>Status:</span>
                  <select
                    value={row.status}
                    onChange={(e) =>
                      handleStatusChange(
                        row.id,
                        e.target.value as SubmissionStatus
                      )
                    }
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-[#2B1A12]"
                  >
                    <option value="New">New</option>
                    <option value="Contacted">Contacted</option>
                    <option value="Closed">Closed</option>
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 text-sm">
                {activeTab.columns.map((col) => (
                  <div key={col.key} className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      {col.label}
                    </p>
                    <p className="mt-0.5 text-slate-800 break-words whitespace-pre-wrap">
                      {String(row[col.key] ?? "—") || "—"}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
