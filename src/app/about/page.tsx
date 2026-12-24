import type { Metadata } from "next";
import {
  BookOpen,
  Brain,
  Compass,
  Eye,
  Flag,
  Lightbulb,
  PenTool,
  Users,
  Wrench,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { PageHero } from "@/components/ui/PageHero";
import { BrandVisualBlock } from "@/components/ui/BrandVisualBlock";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Card } from "@/components/ui/Card";
import { FadeIn } from "@/components/ui/MotionPrimitives";

export const metadata: Metadata = {
  title: "About Us",
  description: `${siteConfig.name} builds custom engineering and AI solutions, ready-to-use projects, and practical workshops for colleges.`,
  openGraph: {
    title: `About Us | ${siteConfig.name}`,
    description: `${siteConfig.name} builds custom engineering and AI solutions, ready-to-use projects, and practical workshops for colleges.`,
    url: "/about",
  },
};

const coreValues = [
  {
    title: "Innovation",
    icon: Lightbulb,
    description:
      "Exploring practical combinations of AI, hardware, and human-centered interfaces to solve real engineering problems.",
  },
  {
    title: "Engineering Excellence",
    icon: Wrench,
    description:
      "Building reliable, tested, and clearly documented software, electronics, and mechanical systems.",
  },
  {
    title: "Intelligent Thinking",
    icon: Brain,
    description:
      "Applying analytical engineering principles alongside machine intelligence where it adds real clarity.",
  },
  {
    title: "Creativity",
    icon: PenTool,
    description:
      "Designing intuitive interactions and fresh engineering prototypes without unnecessary complexity.",
  },
  {
    title: "Collaboration",
    icon: Users,
    description:
      "Working closely with clients, educators, and student teams to turn ideas into working systems.",
  },
  {
    title: "Continuous Learning",
    icon: BookOpen,
    description:
      "Sharing practical knowledge through campus workshops, team mentorship, and ongoing research.",
  },
];

export default function AboutPage() {
  return (
    <div className="flex flex-col">
      <PageHero
        eyebrow="ABOUT US"
        title="Where Engineering meets"
        accentWord="Intelligence"
        subtitle="Custom engineering solutions, ready-to-use projects, and practical workshops for colleges."
      />

      {/* Company Story (Cream #F7F1E8 with clean brand line-icon block) */}
      <section className="bg-[#F7F1E8] py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          <FadeIn className="lg:col-span-6 flex flex-col gap-6">
            <SectionHeading
              eyebrow="OUR STORY"
              title="Applied"
              accentWord="Engineering & AI"
            />
            <div className="space-y-4">
              {siteConfig.companyCopy.aboutStory.map((paragraph, index) => (
                <p
                  key={index}
                  className="text-base leading-6 text-[#2B1A12]/85 text-pretty"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </FadeIn>

          <FadeIn delay={0.08} className="lg:col-span-6">
            <BrandVisualBlock
              icon={Compass}
              label="Applied Engineering & AI"
              offsetFrame
            />
          </FadeIn>
        </div>
      </section>

      {/* Mission & Vision (Sand #EDE3D3 with two equal Ivory cards) */}
      <section className="bg-[#EDE3D3] py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
          <FadeIn>
            <Card
              variant="light"
              hover={false}
              className="h-full p-8 lg:p-10 flex flex-col gap-5"
            >
              <Flag
                className="h-7 w-7 text-[#5C3A21]"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <h2 className="font-heading text-[28px] leading-[36px] font-semibold text-[#2B1A12]">
                Our <span className="text-[#A8692B]">Mission</span>
              </h2>
              <p className="text-base leading-6 text-[#2B1A12]/85 text-pretty">
                {siteConfig.companyCopy.mission}
              </p>
            </Card>
          </FadeIn>

          <FadeIn delay={0.06}>
            <Card
              variant="light"
              hover={false}
              className="h-full p-8 lg:p-10 flex flex-col gap-5"
            >
              <Eye
                className="h-7 w-7 text-[#5C3A21]"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <h2 className="font-heading text-[28px] leading-[36px] font-semibold text-[#2B1A12]">
                Our <span className="text-[#A8692B]">Vision</span>
              </h2>
              <p className="text-base leading-6 text-[#2B1A12]/85 text-pretty">
                {siteConfig.companyCopy.vision}
              </p>
            </Card>
          </FadeIn>
        </div>
      </section>

      {/* Core Values (Cream #F7F1E8 3x2 grid of Ivory cards) */}
      <section className="bg-[#F7F1E8] py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-6 flex flex-col gap-12">
          <FadeIn>
            <SectionHeading
              eyebrow="PRINCIPLES"
              title="Our Core"
              accentWord="Values"
              subtitle="Six principles guiding our engineering practice and workshops."
            />
          </FadeIn>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {coreValues.map((value, idx) => {
              const Icon = value.icon;
              return (
                <FadeIn key={value.title} delay={idx * 0.04}>
                  <Card
                    variant="light"
                    className="h-full p-7 flex flex-col gap-3.5"
                  >
                    <Icon
                      className="h-[26px] w-[26px] text-[#5C3A21]"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <h3 className="font-heading text-[22px] leading-[30px] font-semibold text-[#2B1A12]">
                      {value.title}
                    </h3>
                    <p className="text-sm leading-5 text-[#6B5848] text-pretty">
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
