"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import dynamic from "next/dynamic";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Layers,
  LayoutGrid,
  List,
  Loader2,
  Search,
  X,
} from "lucide-react";
import type { Project, ProjectBranch } from "@/types/database";
import { MOTION_CONFIG } from "@/config/motion";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { BrandVisualBlock } from "@/components/ui/BrandVisualBlock";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Drawer } from "@/components/ui/Drawer";
import { getProjectSlug } from "@/lib/form-utils";
import { useMotionPreferences } from "@/lib/motion";

const ProjectInquiryModal = dynamic(
  () =>
    import("@/components/forms/ProjectInquiryModal").then(
      (m) => m.ProjectInquiryModal
    ),
  { ssr: false }
);

type FilterOption = "All" | ProjectBranch;
type ViewMode = "grid" | "list";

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

/**
 * Wraps each project card with [rich] 3deg pointer tilt on desktop fine pointers.
 */
function RichTiltWrapper({
  children,
  enabled,
}: {
  children: React.ReactNode;
  enabled: boolean;
}) {
  const boxRef = useRef<HTMLDivElement>(null);

  const handleMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!enabled || !boxRef.current) return;
    const rect = boxRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    const rx = (-ny * 6).toFixed(2);
    const ry = (nx * 6).toFixed(2);
    boxRef.current.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
  };

  const handleLeave = () => {
    if (!boxRef.current) return;
    boxRef.current.style.transform = "";
  };

  return (
    <div
      ref={boxRef}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className="h-full transition-transform duration-200 ease-out"
    >
      {children}
    </div>
  );
}

