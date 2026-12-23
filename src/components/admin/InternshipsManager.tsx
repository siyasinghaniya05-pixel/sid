"use client";

import { useMemo, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Edit2, Loader2, Plus, Trash2 } from "lucide-react";
import type { InternshipOpening } from "@/types/database";
import { internshipOpeningInputSchema } from "@/lib/validation";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { AnimatedCheckbox } from "@/components/ui/AnimatedCheckbox";
import { useToast } from "@/components/ui/ToastProvider";
import { FormField, Input, Textarea } from "@/components/ui/FormField";

export function InternshipsManager({
  initialOpenings,
}: {
  initialOpenings: InternshipOpening[];
}) {
  const shouldReduceMotion = useReducedMotion();
  const { showToast } = useToast();

  const [openings, setOpenings] =
    useState<InternshipOpening[]>(initialOpenings);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [domain, setDomain] = useState("");
  const [duration, setDuration] = useState("6 Months");
  const [mode, setMode] = useState("Hybrid / Remote");
  const [deadline, setDeadline] = useState("");
  const [description, setDescription] = useState("");
  const [skillsText, setSkillsText] = useState("");
  const [isOpen, setIsOpen] = useState(true);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const todayStr = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setDomain("");
    setDuration("6 Months");
    setMode("Hybrid / Remote");
    setDeadline("");
    setDescription("");
    setSkillsText("");
    setIsOpen(true);
    setFieldErrors({});
    setShowForm(false);
  };

  const startEdit = (item: InternshipOpening) => {
    setEditingId(item.id);
    setTitle(item.title);
    setDomain(item.domain);
    setDuration(item.duration);
    setMode(item.mode);
    setDeadline(item.deadline || "");
    setDescription(item.description);
    setSkillsText(item.skills_required.join(", "));
    setIsOpen(item.is_open);
    setFieldErrors({});
    setShowForm(true);
    setFeedback(null);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setFeedback(null);
    setFieldErrors({});

    const skills = skillsText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const parsed = internshipOpeningInputSchema.safeParse({
      title,
      domain,
      duration,
      mode,
      deadline,
      description,
      skills_required: skills,
      is_open: isOpen,
      display_order: editingId ? undefined : openings.length + 1,
    });

    if (!parsed.success) {
      const errs = parsed.error.flatten().fieldErrors;
      setFieldErrors({
        title: errs.title?.[0] ?? "",
        domain: errs.domain?.[0] ?? "",
        deadline: errs.deadline?.[0] ?? "",
        description: errs.description?.[0] ?? "",
      });
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/internships", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(editingId ? { id: editingId } : {}),
          ...parsed.data,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save opening");

      if (editingId) {
        setOpenings((prev) =>
          prev.map((o) => (o.id === editingId ? data.opening : o))
        );
        setFeedback({ type: "success", text: "Internship opening updated." });
        showToast("Opening updated!");
      } else {
        setOpenings((prev) => [...prev, data.opening]);
        setFeedback({ type: "success", text: "Internship opening created." });
        showToast("Opening created!");
      }
      resetForm();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save opening";
      setFeedback({ type: "error", text: msg });
      showToast(msg, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleOpen = async (item: InternshipOpening) => {
    const res = await fetch("/api/admin/internships", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: item.id, is_open: !item.is_open }),
    });
    if (res.ok) {
      const data = await res.json();
      setOpenings((prev) =>
        prev.map((o) => (o.id === item.id ? data.opening : o))
      );
      showToast(data.opening.is_open ? "Opening reopened." : "Opening closed.");
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this internship opening?")) return;
    const res = await fetch(
      `/api/admin/internships?id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setOpenings((prev) => prev.filter((o) => o.id !== id));
      setFeedback({ type: "success", text: "Opening deleted." });
      showToast("Opening deleted.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-xl font-bold text-[#2B1A12]">
            Internship Openings ({openings.length})
          </h2>
          <p className="text-sm text-[#6B5848]">
            Add, edit, close, or delete tracks displayed on the Internships page.
          </p>
        </div>

        <Button
          type="button"
          variant="primary"
          onClick={() => {
            if (showForm) resetForm();
            else setShowForm(true);
          }}
        >
          <Plus className="h-4 w-4" />
          <span>{showForm ? "Close Editor" : "Add Opening"}</span>
        </Button>
      </div>

      {feedback && (
        <p
          role="status"
          className={`rounded-xl px-4 py-2.5 text-sm font-medium ${
            feedback.type === "success"
              ? "bg-teal-50 text-teal-800 border border-teal-200"
              : "bg-rose-50 text-rose-700 border border-rose-200"
          }`}
        >
          {feedback.text}
        </p>
      )}

      {showForm && (
        <form
          onSubmit={handleSave}
          noValidate
          className="rounded-[10px] border border-[#DDD0BC] bg-[#F7F1E8] p-5 sm:p-6 space-y-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <FormField
              label="Role Title"
              htmlFor="adm-int-title"
              required
              error={fieldErrors.title}
            >
              <Input
                id="adm-int-title"
                required
                value={title}
                hasError={!!fieldErrors.title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Embedded Firmware Intern"
              />
            </FormField>

            <FormField
              label="Domain"
              htmlFor="adm-int-domain"
              required
              error={fieldErrors.domain}
            >
              <Input
                id="adm-int-domain"
                required
                value={domain}
                hasError={!!fieldErrors.domain}
                onChange={(e) => setDomain(e.target.value)}
                placeholder="AI & ML, Embedded & ENTC"
              />
            </FormField>

            <FormField
              label="Application Deadline"
              htmlFor="adm-int-deadline"
              required
              error={fieldErrors.deadline}
            >
              <Input
                id="adm-int-deadline"
                type="date"
                required
                min={todayStr}
                value={deadline}
                hasError={!!fieldErrors.deadline}
                onChange={(e) => setDeadline(e.target.value)}
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <FormField label="Duration" htmlFor="adm-int-dur" required>
              <Input
                id="adm-int-dur"
                required
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
              />
            </FormField>

            <FormField label="Work Mode" htmlFor="adm-int-mode" required>
              <Input
                id="adm-int-mode"
                required
                value={mode}
                onChange={(e) => setMode(e.target.value)}
              />
            </FormField>

            <FormField
              label="Skills"
              htmlFor="adm-int-skills"
              optional
              hint="Comma-separated"
            >
              <Input
                id="adm-int-skills"
                value={skillsText}
                onChange={(e) => setSkillsText(e.target.value)}
                placeholder="Python, PyTorch, Git"
              />
            </FormField>
          </div>

          <FormField
            label="Role Description"
            htmlFor="adm-int-desc"
            required
            hint="10 to 1000 characters"
            counter={`${description.trim().length} / 1000`}
            error={fieldErrors.description}
          >
            <Textarea
              id="adm-int-desc"
              required
              rows={3}
              maxLength={1000}
              value={description}
              hasError={!!fieldErrors.description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What the student team will build and learn"
            />
          </FormField>

          <AnimatedCheckbox
            id="adm-int-open"
            checked={isOpen}
            onChange={setIsOpen}
            label="Open for applications"
          />

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline-dark" onClick={resetForm}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{editingId ? "Save Changes" : "Create Opening"}</span>
            </Button>
          </div>
        </form>
      )}

      <div className="space-y-3">
        <AnimatePresence>
          {openings.map((item) => (
            <motion.div
              key={item.id}
              layout={!shouldReduceMotion}
              initial={{ opacity: 1 }}
              exit={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, x: 24 }
              }
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-[10px] border border-[#DDD0BC] bg-[#FFFBF5] p-4 shadow-xs"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="blue">{item.domain}</Badge>
                  <Badge variant={item.is_open ? "teal" : "slate"}>
                    {item.is_open ? "Open" : "Closed"}
                  </Badge>
                  <span className="text-xs text-[#6B5848]">
                    {item.duration} · {item.mode} · Deadline: {item.deadline}
                  </span>
                </div>
                <h4 className="font-bold text-[#2B1A12]">{item.title}</h4>
                <p className="text-xs sm:text-sm text-[#6B5848] line-clamp-1">
                  {item.description}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  role="switch"
                  aria-checked={item.is_open}
                  aria-label={item.is_open ? "Close opening" : "Reopen opening"}
                  onClick={() => handleToggleOpen(item)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full p-0.5 transition-colors duration-200 cursor-pointer ${
                    item.is_open ? "bg-[#3A6B4C]" : "bg-[#DDD0BC]"
                  }`}
                >
                  <motion.span
                    layout={!shouldReduceMotion}
                    transition={{ duration: 0.18, ease: "easeOut" }}
                    className={`h-5 w-5 rounded-full bg-[#FFFBF5] shadow-xs ${
                      item.is_open ? "ml-auto" : "mr-auto"
                    }`}
                  />
                </button>
                <button
                  type="button"
                  aria-label="Edit opening"
                  onClick={() => startEdit(item)}
                  className="rounded-[4px] border border-[#DDD0BC] p-2 text-[#6B5848] hover:bg-[#EDE3D3] hover:text-[#5C3A21] cursor-pointer"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Delete opening"
                  onClick={() => handleDelete(item.id)}
                  className="rounded-[4px] border border-[#DDD0BC] p-2 text-[#6B5848] hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
