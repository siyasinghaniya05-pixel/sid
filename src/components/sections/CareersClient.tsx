"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowRight, Briefcase, Calendar, MapPin } from "lucide-react";
import type { CareerOpening, CareerRoleType } from "@/types/database";
import { CAREER_ROLE_TYPE_VALUES } from "@/config/form-options";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CareerApplicationForm } from "@/components/forms/CareerApplicationForm";
import { CareerApplicationModal } from "@/components/forms/CareerApplicationModal";

type FilterTab = "All" | CareerRoleType;

const FILTER_TABS: FilterTab[] = ["All", ...CAREER_ROLE_TYPE_VALUES];

export function CareersClient({ openings }: { openings: CareerOpening[] }) {
  const shouldReduceMotion = useReducedMotion();
  const [activeType, setActiveType] = useState<FilterTab>("All");
  const [selectedOpening, setSelectedOpening] = useState<CareerOpening | null>(
    null
  );

  const filteredOpenings = useMemo(() => {
    if (activeType === "All") return openings;
    return openings.filter((o) => o.type === activeType);
  }, [openings, activeType]);

  return (
    <>
      <section className="bg-[#F7F1E8] py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-6 space-y-10">
          <SectionHeading
            eyebrow="OPENINGS PORTAL"
            title="Join"
            accentWord="Us"
            subtitle="Explore current roles across software, electronics, CAD, and applied AI."
          />

          {openings.length === 0 ? (
            <div className="space-y-8">
              <div className="rounded-[10px] border border-[#DDD0BC] bg-[#FFFBF5] p-7 text-center shadow-[0_2px_10px_rgba(43,26,18,0.04)]">
                <p className="text-base font-semibold text-[#2B1A12]">
                  No openings right now. Send us your details and we will
                  contact you when a role opens.
                </p>
              </div>

              <div className="mx-auto max-w-3xl rounded-[10px] border border-[#DDD0BC] bg-[#FFFBF5] p-6 sm:p-8 shadow-[0_2px_10px_rgba(43,26,18,0.04)]">
                <div className="mb-5 pb-3 border-b border-[#DDD0BC]">
                  <span className="text-xs font-semibold uppercase tracking-[0.8px] text-[#824B18]">
                    GENERAL APPLICATION
                  </span>
                  <h2 className="font-heading text-2xl font-bold text-[#2B1A12] mt-1">
                    Send your details
                  </h2>
                </div>
                <CareerApplicationForm selectedOpening="General Application" />
              </div>
            </div>
          ) : (
            <>
              {/* Role Type Filter Tabs */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DDD0BC]">
                <div
                  role="tablist"
                  aria-label="Filter career openings by type"
                  className="flex items-center gap-7 overflow-x-auto"
                >
                  {FILTER_TABS.map((tab) => {
                    const isSelected = activeType === tab;
                    return (
                      <button
                        key={tab}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => setActiveType(tab)}
                        className={`relative pb-3 text-[15px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                          isSelected
                            ? "text-[#2B1A12]"
                            : "text-[#6B5848] hover:text-[#2B1A12]"
                        }`}
                      >
                        <span>{tab}</span>
                        {isSelected && (
                          <motion.span
                            layoutId="careers-tab-underline"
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
                    {filteredOpenings.length}
                  </span>{" "}
                  {filteredOpenings.length === 1 ? "opening" : "openings"}
                </p>
              </div>

              {filteredOpenings.length === 0 ? (
                <div className="rounded-[10px] border border-dashed border-[#DDD0BC] bg-[#FFFBF5] p-8 text-center space-y-3">
                  <p className="text-base font-semibold text-[#2B1A12]">
                    No {activeType} roles open right now.
                  </p>
                  <Button
                    type="button"
                    variant="outline-dark"
                    onClick={() => setActiveType("All")}
                  >
                    View All Openings
                  </Button>
                </div>
              ) : (
                <motion.div
                  layout={!shouldReduceMotion}
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch"
                >
                  <AnimatePresence mode="popLayout">
                    {filteredOpenings.map((opening) => (
                      <motion.div
                        key={opening.id}
                        layout={!shouldReduceMotion}
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        className="h-full"
                      >
                        <Card
                          variant="light"
                          className="flex h-full flex-col justify-between gap-5"
                        >
                          <div className="space-y-3">
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge variant="amber">{opening.type}</Badge>
                              <span className="inline-flex items-center gap-1 rounded-[4px] border border-[#DDD0BC] bg-[#F7F1E8] px-2.5 py-1 text-xs font-medium text-[#6B5848]">
                                <MapPin className="h-3 w-3" aria-hidden="true" />
                                <span>{opening.mode}</span>
                              </span>
                            </div>

                            <h3 className="font-heading text-xl font-semibold text-[#2B1A12]">
                              {opening.title}
                            </h3>

                            <p className="text-sm leading-5 text-[#6B5848] line-clamp-3">
                              {opening.description}
                            </p>
                          </div>

                          <div className="space-y-4 pt-3 border-t border-[#DDD0BC]">
                            <div className="flex items-center gap-2 text-xs font-medium text-[#6B5848]">
                              <Calendar
                                className="h-3.5 w-3.5 text-[#5C3A21]"
                                aria-hidden="true"
                              />
                              <span>
                                Deadline: {opening.deadline || "Rolling"}
                              </span>
                            </div>

                            <Button
                              type="button"
                              variant="primary"
                              size="md"
                              className="w-full"
                              onClick={() => setSelectedOpening(opening)}
                            >
                              <Briefcase
                                className="h-4 w-4"
                                aria-hidden="true"
                              />
                              <span>Apply</span>
                              <ArrowRight
                                className="h-4 w-4"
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
      </section>

      <CareerApplicationModal
        opening={selectedOpening}
        onClose={() => setSelectedOpening(null)}
      />
    </>
  );
}
