/**
 * Smoothly scrolls to the first invalid control matching React Hook Form errors.
 */
export function scrollToFirstFormError(errors: Record<string, unknown>) {
  if (typeof document === "undefined") return;
  const firstKey = Object.keys(errors)[0];
  if (!firstKey) return;

  window.requestAnimationFrame(() => {
    const target =
      document.querySelector<HTMLElement>(`[name="${CSS.escape(firstKey)}"]`) ||
      document.querySelector<HTMLElement>('[aria-invalid="true"]');

    if (!target) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    target.scrollIntoView({
      behavior: reduced ? "auto" : "smooth",
      block: "center",
    });
    target.focus({ preventScroll: true });
  });
}

/**
 * Produces a deterministic, shareable URL slug for a project (?project=<slug>).
 */
export function getProjectSlug(title: string, id: string): string {
  const base = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  const shortId = id.replace(/[^a-z0-9]/gi, "").slice(0, 6).toLowerCase();
  if (!base) return id;
  return shortId ? `${base}-${shortId}` : base;
}
