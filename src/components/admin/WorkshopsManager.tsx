"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import { AnimatePresence, m, useReducedMotion } from "framer-motion";
import { Edit2, Loader2, Plus, Trash2, Upload } from "lucide-react";
import type { WorkshopPhoto, WorkshopQuote } from "@/types/database";
import {
  workshopPhotoInputSchema,
  workshopQuoteInputSchema,
} from "@/lib/validation";
import {
  prepareAndValidateUpload,
  uploadMediaWithProgress,
} from "@/lib/image-upload";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/ToastProvider";
import { FormField, Input, Textarea } from "@/components/ui/FormField";

interface WorkshopsManagerProps {
  initialPhotos: WorkshopPhoto[];
  initialQuotes: WorkshopQuote[];
}

export function WorkshopsManager({
  initialPhotos,
  initialQuotes,
}: WorkshopsManagerProps) {
  const shouldReduceMotion = useReducedMotion();
  const { showToast } = useToast();

  const [photos, setPhotos] = useState<WorkshopPhoto[]>(initialPhotos);
  const [quotes, setQuotes] = useState<WorkshopQuote[]>(initialQuotes);

  const [photoUrl, setPhotoUrl] = useState("");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [altText, setAltText] = useState("");
  const [caption, setCaption] = useState("");
  const [photoErrors, setPhotoErrors] = useState<Record<string, string>>({});
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [savingPhoto, setSavingPhoto] = useState(false);

  const [editingQuoteId, setEditingQuoteId] = useState<string | null>(null);
  const [quoteText, setQuoteText] = useState("");
  const [authorLabel, setAuthorLabel] = useState("");
  const [institutionLabel, setInstitutionLabel] = useState("");
  const [quoteErrors, setQuoteErrors] = useState<Record<string, string>>({});
  const [savingQuote, setSavingQuote] = useState(false);

  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handlePhotoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const rawFile = e.target.files?.[0];
    if (!rawFile) return;
    setUploading(true);
    setUploadProgress(10);
    setFeedback(null);

    try {
      const processed = await prepareAndValidateUpload(
        rawFile,
        "workshop-media"
      );
      const data = await uploadMediaWithProgress(
        processed,
        "workshop-media",
        setUploadProgress
      );
      setPhotoUrl(data.url);
      setThumbnailUrl(data.thumbnail_url ?? "");
      setPhotoErrors((prev) => ({ ...prev, image_url: "" }));
      setFeedback({
        type: "success",
        text: "Photo uploaded. Add alt text & caption, then click Add Photo.",
      });
      showToast("Workshop photo uploaded!");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Upload failed";
      setFeedback({ type: "error", text: msg });
      showToast(msg, "error");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  const handleAddPhoto = async (e: FormEvent) => {
    e.preventDefault();
    if (savingPhoto) return;
    setFeedback(null);
    setPhotoErrors({});

    const parsed = workshopPhotoInputSchema.safeParse({
      image_url: photoUrl,
      thumbnail_url: thumbnailUrl,
      alt_text: altText,
      caption,
      display_order: photos.length + 1,
    });

    if (!parsed.success) {
      const errs = parsed.error.flatten().fieldErrors;
      setPhotoErrors({
        image_url: errs.image_url?.[0] ?? "",
        alt_text: errs.alt_text?.[0] ?? "",
        caption: errs.caption?.[0] ?? "",
      });
      return;
    }

    setSavingPhoto(true);
    try {
      const res = await fetch("/api/admin/workshops", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "photo",
          ...parsed.data,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not add photo");
      setPhotos((prev) => [...prev, data.photo]);
      setPhotoUrl("");
      setThumbnailUrl("");
      setAltText("");
      setCaption("");
      setUploadProgress(0);
      setFeedback({ type: "success", text: "Workshop photo added." });
      showToast("Photo added to gallery!");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to add photo";
      setFeedback({ type: "error", text: msg });
      showToast(msg, "error");
    } finally {
      setSavingPhoto(false);
    }
  };

  const handleDeletePhoto = async (id: string) => {
    if (!window.confirm("Remove this photo from the workshop gallery?")) return;
    const res = await fetch(
      `/api/admin/workshops?kind=photo&id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setPhotos((prev) => prev.filter((p) => p.id !== id));
      setFeedback({ type: "success", text: "Photo removed." });
      showToast("Photo deleted.");
    }
  };

  const handleSaveQuote = async (e: FormEvent) => {
    e.preventDefault();
    if (savingQuote) return;
    setFeedback(null);
    setQuoteErrors({});

    const parsed = workshopQuoteInputSchema.safeParse({
      quote: quoteText,
      author_label: authorLabel,
      institution_label: institutionLabel,
      display_order: editingQuoteId
        ? quotes.find((q) => q.id === editingQuoteId)?.display_order ?? 0
        : quotes.length + 1,
    });

    if (!parsed.success) {
      const errs = parsed.error.flatten().fieldErrors;
      setQuoteErrors({
        quote: errs.quote?.[0] ?? "",
        author_label: errs.author_label?.[0] ?? "",
        institution_label: errs.institution_label?.[0] ?? "",
      });
      return;
    }

    setSavingQuote(true);
    try {
      const res = await fetch("/api/admin/workshops", {
        method: editingQuoteId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind: "quote",
          ...(editingQuoteId ? { id: editingQuoteId } : {}),
          ...parsed.data,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save quote");

      if (editingQuoteId) {
        setQuotes((prev) =>
          prev.map((q) => (q.id === editingQuoteId ? data.quote : q))
        );
        setFeedback({ type: "success", text: "Quote updated." });
        showToast("Quote updated!");
      } else {
        setQuotes((prev) => [...prev, data.quote]);
        setFeedback({ type: "success", text: "Quote added." });
        showToast("Quote added!");
      }

      setEditingQuoteId(null);
      setQuoteText("");
      setAuthorLabel("");
      setInstitutionLabel("");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to save quote";
      setFeedback({ type: "error", text: msg });
      showToast(msg, "error");
    } finally {
      setSavingQuote(false);
    }
  };

  const handleDeleteQuote = async (id: string) => {
    if (!window.confirm("Delete this feedback quote?")) return;
    const res = await fetch(
      `/api/admin/workshops?kind=quote&id=${encodeURIComponent(id)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setQuotes((prev) => prev.filter((q) => q.id !== id));
      setFeedback({ type: "success", text: "Quote deleted." });
      showToast("Quote deleted.");
    }
  };

  return (
    <div className="space-y-10">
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

      {/* 1. Workshop Gallery */}
      <div className="space-y-5">
        <div>
          <h2 className="font-heading text-xl font-bold text-[#2B1A12]">
            Workshop Photo Gallery ({photos.length})
          </h2>
          <p className="text-sm text-[#6B5848]">
            Upload JPG, PNG, or WebP photos (max 5 MB, auto-resized to 1600px
            width) with required alt text and captions.
          </p>
        </div>

        <form
          onSubmit={handleAddPhoto}
          noValidate
          className="grid grid-cols-1 gap-4 rounded-[10px] border border-[#DDD0BC] bg-[#F7F1E8] p-5 sm:grid-cols-12"
        >
          <div className="sm:col-span-3 space-y-2">
            <FormField
              label="Upload Photo"
              htmlFor="adm-ws-file"
              hint="JPG, PNG, WebP (≤ 5 MB)"
            >
              <label className="flex items-center justify-center gap-2 rounded-[4px] border border-dashed border-[#DDD0BC] bg-[#FFFBF5] px-3 py-2.5 text-sm font-medium text-[#2B1A12] hover:border-[#5C3A21] cursor-pointer">
                {uploading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4 text-[#5C3A21]" />
                )}
                <span>
                  {uploading ? `Uploading ${uploadProgress}%...` : "Upload Image"}
                </span>
                <input
                  id="adm-ws-file"
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={handlePhotoUpload}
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

          <div className="sm:col-span-3">
            <FormField
              label="Photo URL"
              htmlFor="adm-ws-url"
              required
              error={photoErrors.image_url}
            >
              <Input
                id="adm-ws-url"
                required
                value={photoUrl}
                hasError={!!photoErrors.image_url}
                onChange={(e) => setPhotoUrl(e.target.value)}
                placeholder="Auto-filled on upload"
              />
            </FormField>
          </div>

          <div className="sm:col-span-3">
            <FormField
              label="Accessible Alt Text"
              htmlFor="adm-ws-alt"
              required
              error={photoErrors.alt_text}
            >
              <Input
                id="adm-ws-alt"
                required
                maxLength={200}
                value={altText}
                hasError={!!photoErrors.alt_text}
                onChange={(e) => setAltText(e.target.value)}
                placeholder="Describe what is shown in the photo"
              />
            </FormField>
          </div>

          <div className="sm:col-span-3">
            <FormField
              label="Caption"
              htmlFor="adm-ws-caption"
              required
              error={photoErrors.caption}
            >
              <Input
                id="adm-ws-caption"
                required
                maxLength={250}
                value={caption}
                hasError={!!photoErrors.caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Caption describing the workshop session"
              />
            </FormField>
          </div>

          <div className="sm:col-span-12 flex justify-end">
            <Button
              type="submit"
              variant="primary"
              disabled={savingPhoto || uploading}
            >
              {savingPhoto ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              <span>Add Photo</span>
            </Button>
          </div>
        </form>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <AnimatePresence>
            {photos.map((photo) => (
              <m.div
                key={photo.id}
                layout={!shouldReduceMotion}
                exit={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.94 }
                }
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="overflow-hidden rounded-[10px] border border-[#DDD0BC] bg-[#FFFBF5] shadow-xs flex flex-col justify-between"
              >
                <div className="relative aspect-[4/3] w-full bg-[#2B1A12]">
                  <Image
                    src={photo.image_url}
                    alt={photo.alt_text || photo.caption}
                    fill
                    sizes="(max-width: 640px) 100vw, 25vw"
                    className="object-cover"
                  />
                </div>
                <div className="p-3 flex items-center justify-between gap-2">
                  <p className="text-xs font-medium text-[#2B1A12] line-clamp-2">
                    {photo.caption}
                  </p>
                  <button
                    type="button"
                    aria-label="Delete photo"
                    onClick={() => handleDeletePhoto(photo.id)}
                    className="shrink-0 rounded-[4px] border border-[#DDD0BC] p-1.5 text-[#6B5848] hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </m.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      {/* 2. Feedback Quotes */}
      <div className="space-y-5 border-t border-[#DDD0BC] pt-8">
        <div>
          <h2 className="font-heading text-xl font-bold text-[#2B1A12]">
            Participant &amp; Coordinator Feedback Quotes ({quotes.length})
          </h2>
          <p className="text-sm text-[#6B5848]">
            Add or update verified quotes (10–300 characters) displayed under
            the workshop gallery.
          </p>
        </div>

        <form
          onSubmit={handleSaveQuote}
          noValidate
          className="rounded-[10px] border border-[#DDD0BC] bg-[#F7F1E8] p-5 space-y-4"
        >
          <FormField
            label="Feedback Quote"
            htmlFor="adm-q-text"
            required
            error={quoteErrors.quote}
            hint="10 to 300 characters"
            counter={`${quoteText.trim().length} / 300`}
          >
            <Textarea
              id="adm-q-text"
              required
              rows={2}
              maxLength={300}
              value={quoteText}
              hasError={!!quoteErrors.quote}
              onChange={(e) => setQuoteText(e.target.value)}
              placeholder="Write verified participant or coordinator feedback"
            />
          </FormField>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField
              label="Author Name / Role"
              htmlFor="adm-q-author"
              required
              error={quoteErrors.author_label}
            >
              <Input
                id="adm-q-author"
                required
                value={authorLabel}
                hasError={!!quoteErrors.author_label}
                onChange={(e) => setAuthorLabel(e.target.value)}
                placeholder="Author name and role"
              />
            </FormField>

            <FormField
              label="Institution / Organization"
              htmlFor="adm-q-inst"
              required
              error={quoteErrors.institution_label}
            >
              <Input
                id="adm-q-inst"
                required
                value={institutionLabel}
                hasError={!!quoteErrors.institution_label}
                onChange={(e) => setInstitutionLabel(e.target.value)}
                placeholder="School, college, company, or community name"
              />
            </FormField>
          </div>

          <div className="flex justify-end gap-3">
            {editingQuoteId && (
              <Button
                type="button"
                variant="outline-dark"
                onClick={() => {
                  setEditingQuoteId(null);
                  setQuoteText("");
                  setAuthorLabel("");
                  setInstitutionLabel("");
                  setQuoteErrors({});
                }}
              >
                Cancel Edit
              </Button>
            )}
            <Button type="submit" variant="primary" disabled={savingQuote}>
              {savingQuote && <Loader2 className="h-4 w-4 animate-spin" />}
              <span>{editingQuoteId ? "Update Quote" : "Add Quote"}</span>
            </Button>
          </div>
        </form>

        <div className="space-y-3">
          <AnimatePresence>
            {quotes.map((q) => (
              <m.div
                key={q.id}
                layout={!shouldReduceMotion}
                exit={
                  shouldReduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, x: 24 }
                }
                transition={{ duration: 0.2, ease: "easeOut" }}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-[10px] border border-[#DDD0BC] bg-[#FFFBF5] p-4"
              >
                <div className="space-y-1">
                  <p className="text-sm text-[#2B1A12]">“{q.quote}”</p>
                  <p className="text-xs font-medium text-[#6B5848]">
                    {q.author_label} · {q.institution_label}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    aria-label="Edit quote"
                    onClick={() => {
                      setEditingQuoteId(q.id);
                      setQuoteText(q.quote);
                      setAuthorLabel(q.author_label);
                      setInstitutionLabel(q.institution_label);
                      setQuoteErrors({});
                    }}
                    className="rounded-[4px] border border-[#DDD0BC] p-2 text-[#6B5848] hover:bg-[#EDE3D3] hover:text-[#5C3A21] cursor-pointer"
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Delete quote"
                    onClick={() => handleDeleteQuote(q.id)}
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
    </div>
  );
}
