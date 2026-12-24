"use client";

import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { CopyButton } from "@/components/ui/CopyButton";
import { Reveal } from "@/components/ui/MotionPrimitives";

interface ContactStudioDetailsProps {
  brandName: string;
  email: string;
  phone: string;
  address: string;
  whatsappHref: string;
}

export function ContactStudioDetails({
  brandName,
  email,
  phone,
  address,
  whatsappHref,
}: ContactStudioDetailsProps) {
  return (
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
          <li>
            <Reveal x={-14} y={0} delay={0} duration={350}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <Mail
                    className="mt-0.5 h-[18px] w-[18px] shrink-0 text-[#5C3A21]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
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
                </div>
                <CopyButton
                  value={email}
                  label="Copy email"
                  copiedLabel="Copied"
                  className="shrink-0 min-h-[36px]"
                />
              </div>
            </Reveal>
          </li>
        )}

        {phone && (
          <li>
            <Reveal x={-14} y={0} delay={80} duration={350}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <Phone
                    className="mt-0.5 h-[18px] w-[18px] shrink-0 text-[#5C3A21]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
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
                </div>
                <CopyButton
                  value={phone}
                  label="Copy phone"
                  copiedLabel="Copied"
                  className="shrink-0 min-h-[36px]"
                />
              </div>
            </Reveal>
          </li>
        )}

        {address && (
          <li>
            <Reveal x={-14} y={0} delay={160} duration={350}>
              <div className="flex items-start gap-3">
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
              </div>
            </Reveal>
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
        <Reveal x={-14} y={0} delay={220} duration={350}>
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
        </Reveal>
      )}
    </Card>
  );
}
