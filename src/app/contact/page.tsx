import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  GraduationCap,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Wrench,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { getSiteSettings } from "@/lib/supabase/public";
import { PageBanner } from "@/components/ui/PageBanner";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { ContactForm } from "@/components/forms/ContactForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact Us",
  description: `Contact ${siteConfig.name} regarding custom projects, ready-to-use projects, campus workshops, or careers.`,
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: siteConfig.name,
    title: `Contact Us | ${siteConfig.name}`,
    description: `Contact ${siteConfig.name} via inquiry form, email, or WhatsApp.`,
    url: "/contact",
  },
};

export default async function ContactPage() {
  const settings = await getSiteSettings();
  const brandName = settings.company_name?.trim() || siteConfig.name;
  const email = settings.contact_email.trim();
  const phone = settings.contact_phone.trim();
  const address = settings.address.trim();
  const whatsappDigits = settings.whatsapp_number.replace(/\D/g, "");
  const whatsappHref = whatsappDigits
    ? `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
        `Hello ${brandName}, I visited your website and would like to inquire about your projects or workshops.`
      )}`
    : "";
  const hasStudioDetails = Boolean(email || phone || address || whatsappHref);

  return (
    <div className="flex flex-col">
      <PageBanner
        label="CONTACT"
        title="Contact"
        accentWord="Us"
        intro="Reach out for custom projects, ready-to-use builds, workshops, or open roles."
      />

      {/* 1. Form & Studio Details (Cream #F7F1E8) */}
      <section className="bg-[#F7F1E8] pt-4 pb-8 lg:pt-6 lg:pb-10">
        <div className="mx-auto max-w-7xl px-6">
          <div
            className={
              hasStudioDetails
                ? "grid grid-cols-1 gap-10 lg:grid-cols-12 items-start"
                : "mx-auto max-w-3xl"
            }
          >
            {/* Inquiry Form */}
            <div className={hasStudioDetails ? "lg:col-span-7" : ""}>
              <Suspense
                fallback={
                  <div className="rounded-[10px] border border-[#DDD0BC] bg-[#FFFBF5] p-8 text-[#6B5848]">
                    Loading inquiry form...
                  </div>
                }
              >
                <ContactForm />
              </Suspense>
            </div>

            {/* Right 5/12: Studio Details (only rendered when configured) */}
            {hasStudioDetails && (
              <div className="lg:col-span-5">
                <Card variant="light" hover={false} className="space-y-6">
                  <div className="space-y-1 pb-3 border-b border-[#DDD0BC]">
                    <span className="text-xs font-semibold uppercase tracking-[0.8px] text-[#824B18]">
                      STUDIO DETAILS
                    </span>
                    <h2 className="font-heading text-2xl font-bold text-[#2B1A12]">
                      Visit or write to us
                    </h2>
                  </div>

                  <ul className="space-y-4 text-sm">
                    {email && (
                      <li className="flex items-start gap-3">
                        <Mail
                          className="mt-0.5 h-[18px] w-[18px] shrink-0 text-[#5C3A21]"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-[0.8px] text-[#824B18]">
                            EMAIL
                          </p>
                          <a
                            href={`mailto:${email}`}
                            className="mt-0.5 block font-medium text-[#2B1A12] hover:text-[#5C3A21] break-all"
                          >
                            {email}
                          </a>
                        </div>
                      </li>
                    )}

                    {phone && (
                      <li className="flex items-start gap-3">
                        <Phone
                          className="mt-0.5 h-[18px] w-[18px] shrink-0 text-[#5C3A21]"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-[0.8px] text-[#824B18]">
                            WHATSAPP / PHONE
                          </p>
                          <a
                            href={`tel:${phone.replace(/[^+\d]/g, "")}`}
                            className="mt-0.5 block font-medium text-[#2B1A12] hover:text-[#5C3A21]"
                          >
                            {phone}
                          </a>
                        </div>
                      </li>
                    )}

                    {address && (
                      <li className="flex items-start gap-3">
                        <MapPin
                          className="mt-0.5 h-[18px] w-[18px] shrink-0 text-[#5C3A21]"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-[0.8px] text-[#824B18]">
                            STUDIO ADDRESS
                          </p>
                          <p className="mt-0.5 text-[#2B1A12]/85 leading-relaxed">
                            {address}
                          </p>
                        </div>
                      </li>
                    )}
                  </ul>

                  {address && (
                    <div
                      className="relative flex h-44 items-center justify-center rounded-[10px] border border-[#DDD0BC] bg-[#EDE3D3] px-4 text-center overflow-hidden"
                      style={{
                        backgroundImage:
                          "linear-gradient(to right, rgba(92,58,33,0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(92,58,33,0.08) 1px, transparent 1px)",
                        backgroundSize: "36px 36px",
                      }}
                    >
                      <div className="flex flex-col items-center gap-2">
                        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#5C3A21] text-[#FFFBF5] shadow-md">
                          <MapPin className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span className="rounded-[4px] border border-[#DDD0BC] bg-[#FFFBF5] px-3 py-1 text-xs font-semibold text-[#2B1A12] shadow-xs">
                          {brandName}
                        </span>
                      </div>
                    </div>
                  )}

                  {whatsappHref && (
                    <Button
                      href={whatsappHref}
                      target="_blank"
                      variant="primary"
                      size="lg"
                      className="w-full bg-[#3A6B4C]! hover:bg-[#2B1A12]!"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Chat on WhatsApp</span>
                    </Button>
                  )}
                </Card>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. Bottom Quick-Action Cards Strip (Sand #EDE3D3) */}
      <section className="bg-[#EDE3D3] py-8 lg:py-10 border-t border-[#DDD0BC]">
        <div className="mx-auto max-w-7xl px-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Wrench,
              title: "Build a Project",
              desc: "Custom hardware & AI builds",
              href: "/services#custom-projects",
            },
            {
              icon: GraduationCap,
              title: "Book a Workshop",
              desc: "Hands-on campus sessions",
              href: "/workshops#book-workshop",
            },
            {
              icon: Award,
              title: "Careers / Join Us",
              desc: "Explore open engineering roles",
              href: "/careers",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.title}
                href={item.href}
                className="group min-h-[44px] rounded-[10px] border border-[#DDD0BC] bg-[#FFFBF5] px-6 py-5 shadow-[0_2px_10px_rgba(43,26,18,0.04)] hover:border-[#A8692B] transition-all flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5">
                  <Icon
                    className="h-5 w-5 text-[#5C3A21] shrink-0"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="font-heading text-base font-semibold text-[#2B1A12]">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#6B5848]">{item.desc}</p>
                  </div>
                </div>
                <ArrowRight
                  className="h-4 w-4 text-[#5C3A21] group-hover:translate-x-0.5 transition-transform shrink-0"
                  aria-hidden="true"
                />
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
