"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Layers } from "lucide-react";
import type { Project, ProjectBranch } from "@/types/database";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { BrandVisualBlock } from "@/components/ui/BrandVisualBlock";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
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

export function ProjectsCatalogClient({ projects }: { projects: Project[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const shouldReduceMotion = useReducedMotion();

  const activeBranch = normalizeBranchParam(searchParams.get("branch"));
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [openingId, setOpeningId] = useState<string | null>(null);

  const filteredProjects = useMemo(() => {
    if (activeBranch === "All") return projects;
    return projects.filter((p) => p.branch === activeBranch);
  }, [projects, activeBranch]);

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
    <section className="bg-[#F7F1E8] py-14 lg:py-20 min-h-[60vh]">
      <div className="mx-auto max-w-7xl px-6 flex flex-col gap-10">
          {projects.length === 0 ? (
            <div className="rounded-[10px] border border-[#DDD0BC] bg-[#FFFBF5] px-6 py-14 text-center shadow-[0_2px_10px_rgba(43,26,18,0.06)]">
              <div className="mx-auto max-w-md space-y-4">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-[10px] border border-[#DDD0BC] bg-[#EDE3D3] text-[#5C3A21]">
                  <Layers className="h-6 w-6" aria-hidden="true" />
                </span>
                <h2 className="font-heading text-2xl font-bold text-[#2B1A12]">
                  New projects are coming soon
                </h2>
                <p className="text-sm leading-relaxed text-[#6B5848]">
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
              {/* Scrollable Filter Tabs with Framer Motion Shared Layout Underline */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DDD0BC]">
                <div
                  role="tablist"
                  aria-label="Filter projects by engineering branch"
                  className="flex items-center gap-7 overflow-x-auto"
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
                        className={`relative pb-3 text-[15px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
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

              {/* Projects Grid with Smooth Shared Layout & Fade Filtering */}
              {filteredProjects.length === 0 ? (
                <div className="rounded-[10px] border border-dashed border-[#DDD0BC] bg-[#FFFBF5] p-10 text-center">
                  <p className="font-heading text-lg font-semibold text-[#2B1A12]">
                    No projects found in this category yet.
                  </p>
                  <p className="mt-1 text-sm text-[#6B5848]">
                    Switch back to All or request a custom build for your
                    requirements.
                  </p>
                  <div className="mt-5 flex justify-center gap-3">
                    <Button
                      type="button"
                      variant="outline-dark"
                      onClick={() => handleFilterChange("All")}
                    >
                      View All Projects
                    </Button>
                    <Button href="/contact?topic=custom-project" variant="primary">
                      Request a Custom Project
                    </Button>
                  </div>
                </div>
              ) : (
                <motion.div
                  layout={!shouldReduceMotion}
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch"
                >
                  <AnimatePresence mode="popLayout">
                    {filteredProjects.map((project) => (
                      <motion.div
                        key={project.id}
                        layout={!shouldReduceMotion}
                        initial={
                          shouldReduceMotion
                            ? { opacity: 0 }
                            : { opacity: 0, scale: 0.98 }
                        }
                        animate={
                          shouldReduceMotion
                            ? { opacity: 1 }
                            : { opacity: 1, scale: 1 }
                        }
                        exit={
                          shouldReduceMotion
                            ? { opacity: 0 }
                            : { opacity: 0, scale: 0.98 }
                        }
                        transition={{ duration: 0.2, ease: "easeOut" }}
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
                                <Image
                                  src={project.media_url}
                                  alt={project.title}
                                  fill
                                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                                  className="object-cover"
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
                              <p className="line-clamp-2 text-sm leading-5 text-[#2B1A12]/85">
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
