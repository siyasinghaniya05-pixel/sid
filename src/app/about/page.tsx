import type { Metadata } from "next";
import {
  BookOpen,
  Brain,
  Eye,
  Flag,
  Lightbulb,
  PenTool,
  Users,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { PageBanner } from "@/components/ui/PageBanner";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Card } from "@/components/ui/Card";
import { FadeIn } from "@/components/ui/MotionPrimitives";

export const revalidate = 120;

export const metadata: Metadata = {
  title: "About Us",
  description: siteConfig.companyCopy.metaDescription,
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: siteConfig.name,
    title: `About Us | ${siteConfig.name}`,
    description: siteConfig.companyCopy.metaDescription,
    url: "/about",
  },
};

const VALUE_ICONS: Record<string, LucideIcon> = {
  innovation: Lightbulb,
  excellence: Wrench,
  "intelligent-thinking": Brain,
  creativity: PenTool,
  collaboration: Users,
  "continuous-learning": BookOpen,
};

export default function AboutPage() {
  const {
    bannerLabel,
    bannerTitle,
    bannerAccent,
    bannerIntro,
    storyHeadingLead,
    storyHeadingAccent,
    aboutStory,
    storyClosingLead,
    storyClosingAccent,
    mission,
    vision,
    coreValues,
  } = siteConfig.companyCopy;

  const leftStoryParagraphs = aboutStory.slice(0, 3);
  const rightStoryParagraphs = aboutStory.slice(3);

  return (
    <div className="flex flex-col">
      <PageBanner
        label={bannerLabel}
        title={bannerTitle}
        accentWord={bannerAccent}
        intro={bannerIntro}
      />

      {/* Company Story (Cream #F7F1E8 — two balanced columns on desktop, single column on phone) */}
      <section className="section-first">
        <div className="mx-auto max-w-7xl px-6 flex flex-col gap-6">
          <FadeIn>
            <SectionHeading
              title={storyHeadingLead}
              accentWord={storyHeadingAccent}
            />
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
            <FadeIn className="space-y-4">
              {leftStoryParagraphs.map((paragraph, index) => (
                <p
                  key={index}
                  className="text-base leading-6 text-[#2B1A12]/85 text-pretty"
                >
                  {paragraph}
                </p>
              ))}
            </FadeIn>

            <FadeIn delay={0.05} className="space-y-4">
              {rightStoryParagraphs.map((paragraph, index) => (
                <p
                  key={index}
                  className="text-base leading-6 text-[#2B1A12]/85 text-pretty"
                >
                  {paragraph}
                </p>
              ))}
            </FadeIn>
          </div>

          <FadeIn delay={0.08}>
            <p className="font-display text-[22px] leading-[1.3] md:text-[28px] md:leading-[1.3] font-semibold tracking-[-0.3px] text-[#2B1A12] pt-2 border-t border-[#DDD0BC] max-w-4xl text-balance">
              {storyClosingLead}{" "}
              <span className="text-[#A8692B]">{storyClosingAccent}</span>.
            </p>
          </FadeIn>
        </div>
      </section>

      {/* Mission & Vision (Sand #EDE3D3 — two equal side-by-side Ivory cards with 3px caramel top edge) */}
      <section className="section-alt">
        <div className="mx-auto max-w-7xl px-6 grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6 items-stretch">
          <FadeIn className="h-full">
            <div className="mission-vision-card h-full flex flex-col gap-4">
              <Flag
                className="h-6 w-6 text-[#5C3A21]"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <div className="flex flex-col gap-2.5">
                <h2 className="font-heading text-[26px] leading-[34px] font-semibold text-[#2B1A12]">
                  Our <span className="text-[#A8692B]">Mission</span>
                </h2>
                <span className="heading-rule-thin" aria-hidden="true" />
              </div>
              <div className="space-y-3">
                {mission.map((paragraph, index) => (
                  <p
                    key={index}
                    className="text-base leading-6 text-[#2B1A12]/85 text-pretty"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          </FadeIn>

          <FadeIn delay={0.06} className="h-full">
            <div className="mission-vision-card h-full flex flex-col gap-4">
              <Eye
                className="h-6 w-6 text-[#5C3A21]"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <div className="flex flex-col gap-2.5">
                <h2 className="font-heading text-[26px] leading-[34px] font-semibold text-[#2B1A12]">
                  Our <span className="text-[#A8692B]">Vision</span>
                </h2>
                <span className="heading-rule-thin" aria-hidden="true" />
              </div>
              <div className="space-y-3">
                {vision.map((paragraph, index) => (
                  <p
                    key={index}
                    className="text-base leading-6 text-[#2B1A12]/85 text-pretty"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Core Values (Cream #F7F1E8 — 3x2 desktop, 2-col tablet, 1-col phone) */}
      <section className="section">
        <div className="mx-auto max-w-7xl px-6 flex flex-col gap-6">
          <FadeIn>
            <SectionHeading title="Core" accentWord="Values" />
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 lg:gap-6 items-stretch">
            {coreValues.map((value, idx) => {
              const Icon = VALUE_ICONS[value.id] ?? Lightbulb;
              return (
                <FadeIn key={value.id} delay={idx * 0.04} className="h-full">
                  <Card
                    variant="light"
                    className="h-full p-6 flex flex-col gap-3"
                  >
                    <Icon
                      className="h-6 w-6 text-[#5C3A21]"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <h3 className="font-heading text-[20px] leading-[28px] font-semibold text-[#2B1A12]">
                      {value.title}
                    </h3>
                    <p className="text-base leading-6 text-[#6B5848] text-pretty">
                      {value.description}
                    </p>
                  </Card>
                </FadeIn>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
