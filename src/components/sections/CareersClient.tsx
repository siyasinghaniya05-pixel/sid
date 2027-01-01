"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Briefcase,
  Calendar,
  ChevronDown,
  MapPin,
} from "lucide-react";
import type { CareerOpening, CareerRoleType } from "@/types/database";
import { CAREER_ROLE_TYPE_VALUES } from "@/config/form-options";
import { MOTION_CONFIG } from "@/config/motion";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useMotionPreferences } from "@/lib/motion";
import { CareerApplicationForm } from "@/components/forms/CareerApplicationForm";
import { CareerApplicationModal } from "@/components/forms/CareerApplicationModal";

type FilterTab = "All" | CareerRoleType;

const FILTER_TABS: FilterTab[] = ["All", ...CAREER_ROLE_TYPE_VALUES];

export function CareersClient({ openings }: { openings: CareerOpening[] }) {
  const shouldReduceMotion = useReducedMotion();
  const { motionEnabled } = useMotionPreferences();
  const [activeType, setActiveType] = useState<FilterTab>("All");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [selectedOpening, setSelectedOpening] = useState<CareerOpening | null>(
    null
  );

  const filteredOpenings = useMemo(() => {
    if (activeType === "All") return openings;
    return openings.filter((o) => o.type === activeType);
  }, [openings, activeType]);

  return (
    <>
      <section className="section-first">
        <div className="mx-auto max-w-7xl px-6 space-y-6 lg:space-y-8">
          {openings.length === 0 ? (
            <div className="space-y-6">
              <div className="card-border p-5 sm:p-6 text-center">
                <p className="text-base font-semibold text-[#2B1A12]">
                  No openings right now. Send us your details and we will
                  contact you when a role opens.
                </p>
              </div>

              <div className="form-panel mx-auto max-w-3xl">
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
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#DDD0BC]">
                <div
                  role="tablist"
                  aria-label="Filter career openings by type"
                  className="flex items-center gap-6 overflow-x-auto"
                >
                  {FILTER_TABS.map((tab) => {
                    const isSelected = activeType === tab;
                    return (
                      <button
                        key={tab}
                        type="button"
                        role="tab"
                        aria-selected={isSelected}
                        onClick={() => {
                          setActiveType(tab);
                          setExpandedId(null);
                        }}
                        className={`relative inline-flex min-h-[44px] items-center pb-2 text-[15px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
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
                <div className="card-border p-8 text-center space-y-3">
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
                  layout={!shouldReduceMotion && motionEnabled}
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-start"
                >
                  <AnimatePresence mode="popLayout">
                    {filteredOpenings.map((opening, idx) => {
                      const isExpanded = expandedId === opening.id;
                      return (
                        <motion.div
                          key={opening.id}
                          layout={!shouldReduceMotion && motionEnabled}
                          initial={
                            motionEnabled
                              ? { opacity: 0, y: 12 }
                              : { opacity: 1 }
                          }
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.98 }}
                          transition={{
                            duration: 0.3,
                            delay:
                              shouldReduceMotion || !motionEnabled
                                ? 0
                                : Math.min(idx * 0.06, 0.24),
                            ease: MOTION_CONFIG.easing.easeOutTuple,
                          }}
                        >
                          <Card
                            variant="light"
                            hover={false}
                            className={`flex flex-col gap-4 transition-colors duration-200 ${
                              isExpanded ? "border-[#B9803F]" : ""
                            }`}
                          >
                            <button
                              type="button"
                              aria-expanded={isExpanded}
                              onClick={() =>
                                setExpandedId((prev) =>
                                  prev === opening.id ? null : opening.id
                                )
                              }
                              className="w-full text-left space-y-3 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5C3A21] rounded-[6px]"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex flex-wrap items-center gap-2">
                                  <Badge variant="amber">{opening.type}</Badge>
                                  <span className="inline-flex items-center gap-1 rounded-[4px] border border-[#DDD0BC] bg-[#F7F1E8] px-2.5 py-1 text-xs font-medium text-[#6B5848]">
                                    <MapPin
                                      className="h-3 w-3"
                                      aria-hidden="true"
                                    />
                                    <span>{opening.mode}</span>
                                  </span>
                                </div>
                                <ChevronDown
                                  className={`h-5 w-5 text-[#5C3A21] shrink-0 transition-transform duration-200 ${
                                    isExpanded ? "rotate-180" : ""
                                  }`}
                                  aria-hidden="true"
                                />
                              </div>

                              <h3 className="font-heading text-xl font-semibold text-[#2B1A12]">
                                {opening.title}
                              </h3>

                              <div className="flex items-center gap-2 text-xs font-medium text-[#6B5848]">
                                <Calendar
                                  className="h-3.5 w-3.5 text-[#5C3A21]"
                                  aria-hidden="true"
                                />
                                <span>
                                  Deadline: {opening.deadline || "Rolling"}
                                </span>
                              </div>
                            </button>

                            <AnimatePresence initial={false}>
                              {isExpanded && (
                                <motion.div
                                  initial={
                                    motionEnabled
                                      ? { opacity: 0, height: 0 }
                                      : { opacity: 1 }
                                  }
                                  animate={{ opacity: 1, height: "auto" }}
                                  exit={
                                    motionEnabled
                                      ? { opacity: 0, height: 0 }
                                      : { opacity: 0 }
                                  }
                                  transition={{
                                    duration: motionEnabled
                                      ? MOTION_CONFIG.durations.panelSec
                                      : 0,
                                    ease: MOTION_CONFIG.easing.easeOutTuple,
                                  }}
                                  className="overflow-hidden"
                                >
                                  <div className="space-y-4 pt-3 border-t border-[#DDD0BC]">
                                    <p className="text-base leading-6 text-[#6B5848] whitespace-pre-line">
                                      {opening.description}
                                    </p>

                                    <Button
                                      type="button"
                                      variant="primary"
                                      size="md"
                                      className="w-full"
                                      onClick={() =>
                                        setSelectedOpening(opening)
                                      }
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
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </Card>
                        </motion.div>
                      );
                    })}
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
