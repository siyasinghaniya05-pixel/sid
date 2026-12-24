"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Layers, Loader2, Search, X } from "lucide-react";
import type { Project, ProjectBranch } from "@/types/database";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { BrandVisualBlock } from "@/components/ui/BrandVisualBlock";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useMotionPreferences } from "@/lib/motion";
import { ProjectInquiryModal } from "@/components/forms/ProjectInquiryModal";

type FilterOption = "All" | ProjectBranch;

const FILTER_TABS: FilterOption[] = [
  "All",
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

function normalizeBranchParam(raw: string | null): FilterOption {
  if (!raw) return "All";
  const match = FILTER_TABS.find(
    (tab) => tab.toLowerCase() === raw.trim().toLowerCase()
  );
  return match ?? "All";
}

function ProjectCardImage({ src, alt }: { src: string; alt: string }) {
  const [loaded, setLoaded] = useState(false);
  const { motionEnabled } = useMotionPreferences();

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
      onLoad={() => setLoaded(true)}
      className={`object-cover transition-[opacity,transform] duration-500 ease-out ${
        !motionEnabled || loaded
          ? "opacity-100 scale-100"
          : "opacity-0 scale-[1.04]"
      }`}
    />
  );
}

export function ProjectsCatalogClient({ projects }: { projects: Project[] }) {
  const { motionEnabled } = useMotionPreferences();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const shouldReduceMotion = useReducedMotion();

  const activeBranch = normalizeBranchParam(searchParams.get("branch"));
  const initialQuery = searchParams.get("q") ?? "";

  const [searchInput, setSearchInput] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery.trim());
  const isSearchPending = searchInput !== debouncedQuery && searchInput.trim() !== debouncedQuery;
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [openingId, setOpeningId] = useState<string | null>(null);

  // Sync debounced search query + reflect ?q= cleanly in URL
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const trimmed = searchInput.trim();
      setDebouncedQuery(trimmed);

      const currentUrlQuery = (searchParams.get("q") ?? "").trim();
      if (trimmed !== currentUrlQuery) {
        const params = new URLSearchParams(searchParams.toString());
        if (trimmed) {
          params.set("q", trimmed);
        } else {
          params.delete("q");
        }
        const qs = params.toString();
        router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
      }
    }, 250);

    return () => window.clearTimeout(timer);
  }, [searchInput, pathname, router, searchParams]);

  const filteredProjects = useMemo(() => {
    const needle = debouncedQuery.toLowerCase();
    return projects.filter((p) => {
      if (activeBranch !== "All" && p.branch !== activeBranch) {
        return false;
      }
      if (!needle) return true;

      const haystack = [
        p.title,
        p.description,
        p.branch,
        ...(p.keywords ?? []),
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(needle);
    });
  }, [projects, activeBranch, debouncedQuery]);

  const handleFilterChange = (branch: FilterOption) => {
    const params = new URLSearchParams(searchParams.toString());
    if (branch === "All") {
      params.delete("branch");
    } else {
      params.set("branch", branch);
    }
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
  };

  const handleClearSearch = () => {
    setSearchInput("");
    setDebouncedQuery("");
    const params = new URLSearchParams(searchParams.toString());
    params.delete("q");
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const handleInquireClick = (project: Project) => {
    if (openingId) return;
    if (shouldReduceMotion) {
      setSelectedProject(project);
      return;
    }
    setOpeningId(project.id);
    window.setTimeout(() => {
      setOpeningId(null);
      setSelectedProject(project);
    }, 280);
  };

  return (
    <section className="bg-[#F7F1E8] pt-4 pb-8 lg:pt-6 lg:pb-10">
      <div className="mx-auto max-w-7xl px-6 flex flex-col gap-6 lg:gap-8">
        {projects.length === 0 ? (
          <div className="rounded-[10px] border border-[#DDD0BC] bg-[#FFFBF5] px-6 py-8 sm:py-10 text-center shadow-[0_2px_10px_rgba(43,26,18,0.06)]">
            <div className="mx-auto max-w-md space-y-4">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-[10px] border border-[#DDD0BC] bg-[#EDE3D3] text-[#5C3A21]">
                <Layers className="h-6 w-6" aria-hidden="true" />
              </span>
              <h2 className="font-heading text-2xl font-bold text-[#2B1A12]">
                New projects are coming soon
              </h2>
              <p className="text-base leading-6 text-[#6B5848]">
                Have a specific engineering or AI system in mind? Tell us what
                you need and we will scope a custom build.
              </p>
              <div className="pt-2">
                <Button
                  href="/contact?topic=custom-project"
                  variant="primary"
                  size="md"
                >
                  <span>Request a Custom Project</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <>
            {/* Full-width Search Bar (>=44px height) */}
            <div className="relative w-full">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#6B5848]"
                aria-hidden="true"
              />
              <input
                type="search"
                aria-label="Search projects or keywords"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search projects or keywords"
                className="w-full min-h-[44px] rounded-[6px] border border-[#DDD0BC] bg-[#FFFBF5] pl-10 pr-16 py-2.5 text-base text-[#2B1A12] placeholder:text-[#6B5848]/60 transition-all duration-200 focus:border-[#5C3A21] focus:outline-none focus:ring-3 focus:ring-[#D9A05B]/35"
              />
              {isSearchPending && motionEnabled && (
                <Loader2
                  className="pointer-events-none absolute right-10 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-[#8B521C]"
                  aria-hidden="true"
                />
              )}
              {searchInput && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="Clear search"
                  className="absolute right-0 top-1/2 -translate-y-1/2 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[4px] text-[#6B5848] hover:bg-[#EDE3D3] hover:text-[#2B1A12] cursor-pointer"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Scrollable Filter Tabs with Framer Motion Shared Layout Underline */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#DDD0BC]">
              <div
                role="tablist"
                aria-label="Filter projects by engineering branch"
                className="flex items-center gap-6 overflow-x-auto"
              >
                {FILTER_TABS.map((tab) => {
                  const isSelected = activeBranch === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => handleFilterChange(tab)}
                      className={`relative inline-flex min-h-[44px] items-center pb-2 text-[15px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                        isSelected
                          ? "text-[#2B1A12]"
                          : "text-[#6B5848] hover:text-[#2B1A12]"
                      }`}
                    >
                      <span>{tab}</span>
                      {isSelected && (
                        <motion.span
                          layoutId="projects-tab-underline"
                          transition={{
                            duration: shouldReduceMotion ? 0 : 0.22,
                            ease: "easeOut",
                          }}
                          className="absolute left-0 right-0 bottom-0 h-[3px] bg-[#A8692B]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <p className="pb-3 text-sm text-[#6B5848] shrink-0">
                Showing{" "}
                <span className="font-semibold text-[#2B1A12]">
                  {filteredProjects.length}
                </span>{" "}
                {filteredProjects.length === 1 ? "project" : "projects"}
              </p>
            </div>

            {/* Projects Grid or No Match State */}
            {filteredProjects.length === 0 ? (
              <div className="rounded-[10px] border border-dashed border-[#DDD0BC] bg-[#FFFBF5] p-10 text-center space-y-4">
                <p className="font-heading text-lg font-semibold text-[#2B1A12]">
                  No projects match your search
                </p>
                <p className="text-sm text-[#6B5848]">
                  Try clearing your search or switch to another branch filter, or
                  ask us to build a custom project.
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-1">
                  {debouncedQuery && (
                    <Button
                      type="button"
                      variant="outline-dark"
                      onClick={handleClearSearch}
                    >
                      Clear search
                    </Button>
                  )}
                  <Button href="/services#custom-projects" variant="primary">
                    Build a Project
                  </Button>
                </div>
              </div>
            ) : (
              <motion.div
                layout={!shouldReduceMotion}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch"
              >
                <AnimatePresence mode="popLayout">
                  {filteredProjects.map((project, idx) => (
                    <motion.div
                      key={project.id}
                      layout={!shouldReduceMotion}
                      initial={
                        shouldReduceMotion || !motionEnabled
                          ? { opacity: 1 }
                          : { opacity: 0, y: 12 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      exit={
                        shouldReduceMotion
                          ? { opacity: 0 }
                          : { opacity: 0, scale: 0.98 }
                      }
                      transition={{
                        duration: 0.35,
                        delay: !motionEnabled ? 0 : idx * 0.08,
                        ease: "easeOut",
                      }}
                      className="h-full"
                    >
                      <Card
                        variant="light"
                        className="flex h-full flex-col justify-between overflow-hidden p-0!"
                      >
                        <div>
                          <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-[#DDD0BC] bg-[#2B1A12]">
                            {!project.media_url ? (
                              <BrandVisualBlock
                                icon={Layers}
                                label={project.branch}
                                className="h-full aspect-auto rounded-none border-0"
                              />
                            ) : project.media_type === "video" ? (
                              <video
                                src={project.media_url}
                                controls
                                muted
                                playsInline
                                preload="metadata"
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <ProjectCardImage
                                src={project.media_url}
                                alt={project.title}
                              />
                            )}
                          </div>

                          <div className="p-6 flex flex-col gap-3">
                            <div>
                              <Badge variant={branchBadgeVariant[project.branch]}>
                                {project.branch}
                              </Badge>
                            </div>
                            <h2 className="font-heading text-[22px] leading-[30px] font-semibold text-[#2B1A12]">
                              {project.title}
                            </h2>
                            <p className="line-clamp-2 text-base leading-6 text-[#2B1A12]/85">
                              {project.description}
                            </p>
                          </div>
                        </div>

                        <div className="px-6 pb-6 pt-2">
                          <Button
                            type="button"
                            variant="primary"
                            size="md"
                            loading={openingId === project.id}
                            className="w-full"
                            onClick={() => handleInquireClick(project)}
                          >
                            <span>Inquire / Buy</span>
                            <ArrowRight
                              className="h-[18px] w-[18px]"
                              aria-hidden="true"
                            />
                          </Button>
                        </div>
                      </Card>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </>
        )}
      </div>

      <ProjectInquiryModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}
