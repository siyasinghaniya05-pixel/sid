/**
 * Centralized Site Content, Domains, Eternal Platform Copy & Navigation
 * ---------------------------------------------------------------------
 * Edit company copy, page headlines, "What We Do" descriptions, and domain
 * tool chips here.
 * Note: Do not publish details of Eternal Platform beyond its name, "Coming Soon"
 * tag, and the single status line below.
 */

export interface NavItem {
  label: string;
  href: string;
}

export interface WhatWeDoConfigItem {
  title: string;
  description: string;
  href: string;
  cta: string;
  comingSoon?: boolean;
}

export interface DomainConfigItem {
  id: string;
  name: string;
  summary: string;
  tools: string[];
}

export interface SiteContentConfig {
  /** Replace with your official company name */
  name: string;
  footerTagline: string;
  footerSummary: string;
  description: string;
  url: string;
  navLinks: NavItem[];
  contactCta: NavItem;
  workingHours: string;
  whatsappPrefill: string;
  homeHero: {
    eyebrow: string;
    headlineLead: string;
    headlineAccent: string;
    subheading: string;
    primaryCta: string;
    secondaryCta: string;
  };
  homeCta: {
    headline: string;
    primaryCta: string;
    secondaryCta: string;
  };
  workshopsCopy: {
    heroTitle: string;
    heroAccent: string;
    heroSubtitle: string;
    programSubtitle: string;
    bookingHeadingLead: string;
    bookingHeadingAccent: string;
    bookingSubtitle: string;
  };
  eternalPlatform: {
    name: string;
    tag: string;
    line: string;
    ctaLabel: string;
  };
  whatWeDo: WhatWeDoConfigItem[];
  domains: DomainConfigItem[];
  companyCopy: {
    aboutStory: string[];
    mission: string;
    vision: string;
  };
}

export const siteConfig: SiteContentConfig = {
  name: "Engineering & AI Studio",
  footerTagline: "Engineering. AI. Human Interaction.",
  footerSummary:
    "Custom engineering and AI solutions, ready-to-use projects, hands-on workshops for colleges, and careers.",
  description:
    "Custom engineering and AI solutions, ready-to-use projects, and hands-on workshops for colleges.",
  url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",

  navLinks: [
    { label: "Home", href: "/" },
    { label: "About Us", href: "/about" },
    { label: "Services", href: "/services" },
    { label: "Projects", href: "/projects" },
    { label: "Workshops", href: "/workshops" },
    { label: "Careers", href: "/careers" },
  ],
  contactCta: { label: "Contact Us", href: "/contact" },

  workingHours: "",
  whatsappPrefill:
    "Hello, I visited your website and would like to inquire about your projects or workshops.",

  homeHero: {
    eyebrow: "ENGINEERING & AI",
    headlineLead: "Applied Engineering.",
    headlineAccent: "Intelligent Systems.",
    subheading:
      "Custom engineering and AI solutions, ready-to-use projects, and hands-on workshops for colleges.",
    primaryCta: "Explore Projects",
    secondaryCta: "Book a Workshop",
  },

  homeCta: {
    headline:
      "Have a project in mind or want a workshop at your college? Get in touch.",
    primaryCta: "Get in Touch",
    secondaryCta: "Book a Workshop",
  },

  workshopsCopy: {
    heroTitle: "Workshops for your",
    heroAccent: "college",
    heroSubtitle:
      "Practical, hands-on workshops for schools and colleges, featuring live project demonstrations and career guidance.",
    programSubtitle:
      "We deliver practical sessions in schools and colleges with live demonstrations and technical mentorship.",
    bookingHeadingLead: "Schedule a",
    bookingHeadingAccent: "Workshop",
    bookingSubtitle:
      "Submit your college details and preferred dates to schedule a campus session.",
  },

  eternalPlatform: {
    name: "Eternal Platform",
    tag: "Coming Soon",
    line: "Our own product, currently in development.",
    ctaLabel: "Updates",
  },

  whatWeDo: [
    {
      title: "Custom Client Projects",
      description:
        "Share your problem and we design and build a working solution: software, hardware, or a prototype made for your requirement.",
      href: "/services#custom-projects",
      cta: "Build a Project",
    },
    {
      title: "Ready-to-Use Projects",
      description:
        "Browse ready-made projects across CS/AI, ENTC/Electronics, Mechanical/CAD, and Chemical, and inquire to buy the one that fits.",
      href: "/projects",
      cta: "Browse Projects",
    },
    {
      title: "Eternal Platform",
      comingSoon: true,
      description: "Our own product, currently in development. More soon.",
      href: "/services#eternal-platform",
      cta: "Get Updates",
    },
  ],

  domains: [
    {
      id: "ai-ml",
      name: "AI & ML",
      summary:
        "Computer vision, predictive modeling, and applied machine intelligence.",
      tools: [
        "Python",
        "TensorFlow",
        "PyTorch",
        "scikit-learn",
        "OpenCV",
        "Jupyter",
      ],
    },
    {
      id: "cad-3d",
      name: "CAD & 3D Design",
      summary:
        "Parametric enclosures, mechanical assemblies, and prototype modeling.",
      tools: [
        "SolidWorks",
        "CATIA",
        "AutoCAD",
        "Fusion 360",
        "Creo",
        "Inventor",
      ],
    },
    {
      id: "simulation",
      name: "Simulation and Analysis",
      summary:
        "Control modeling, structural validation, and numerical simulation.",
      tools: ["ANSYS", "MATLAB/Simulink", "COMSOL", "LabVIEW"],
    },
    {
      id: "embedded",
      name: "Embedded Systems",
      summary:
        "Firmware and edge controllers for ARM, STM32, ESP32, and Raspberry Pi.",
      tools: [
        "Keil",
        "Arduino",
        "Raspberry Pi",
        "STM32",
        "ESP32",
        "MPLAB",
      ],
    },
    {
      id: "electronics",
      name: "Electronics",
      summary:
        "Circuit design, multi-layer PCB layout, and FPGA/HDL verification.",
      tools: [
        "Proteus",
        "Multisim",
        "LTspice",
        "KiCad",
        "Altium",
        "Vivado",
        "Quartus",
      ],
    },
    {
      id: "software",
      name: "Software",
      summary:
        "Full-stack web platforms, mobile applications, and data backends.",
      tools: [
        "React",
        "Node.js",
        "Java",
        "Python",
        "Flutter",
        "Android",
        "SQL",
        "MongoDB",
        "Git",
      ],
    },
    {
      id: "chemical",
      name: "Chemical",
      summary:
        "Process modeling, flowsheet simulation, and unit-operation design.",
      tools: ["Aspen Plus", "ChemCAD", "HYSYS"],
    },
  ],

  companyCopy: {
    aboutStory: [
      "We are an engineering and AI startup that turns ideas into working solutions. Our team combines software, electronics, mechanical design, and intelligent systems to build custom projects for clients, ready-to-use projects for learners and professionals, and practical workshops for colleges. We believe good engineering begins with understanding the problem and ends with something that works.",
    ],
    mission:
      "To make practical engineering accessible by building reliable, innovative solutions for our clients and by equipping the next generation of engineers with real-world skills.",
    vision:
      "To be a trusted engineering and AI company, recognized for solutions that combine technical depth, intelligent design, and a human-centered approach.",
  },
};
