import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Award,
  GraduationCap,
  Wrench,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { getSiteSettings } from "@/lib/supabase/public";
import { PageBanner } from "@/components/ui/PageBanner";
import { ContactForm } from "@/components/forms/ContactForm";
import { ContactStudioDetails } from "@/components/sections/ContactStudioDetails";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact Us",
  description: `Contact ${siteConfig.name} regarding custom projects, ready-to-use projects, workshops for institutions and organizations, or careers.`,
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
                <ContactStudioDetails
                  brandName={brandName}
                  email={email}
                  phone={phone}
                  address={address}
                  whatsappHref={whatsappHref}
                />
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
              desc: "Hands-on practical sessions",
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
