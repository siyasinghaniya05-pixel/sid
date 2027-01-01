"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  ArrowUp,
  Edit2,
  Loader2,
  Plus,
  Trash2,
  Upload,
} from "lucide-react";
import type { MediaType, Project, ProjectBranch } from "@/types/database";
import { projectInputSchema } from "@/lib/validation";
import {
  prepareAndValidateUpload,
  uploadMediaWithProgress,
} from "@/lib/image-upload";
import { Button } from "@/components/ui/Button";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/ToastProvider";
import {
  FormField,
  Input,
  Select,
  Textarea,
} from "@/components/ui/FormField";

const BRANCHES: ProjectBranch[] = [
  "CS/AI",
  "ENTC/Electronics",
  "Mechanical/CAD",
  "Chemical",
];

const branchBadgeVariant: Record<ProjectBranch, BadgeVariant> = {
  "CS/AI": "cs",
  "ENTC/Electronics": "entc",
  "Mechanical/CAD": "cad",
  Chemical: "chemical",
};

interface ProjectsManagerProps {
  initialProjects: Project[];
}

export function ProjectsManager({ initialProjects }: ProjectsManagerProps) {
  const shouldReduceMotion = useReducedMotion();
  const { showToast } = useToast();

  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const [title, setTitle] = useState("");
  const [branch, setBranch] = useState<ProjectBranch>("CS/AI");
  const [description, setDescription] = useState("");
  const [keywordsText, setKeywordsText] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [mediaType, setMediaType] = useState<MediaType>("image");
  const [isPublished, setIsPublished] = useState(true);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setTitle("");
    setBranch("CS/AI");
    setDescription("");
    setKeywordsText("");
    setMediaUrl("");
    setThumbnailUrl("");
    setMediaType("image");
    setIsPublished(true);
    setFieldErrors({});
    setUploadProgress(0);
    setShowForm(false);
  };

  const startEdit = (p: Project) => {
    setEditingId(p.id);
    setTitle(p.title);
    setBranch(p.branch);
    setDescription(p.description);
    setKeywordsText((p.keywords ?? []).join(", "));
    setMediaUrl(p.media_url);
    setThumbnailUrl(p.thumbnail_url ?? "");
    setMediaType(p.media_type);
    setIsPublished(p.is_published);
    setFieldErrors({});
    setShowForm(true);
    setFeedback(null);
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const rawFile = e.target.files?.[0];
    if (!rawFile) return;
    setUploading(true);
    setUploadProgress(10);
    setFeedback(null);

    try {
      const processedFile = await prepareAndValidateUpload(
        rawFile,
        "project-media"
      );
      const data = await uploadMediaWithProgress(
        processedFile,
        "project-media",
        setUploadProgress
      );

      setMediaUrl(data.url);
      setThumbnailUrl(data.thumbnail_url ?? "");
      setMediaType(data.media_type);
      setFieldErrors((prev) => ({ ...prev, media_url: "" }));
      setFeedback({ type: "success", text: "Media uploaded successfully." });
      showToast("Project media uploaded!");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Upload failed";
      setFeedback({ type: "error", text: msg });
      showToast(msg, "error");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setFeedback(null);
    setFieldErrors({});

    const parsedKeywords = keywordsText
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean);

    const candidate = {
      title,
      branch,
      description,
      keywords: parsedKeywords,
      media_url: mediaUrl,
      thumbnail_url: thumbnailUrl,
      media_type: mediaType,
      is_published: isPublished,
      display_order: editingId
        ? projects.find((p) => p.id === editingId)?.display_order ?? 0
        : projects.length + 1,
    };

    const parsed = projectInputSchema.safeParse(candidate);
    if (!parsed.success) {
      const errs = parsed.error.flatten().fieldErrors;
      setFieldErrors({
        title: errs.title?.[0] ?? "",
        branch: errs.branch?.[0] ?? "",
        description: errs.description?.[0] ?? "",
        keywords: errs.keywords?.[0] ?? "",
        media_url: errs.media_url?.[0] ?? "",
      });
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/admin/projects", {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(editingId ? { id: editingId } : {}),
          ...parsed.data,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save failed");

      if (editingId) {
        setProjects((prev) =>
          prev.map((p) => (p.id === editingId ? data.project : p))
        );
        setFeedback({ type: "success", text: "Project updated." });
        showToast("Project updated!");
      } else {
        setProjects((prev) => [...prev, data.project]);
        setFeedback({ type: "success", text: "Project added to catalog." });
        showToast("Project created!");
      }
      resetForm();
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save project";
      setFeedback({ type: "error", text: msg });
      showToast(msg, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this project from the catalog?")) return;
    setFeedback(null);
    const res = await fetch(`/api/admin/projects?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setProjects((prev) => prev.filter((p) => p.id !== id));
      setFeedback({ type: "success", text: "Project deleted." });
      showToast("Project deleted.");
    } else {
      setFeedback({ type: "error", text: "Could not delete project." });
      showToast("Could not delete project.", "error");
    }
  };

  const handleTogglePublish = async (project: Project) => {
    const res = await fetch("/api/admin/projects", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: project.id,
        is_published: !project.is_published,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setProjects((prev) =>
        prev.map((p) => (p.id === project.id ? data.project : p))
      );
      showToast(
        data.project.is_published ? "Project published." : "Project hidden."
      );
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= projects.length) return;
    const copy = [...projects];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    setProjects(copy);

    await fetch("/api/admin/projects", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "reorder",
        orderedIds: copy.map((p) => p.id),
      }),
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-xl font-bold text-[#2B1A12]">
            Projects Catalog ({projects.length})
          </h2>
          <p className="text-sm text-slate-600">
            Add, edit, upload media, reorder, or hide ready-made projects.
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
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>{showForm ? "Close Editor" : "Add New Project"}</span>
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
          <h3 className="text-base font-bold text-[#2B1A12]">
            {editingId ? "Edit Project" : "New Project"}
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              label="Project Title"
              htmlFor="adm-proj-title"
              required
              hint="3 to 100 characters"
              counter={`${title.trim().length} / 100`}
              error={fieldErrors.title}
            >
              <Input
                id="adm-proj-title"
                required
                maxLength={100}
                value={title}
                hasError={!!fieldErrors.title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Autonomous Line-Following Rover"
              />
            </FormField>

            <FormField
              label="Engineering Branch"
              htmlFor="adm-proj-branch"
              required
              error={fieldErrors.branch}
            >
              <Select
                id="adm-proj-branch"
                value={branch}
                hasError={!!fieldErrors.branch}
                onChange={(e) => setBranch(e.target.value as ProjectBranch)}
              >
                {BRANCHES.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </Select>
            </FormField>
          </div>

          <FormField
            label="Short Description"
            htmlFor="adm-proj-desc"
            required
            error={fieldErrors.description}
            hint="10 to 200 characters"
            counter={`${description.trim().length} / 200`}
          >
            <Textarea
              id="adm-proj-desc"
              required
              rows={3}
              maxLength={200}
              value={description}
              hasError={!!fieldErrors.description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Concise overview of what this project delivers"
            />
          </FormField>

          <FormField
            label="Keywords"
            htmlFor="adm-proj-keywords"
            optional
            hint="Comma-separated keywords for search"
            counter={`${keywordsText.trim().length} / 200`}
            error={fieldErrors.keywords}
          >
            <Input
              id="adm-proj-keywords"
              maxLength={200}
              value={keywordsText}
              hasError={!!fieldErrors.keywords}
              onChange={(e) => setKeywordsText(e.target.value)}
              placeholder="esp32, mqtt, iot, robotics"
            />
          </FormField>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <FormField
                label="Upload Image or Demo Video"
                htmlFor="adm-proj-file"
                hint="JPG/PNG/WebP (≤ 5 MB) or MP4/WebM (≤ 50 MB)"
              >
                <label className="flex items-center justify-center gap-2 rounded-[4px] border border-dashed border-[#DDD0BC] bg-[#FFFBF5] px-3 py-2.5 text-sm font-medium text-[#2B1A12] hover:border-[#5C3A21] cursor-pointer">
                  {uploading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4 text-[#5C3A21]" />
                  )}
                  <span>
                    {uploading ? `Uploading ${uploadProgress}%...` : "Choose File"}
                  </span>
                  <input
                    id="adm-proj-file"
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,.mp4,.webm,image/jpeg,image/png,image/webp,video/mp4,video/webm"
                    className="sr-only"
                    onChange={handleFileUpload}
                    disabled={uploading}
                  />
                </label>
              </FormField>

              {uploading && (
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#DDD0BC]">
                  <m.div
                    initial={{ width: "0%" }}
                    animate={{ width: `${uploadProgress}%` }}
                    transition={{ duration: 0.15, ease: "easeOut" }}
                    className="h-full bg-[#5C3A21]"
                  />
                </div>
              )}
            </div>

            <FormField
              label="Media URL"
              htmlFor="adm-proj-url"
              required
              error={fieldErrors.media_url}
            >
              <Input
                id="adm-proj-url"
                required
                value={mediaUrl}
                hasError={!!fieldErrors.media_url}
                onChange={(e) => setMediaUrl(e.target.value)}
                placeholder="Auto-filled on upload or paste URL"
              />
            </FormField>

            <FormField label="Media Type" htmlFor="adm-proj-mtype">
              <Select
                id="adm-proj-mtype"
                value={mediaType}
                onChange={(e) => setMediaType(e.target.value as MediaType)}
              >
                <option value="image">Photo / Image</option>
                <option value="video">Demo Video</option>
              </Select>
            </FormField>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              id="adm-proj-pub"
              type="button"
              role="switch"
              aria-checked={isPublished}
              onClick={() => setIsPublished((prev) => !prev)}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-200 cursor-pointer ${
                isPublished
                  ? "bg-[#3A6B4C] border-[#3A6B4C]"
                  : "bg-[#DDD0BC] border-[#C8B9A2]"
              }`}
            >
              <m.span
                layout={!shouldReduceMotion}
                transition={{ duration: 0.18, ease: "easeOut" }}
                className={`inline-block h-4 w-4 rounded-full bg-[#FFFBF5] shadow-xs ${
                  isPublished ? "translate-x-5.5" : "translate-x-1"
                }`}
              />
            </button>
            <label
              htmlFor="adm-proj-pub"
              onClick={() => setIsPublished((prev) => !prev)}
              className="text-sm font-medium text-[#2B1A12] cursor-pointer select-none"
            >
              Published on public Projects page
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline-dark" onClick={resetForm}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={saving || uploading}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{editingId ? "Save Changes" : "Create Project"}</span>
            </Button>
          </div>
        </form>
      )}

      {/* Project List with Slide-out Delete & Animated Publish Toggle */}
      <div className="space-y-3">
        <AnimatePresence>
          {projects.map((project, index) => (
            <m.div
              key={project.id}
              layout={!shouldReduceMotion}
              initial={{ opacity: 1 }}
              exit={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, x: 24 }
              }
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-[10px] border border-[#DDD0BC] bg-[#FFFBF5] p-4 shadow-xs transition-colors duration-150 hover:bg-[#F7F1E8]/70 hover:border-[#B9803F]/60"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={branchBadgeVariant[project.branch]}>
                    {project.branch}
                  </Badge>
                  <Badge variant={project.is_published ? "teal" : "slate"}>
                    {project.is_published ? "Published" : "Hidden"}
                  </Badge>
                  <span className="text-xs text-[#6B5848]">
                    #{index + 1} · {project.media_type}
                  </span>
                </div>
                <h4 className="font-bold text-[#2B1A12] truncate">
                  {project.title}
                </h4>
                <p className="text-xs sm:text-sm text-[#6B5848] line-clamp-1">
                  {project.description}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {/* Sliding Publish/Unpublish Toggle */}
                <button
                  type="button"
                  role="switch"
                  aria-checked={project.is_published}
                  aria-label={
                    project.is_published ? "Unpublish project" : "Publish project"
                  }
                  onClick={() => handleTogglePublish(project)}
                  className={`relative inline-flex h-6 w-11 items-center rounded-full p-0.5 transition-colors duration-200 cursor-pointer ${
                    project.is_published ? "bg-[#3A6B4C]" : "bg-[#DDD0BC]"
                  }`}
                >
                  <m.span
                    layout={!shouldReduceMotion}
                    transition={{ duration: 0.18, ease: "easeOut" }}
                    className={`h-5 w-5 rounded-full bg-[#FFFBF5] shadow-xs ${
                      project.is_published ? "ml-auto" : "mr-auto"
                    }`}
                  />
                </button>

                <button
                  type="button"
                  title="Move up"
                  aria-label="Move project up"
                  disabled={index === 0}
                  onClick={() => handleMove(index, -1)}
                  className="rounded-[4px] border border-[#DDD0BC] p-2 text-[#6B5848] hover:bg-[#EDE3D3] disabled:opacity-40 cursor-pointer"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  title="Move down"
                  aria-label="Move project down"
                  disabled={index === projects.length - 1}
                  onClick={() => handleMove(index, 1)}
                  className="rounded-[4px] border border-[#DDD0BC] p-2 text-[#6B5848] hover:bg-[#EDE3D3] disabled:opacity-40 cursor-pointer"
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  title="Edit"
                  aria-label="Edit project"
                  onClick={() => startEdit(project)}
                  className="rounded-[4px] border border-[#DDD0BC] p-2 text-[#6B5848] hover:bg-[#EDE3D3] hover:text-[#5C3A21] cursor-pointer"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  title="Delete"
                  aria-label="Delete project"
                  onClick={() => handleDelete(project.id)}
                  className="rounded-[4px] border border-[#DDD0BC] p-2 text-[#6B5848] hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </m.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
