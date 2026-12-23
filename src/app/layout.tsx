import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import { siteConfig } from "@/config/site";
import { getSiteSettings } from "@/lib/supabase/public";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { WhatsAppFab } from "@/components/layout/WhatsAppFab";
import { BackToTop } from "@/components/layout/BackToTop";
import { ClientProviders } from "@/components/ui/ClientProviders";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: `${siteConfig.name} | Engineering, AI & Human Interaction`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: `${siteConfig.name} | Engineering, AI & Human Interaction`,
    description: siteConfig.description,
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} | Engineering, AI & Human Interaction`,
    description: siteConfig.description,
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();

  return (
    <html
      lang="en"
      className={`${inter.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F7F1E8] text-[#2B1A12] selection:bg-[#5C3A21] selection:text-[#F7F1E8]">
        <ClientProviders>
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-[4px] focus:bg-[#5C3A21] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#F7F1E8]"
          >
            Skip to main content
          </a>
          <Header />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <Footer
            settings={{
              email: settings.contact_email,
              phone: settings.contact_phone,
              address: settings.address,
              linkedin: settings.linkedin_url,
              instagram: settings.instagram_url,
              youtube: settings.youtube_url,
            }}
          />
          <BackToTop />
          <WhatsAppFab whatsappNumber={settings.whatsapp_number} />
        </ClientProviders>
      </body>
    </html>
  );
}
