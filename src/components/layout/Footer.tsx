import Link from "next/link";
import { Lock, Mail, Phone, MapPin } from "lucide-react";
import { siteConfig } from "@/config/site";
import { Reveal } from "@/components/ui/MotionPrimitives";
import { BrandWordmark, LogoMark } from "./LogoMark";

function LinkedInIcon() {
  return (
    <svg
      className="w-4 h-4 text-[#D9A05B]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg
      className="w-4 h-4 text-[#D9A05B]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function YouTubeIcon() {
  return (
    <svg
      className="w-4 h-4 text-[#D9A05B]"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
      <path d="m10 15 5-3-5-3z" />
    </svg>
  );
}

export interface FooterSettings {
  email?: string;
  phone?: string;
  address?: string;
  linkedin?: string;
  instagram?: string;
  youtube?: string;
}

export function Footer({
  companyName = siteConfig.name,
  settings,
}: {
  companyName?: string;
  settings?: FooterSettings;
}) {
  const brandName = companyName.trim() || siteConfig.name;
  const email = settings?.email?.trim() || "";
  const phone = settings?.phone?.trim() || "";
  const address = settings?.address?.trim() || "";
  const linkedin = settings?.linkedin?.trim() || "";
  const instagram = settings?.instagram?.trim() || "";
  const youtube = settings?.youtube?.trim() || "";

  const hasContactInfo = Boolean(email || phone || address);
  const hasSocialLinks = Boolean(linkedin || instagram || youtube);

  return (
    <footer className="w-full bg-[#2B1A12] text-[#F7F1E8]">
      <div className="mx-auto max-w-7xl px-6 py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Column 1: Company */}
        <Reveal delay={0} y={12} className="flex flex-col gap-4">
          <Link href="/" className="flex min-h-[44px] items-center gap-2.5">
            <LogoMark darkSurface />
            <BrandWordmark name={brandName} darkSurface />
          </Link>
          <p className="text-sm font-medium text-[#D9A05B]">
            {siteConfig.footerTagline}
          </p>
          <p className="text-base text-[#F7F1E8]/80 leading-relaxed">
            {siteConfig.footerSummary}
          </p>
        </Reveal>

        {/* Column 2: Quick Links */}
        <Reveal delay={80} y={12} className="flex flex-col gap-0.5 items-start">
          <h3 className="text-base font-semibold text-[#F7F1E8] mb-2">
            Quick Links
          </h3>
          {[...siteConfig.navLinks, siteConfig.contactCta].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              prefetch={false}
              className="inline-flex min-h-[44px] items-center text-sm text-[#F7F1E8]/85 hover:text-[#D9A05B] transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </Reveal>

        {/* Column 3: Contact (only rendered when configured) */}
        {hasContactInfo && (
          <Reveal delay={160} y={12} className="flex flex-col gap-1">
            <h3 className="text-base font-semibold text-[#F7F1E8] mb-2">
              Contact
            </h3>
            {email && (
              <a
                href={`mailto:${email}`}
                className="flex min-h-[44px] items-center gap-2.5 text-[#F7F1E8]/85 hover:text-[#D9A05B] transition-colors"
              >
                <Mail
                  className="h-[18px] w-[18px] shrink-0 text-[#D9A05B]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span className="text-sm break-all">{email}</span>
              </a>
            )}
            {phone && (
              <a
                href={`tel:${phone.replace(/[^+\d]/g, "")}`}
                className="flex min-h-[44px] items-center gap-2.5 text-[#F7F1E8]/85 hover:text-[#D9A05B] transition-colors"
              >
                <Phone
                  className="h-[18px] w-[18px] shrink-0 text-[#D9A05B]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span className="text-sm">{phone}</span>
              </a>
            )}
            {address && (
              <div className="flex items-start gap-2.5 text-[#F7F1E8]/80">
                <MapPin
                  className="h-[18px] w-[18px] shrink-0 mt-0.5 text-[#D9A05B]"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span className="text-sm leading-relaxed">{address}</span>
              </div>
            )}
          </Reveal>
        )}

        {/* Column 4: Social (only rendered when configured) */}
        {hasSocialLinks && (
          <Reveal delay={240} y={12} className="flex flex-col gap-0.5 items-start">
            <h3 className="text-base font-semibold text-[#F7F1E8] mb-2">
              Social
            </h3>
            {linkedin && (
              <a
                href={linkedin}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="inline-flex min-h-[44px] items-center gap-2.5 text-sm text-[#F7F1E8]/85 hover:text-[#D9A05B] hover:-translate-y-[3px] motion-reduce:hover:translate-y-0 transition-all duration-200"
              >
                <LinkedInIcon />
                <span>LinkedIn</span>
              </a>
            )}
            {instagram && (
              <a
                href={instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="inline-flex min-h-[44px] items-center gap-2.5 text-sm text-[#F7F1E8]/85 hover:text-[#D9A05B] hover:-translate-y-[3px] motion-reduce:hover:translate-y-0 transition-all duration-200"
              >
                <InstagramIcon />
                <span>Instagram</span>
              </a>
            )}
            {youtube && (
              <a
                href={youtube}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="inline-flex min-h-[44px] items-center gap-2.5 text-sm text-[#F7F1E8]/85 hover:text-[#D9A05B] hover:-translate-y-[3px] motion-reduce:hover:translate-y-0 transition-all duration-200"
              >
                <YouTubeIcon />
                <span>YouTube</span>
              </a>
            )}
          </Reveal>
        )}
      </div>

      <div className="border-t border-[#F7F1E8]/15">
        <div className="mx-auto max-w-7xl px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-[#F7F1E8]/75">
          <span>© {new Date().getFullYear()} {brandName}. All rights reserved.</span>
          <Link
            href="/admin/login"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-[#F7F1E8]/75 hover:text-[#D9A05B] transition-colors"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Admin Login</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}
