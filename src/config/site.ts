/**
 * Centralized Site Content & Navigation Configuration
 * --------------------------------------------------
 * Replace the company name and About/Mission/Vision text below with your
 * official copy. Contact details and social links come solely from Admin ->
 * Site Settings in Supabase and default to empty until configured.
 */

export interface NavItem {
  label: string;
  href: string;
}

export interface SiteContentConfig {
  /** Replace with your official company name */
  name: string;
  shortTagline: string;
  description: string;
  url: string;
  navLinks: NavItem[];
  contactCta: NavItem;
  workingHours: string;
  whatsappPrefill: string;
  companyCopy: {
    aboutStory: string[];
    mission: string;
    vision: string;
  };
}

export const siteConfig: SiteContentConfig = {
  name: "Engineering & AI Studio",
  shortTagline: "Engineering · AI · Human Interaction",
  description:
    "Engineering and AI startup delivering custom client projects, ready-to-use engineering solutions, free technical workshops, 6-month practical internships, and a voice-and-gesture AI engineering platform.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",

  navLinks: [
    { label: "Home", href: "/" },
    { label: "About Us", href: "/about" },
    { label: "Services", href: "/services" },
    { label: "Projects", href: "/projects" },
    { label: "Workshops", href: "/workshops" },
    { label: "Internships", href: "/internships" },
  ],
  contactCta: { label: "Contact Us", href: "/contact" },

  workingHours: "",
  whatsappPrefill:
    "Hello, I visited your website and would like to inquire about your engineering projects or workshops.",

  companyCopy: {
    aboutStory: [
      "We are an engineering and AI startup combining applied engineering, artificial intelligence, and human-centered interaction.",
      "Our work spans custom software, hardware, and prototype development for clients, ready-to-use engineering projects, free practical workshops for schools and colleges, and a 6-month hands-on internship program for engineering students.",
      "Alongside client builds and campus outreach, we are developing an AI Engineering Platform designed around voice and hand-gesture interaction for engineering design and simulation.",
    ],
    mission:
      "To deliver practical engineering solutions, support technical education through free campus workshops and hands-on internships, and build intuitive AI-assisted tools for engineering design.",
    vision:
      "To make engineering design, prototyping, and simulation more accessible by uniting software, hardware, and natural human interaction.",
  },
};
