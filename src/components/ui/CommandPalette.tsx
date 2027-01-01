"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Briefcase, FileText, FolderKanban, Search, X } from "lucide-react";
import { siteConfig } from "@/config/site";
import { useMotionPreferences } from "@/lib/motion";

interface SearchProjectItem {
  id: string;
  slug: string;
  title: string;
  branch: string;
}

interface SearchCareerItem {
  id: string;
  title: string;
  type: string;
  mode: string;
}

interface PaletteItem {
  id: string;
  category: "Pages" | "Projects" | "Careers";
  title: string;
  subtitle: string;
  href: string;
}

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
}

export function CommandPalette({ open, onClose }: CommandPaletteProps) {
  const router = useRouter();
  const { motionEnabled } = useMotionPreferences();
  const inputRef = useRef<HTMLInputElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [projects, setProjects] = useState<SearchProjectItem[]>([]);
  const [careers, setCareers] = useState<SearchCareerItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const t = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 20);

    if (!loaded) {
      fetch("/api/search")
        .then((r) => (r.ok ? r.json() : { projects: [], careers: [] }))
        .then((data) => {
          setProjects(Array.isArray(data.projects) ? data.projects : []);
          setCareers(Array.isArray(data.careers) ? data.careers : []);
          setLoaded(true);
        })
        .catch(() => setLoaded(true));
    }

    return () => {
      window.clearTimeout(t);
      previousFocusRef.current?.focus?.();
    };
  }, [open, loaded]);

  const items = useMemo<PaletteItem[]>(() => {
    const pages: PaletteItem[] = [
      ...siteConfig.navLinks,
      siteConfig.contactCta,
    ].map((link) => ({
      id: `page-${link.href}`,
      category: "Pages",
      title: link.label,
      subtitle: link.href,
      href: link.href,
    }));

    const projectItems: PaletteItem[] = projects.map((p) => ({
      id: `proj-${p.id}`,
      category: "Projects",
      title: p.title,
      subtitle: p.branch,
      href: `/projects?project=${encodeURIComponent(p.slug)}`,
    }));

    const careerItems: PaletteItem[] = careers.map((c) => ({
      id: `car-${c.id}`,
      category: "Careers",
      title: c.title,
      subtitle: `${c.type} · ${c.mode}`,
      href: "/careers",
    }));

    const all = [...pages, ...projectItems, ...careerItems];
    const needle = query.trim().toLowerCase();
    if (!needle) return all;

    return all.filter(
      (item) =>
        item.title.toLowerCase().includes(needle) ||
        item.subtitle.toLowerCase().includes(needle) ||
        item.category.toLowerCase().includes(needle)
    );
  }, [projects, careers, query]);

  const safeIdx = Math.min(selectedIndex, Math.max(0, items.length - 1));

  const navigateTo = (href: string) => {
    onClose();
    setQuery("");
    router.push(href);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) =>
        items.length === 0 ? 0 : (prev + 1) % items.length
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) =>
        items.length === 0 ? 0 : (prev - 1 + items.length) % items.length
      );
    } else if (e.key === "Enter" && items[safeIdx]) {
      e.preventDefault();
      navigateTo(items[safeIdx].href);
    }
  };

  if (!open) return null;

  return (
    <div
      className="hidden lg:flex fixed inset-0 z-50 items-start justify-center bg-[#2B1A12]/50 pt-[12vh] px-4 backdrop-blur-xs"
      onClick={onClose}
      onKeyDown={handleKeyDown}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Quick site search"
        onClick={(e) => e.stopPropagation()}
        className={`w-full max-w-xl overflow-hidden rounded-[12px] border border-[#DDD0BC] bg-[#FFFBF5] shadow-2xl ${
          motionEnabled ? "cmd-in" : ""
        }`}
      >
        <div className="flex items-center gap-3 border-b border-[#DDD0BC] px-4 py-3">
          <Search className="h-4 w-4 text-[#824B18] shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            aria-label="Search pages, projects, and career openings"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Search pages, projects, or career openings..."
            className="w-full bg-transparent text-sm text-[#2B1A12] placeholder:text-[#6B5848]/60 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="inline-flex h-8 w-8 items-center justify-center rounded-[4px] border border-[#DDD0BC] text-[#5C3A21] hover:bg-[#EDE3D3] cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2">
          {items.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#6B5848]">
              No matching pages, projects, or roles found.
            </p>
          ) : (
            <ul role="listbox" aria-label="Search results" className="space-y-1">
              {items.map((item, idx) => {
                const isSelected = idx === safeIdx;
                const Icon =
                  item.category === "Projects"
                    ? FolderKanban
                    : item.category === "Careers"
                      ? Briefcase
                      : FileText;

                return (
                  <li key={item.id} role="option" aria-selected={isSelected}>
                    <button
                      type="button"
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={() => navigateTo(item.href)}
                      className={`w-full flex items-center justify-between gap-3 rounded-[8px] px-3 py-2.5 text-left transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-[#EDE3D3] text-[#2B1A12]"
                          : "text-[#2B1A12] hover:bg-[#F7F1E8]"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Icon
                          className="h-4 w-4 text-[#5C3A21] shrink-0"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <span className="block text-sm font-semibold truncate">
                            {item.title}
                          </span>
                          <span className="block text-xs text-[#6B5848] truncate">
                            {item.category} · {item.subtitle}
                          </span>
                        </div>
                      </div>
                      <ArrowRight
                        className={`h-4 w-4 shrink-0 ${
                          isSelected ? "text-[#A8692B]" : "text-[#6B5848]/50"
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="border-t border-[#DDD0BC] bg-[#F7F1E8] px-4 py-2 flex items-center justify-between text-[11px] text-[#6B5848]">
          <span>Use Up/Down arrows and Enter to open</span>
          <span>Esc to close</span>
        </div>
      </div>
    </div>
  );
}
