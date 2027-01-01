import { Suspense } from "react";
import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { siteConfig } from "@/config/site";
import { getSiteSettings } from "@/lib/supabase/public";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppFab } from "@/components/layout/WhatsAppFab";
import { ClientProviders } from "@/components/ui/ClientProviders";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  preload: true,
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
  preload: true,
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const brandName = settings.company_name?.trim() || siteConfig.name;
  const homeTitle = `${brandName} | ${siteConfig.footerTagline}`;

  return {
    metadataBase: new URL(siteConfig.url),
    title: {
      default: homeTitle,
      template: `%s | ${brandName}`,
    },
    description: siteConfig.description,
    openGraph: {
      type: "website",
      locale: "en_US",
      url: siteConfig.url,
      siteName: brandName,
      title: homeTitle,
      description: siteConfig.description,
    },
    twitter: {
      card: "summary_large_image",
      title: homeTitle,
      description: siteConfig.description,
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();
  const brandName = settings.company_name?.trim() || siteConfig.name;

  const organizationLdJson = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: brandName,
    url: siteConfig.url,
    description: siteConfig.description,
    ...(settings.contact_email?.trim()
      ? { email: settings.contact_email.trim() }
      : {}),
  };

  const rawSupabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  let supabaseOrigin = "";
  if (rawSupabaseUrl) {
    try {
      supabaseOrigin = new URL(rawSupabaseUrl).origin;
    } catch {
      supabaseOrigin = "";
    }
  }

  return (
    <html
      lang="en"
      className={`${inter.variable} ${playfair.variable} h-full antialiased`}
    >
      {supabaseOrigin && (
        <head>
          <link
            rel="preconnect"
            href={supabaseOrigin}
            crossOrigin="anonymous"
          />
          <link rel="dns-prefetch" href={supabaseOrigin} />
        </head>
      )}
      <body className="min-h-full flex flex-col bg-[#F7F1E8] text-[#2B1A12] selection:bg-[#5C3A21] selection:text-[#F7F1E8]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationLdJson),
          }}
        />
        <ClientProviders>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[4px] focus:bg-[#5C3A21] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#F7F1E8]"
          >
            Skip to main content
          </a>
          <Header companyName={brandName} />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <Suspense fallback={null}>
            <Footer
              companyName={brandName}
              settings={{
                email: settings.contact_email,
                phone: settings.contact_phone,
                address: settings.address,
                linkedin: settings.linkedin_url,
                instagram: settings.instagram_url,
                youtube: settings.youtube_url,
              }}
            />
          </Suspense>
          <WhatsAppFab
            whatsappNumber={settings.whatsapp_number}
            companyName={brandName}
          />
        </ClientProviders>
      </body>
    </html>
  );
}