export function ProjectsCatalogClient({ projects }: { projects: Project[] }) {
  const { motionEnabled, isRich, isFinePointer, isPhone } =
    useMotionPreferences();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const shouldReduceMotion = useReducedMotion();

  const activeBranch = normalizeBranchParam(searchParams.get("branch"));
  const initialQuery = searchParams.get("q") ?? "";
  const urlProjectSlug = searchParams.get("project") ?? "";

  const [searchInput, setSearchInput] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery.trim());
  const isSearchPending =
    searchInput !== debouncedQuery && searchInput.trim() !== debouncedQuery;
  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [isFilteringShimmer, setIsFilteringShimmer] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [openingId, setOpeningId] = useState<string | null>(null);

  const quickViewProject = useMemo(() => {
    if (!urlProjectSlug) return null;
    return (
      projects.find(
        (p) =>
          getProjectSlug(p.title, p.id) === urlProjectSlug ||
          p.id === urlProjectSlug
      ) ?? null
    );
  }, [projects, urlProjectSlug]);

  const triggerShimmer = () => {
    if (!motionEnabled) return;
    setIsFilteringShimmer(true);
    window.setTimeout(() => setIsFilteringShimmer(false), 160);
  };

  // Sync debounced search query + reflect ?q= cleanly in URL
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const trimmed = searchInput.trim();
      setDebouncedQuery(trimmed);

      const currentUrlQuery = (searchParams.get("q") ?? "").trim();
      if (trimmed !== currentUrlQuery) {
        triggerShimmer();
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  const updateProjectUrl = (slug: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (slug) {
      params.set("project", slug);
    } else {
      params.delete("project");
    }
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const handleOpenQuickView = (project: Project) => {
    updateProjectUrl(getProjectSlug(project.title, project.id));
  };

  const handleCloseQuickView = () => {
    updateProjectUrl(null);
  };

  const handleFilterChange = (branch: FilterOption) => {
    triggerShimmer();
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
    triggerShimmer();
    setSearchInput("");
    setDebouncedQuery("");
    const params = new URLSearchParams(searchParams.toString());
    params.delete("q");
    const qs = params.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const handleInquireClick = (project: Project) => {
    if (openingId) return;
    if (shouldReduceMotion || !motionEnabled) {
      setSelectedProject(project);
      return;
    }
    setOpeningId(project.id);
    window.setTimeout(() => {
      setOpeningId(null);
      setSelectedProject(project);
    }, 280);
  };

  const tiltEnabled = isRich && isFinePointer && !isPhone;

  return (
    <section className="section-first">
      <div className="mx-auto max-w-7xl px-6 flex flex-col gap-6 lg:gap-8">
        {projects.length === 0 ? (
          <div className="card-border px-6 py-8 sm:py-10 text-center">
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
            {/* Search Bar + Grid/List Toggle */}
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
              <div className="relative flex-1">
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

              <div
                role="group"
                aria-label="View layout"
                className="inline-flex shrink-0 self-end sm:self-auto rounded-[6px] border border-[#DDD0BC] bg-[#FFFBF5] p-1 gap-1"
              >
                <button
                  type="button"
                  aria-pressed={viewMode === "grid"}
                  aria-label="Grid view"
                  onClick={() => setViewMode("grid")}
                  className={`inline-flex min-h-[36px] min-w-[40px] items-center justify-center rounded-[4px] px-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                    viewMode === "grid"
                      ? "bg-[#5C3A21] text-[#FFFBF5]"
                      : "text-[#6B5848] hover:bg-[#EDE3D3]"
                  }`}
                >
                  <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-pressed={viewMode === "list"}
                  aria-label="List view"
                  onClick={() => setViewMode("list")}
                  className={`inline-flex min-h-[36px] min-w-[40px] items-center justify-center rounded-[4px] px-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                    viewMode === "list"
                      ? "bg-[#5C3A21] text-[#FFFBF5]"
                      : "text-[#6B5848] hover:bg-[#EDE3D3]"
                  }`}
                >
                  <List className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Filter Tabs */}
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

            {/* Brief Skeleton Shimmer when switching filter/search */}
            {isFilteringShimmer ? (
              <div
                aria-busy="true"
                aria-label="Updating project results"
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
              >
                {[0, 1, 2].map((s) => (
                  <div
                    key={s}
                    className="card-border p-6 space-y-4 animate-pulse"
                  >
                    <div className="aspect-[4/3] w-full rounded-[8px] bg-[#EDE3D3]" />
                    <div className="h-4 w-24 rounded bg-[#EDE3D3]" />
                    <div className="h-6 w-3/4 rounded bg-[#EDE3D3]" />
                    <div className="h-10 w-full rounded bg-[#EDE3D3]" />
                  </div>
                ))}
              </div>
            ) : filteredProjects.length === 0 ? (
              <div className="card-border p-10 text-center space-y-4">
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
                layout={!shouldReduceMotion && motionEnabled}
                className={
                  viewMode === "grid"
                    ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch"
                    : "flex flex-col gap-5"
                }
              >
                <AnimatePresence mode="popLayout">
                  {filteredProjects.map((project, idx) => (
                    <motion.div
                      key={project.id}
                      layout={!shouldReduceMotion && motionEnabled}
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
                        duration: MOTION_CONFIG.durations.panelSec,
                        delay: !motionEnabled ? 0 : Math.min(idx * 0.06, 0.24),
                        ease: MOTION_CONFIG.easing.easeOutTuple,
                      }}
                      className="h-full"
                    >
                      <RichTiltWrapper enabled={tiltEnabled}>
                        <Card
                          variant="light"
                          className={`flex h-full overflow-hidden p-0! ${
                            viewMode === "list"
                              ? "flex-col md:flex-row items-stretch"
                              : "flex-col justify-between"
                          }`}
                        >
                          {/* Clickable media & text preview opens Quick View Drawer */}
                          <button
                            type="button"
                            onClick={() => handleOpenQuickView(project)}
                            className={`text-left flex-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#5C3A21] ${
                              viewMode === "list"
                                ? "flex flex-col sm:flex-row items-stretch"
                                : "flex flex-col"
                            }`}
                          >
                            <div
                              className={`relative overflow-hidden bg-[#2B1A12] shrink-0 ${
                                viewMode === "list"
                                  ? "aspect-[4/3] w-full sm:w-64 border-b sm:border-b-0 sm:border-r border-[#DDD0BC]"
                                  : "aspect-[4/3] w-full border-b border-[#DDD0BC]"
                              }`}
                            >
                              {!project.media_url ? (
                                <BrandVisualBlock
                                  icon={Layers}
                                  label={project.branch}
                                  className="h-full aspect-auto rounded-none border-0"
                                />
                              ) : project.media_type === "video" ? (
                                <video
                                  src={project.media_url}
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

                            <div className="p-6 flex flex-col gap-2.5 flex-1">
                              <div>
                                <Badge
                                  variant={branchBadgeVariant[project.branch]}
                                >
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
                          </button>

                          <div
                            className={
                              viewMode === "list"
                                ? "px-6 pb-6 md:py-6 flex items-center shrink-0"
                                : "px-6 pb-6 pt-1"
                            }
                          >
                            <Button
                              type="button"
                              variant="primary"
                              size="md"
                              loading={openingId === project.id}
                              className={viewMode === "list" ? "w-full md:w-auto" : "w-full"}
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
                      </RichTiltWrapper>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </>
        )}
      </div>

      {/* Quick View Drawer (Desktop) / Bottom Sheet (Phone) */}
      <Drawer
        open={Boolean(quickViewProject)}
        onClose={handleCloseQuickView}
        title={quickViewProject?.title ?? "Project Details"}
      >
        {quickViewProject && (
          <div className="space-y-5">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[10px] border border-[#DDD0BC] bg-[#2B1A12]">
              {!quickViewProject.media_url ? (
                <BrandVisualBlock
                  icon={Layers}
                  label={quickViewProject.branch}
                  className="h-full aspect-auto rounded-none border-0"
                />
              ) : quickViewProject.media_type === "video" ? (
                <video
                  src={quickViewProject.media_url}
                  controls
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="h-full w-full object-cover"
                />
              ) : (
                <Image
                  src={quickViewProject.media_url}
                  alt={quickViewProject.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 560px"
                  className="object-cover"
                />
              )}
            </div>

            <div className="space-y-3">
              <Badge variant={branchBadgeVariant[quickViewProject.branch]}>
                {quickViewProject.branch}
              </Badge>
              <h3 className="font-heading text-2xl font-bold text-[#2B1A12]">
                {quickViewProject.title}
              </h3>
              <p className="text-base leading-6 text-[#2B1A12]/85 whitespace-pre-line">
                {quickViewProject.description}
              </p>
              {quickViewProject.keywords &&
                quickViewProject.keywords.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {quickViewProject.keywords.map((kw) => (
                      <span key={kw} className="domain-chip">
                        {kw}
                      </span>
                    ))}
                  </div>
                )}
            </div>

            <div className="pt-2 border-t border-[#DDD0BC] flex justify-end">
              <Button
                type="button"
                variant="primary"
                size="lg"
                onClick={() => {
                  const target = quickViewProject;
                  handleCloseQuickView();
                  setSelectedProject(target);
                }}
                className="w-full sm:w-auto"
              >
                <span>Inquire / Buy</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </div>
        )}
      </Drawer>

      <ProjectInquiryModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </section>
  );
}
