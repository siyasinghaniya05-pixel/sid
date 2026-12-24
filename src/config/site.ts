/**
 * Centralized Site Content, Domains, Eternal Platform Copy & Navigation
 * ---------------------------------------------------------------------
 * Edit company copy, "What We Do" descriptions, and domain tool chips here.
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
  shortTagline: string;
  description: string;
  url: string;
  navLinks: NavItem[];
  contactCta: NavItem;
  workingHours: string;
  whatsappPrefill: string;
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
  shortTagline: "Applied Engineering · Software · Hardware",
  description:
    "Engineering and AI startup delivering custom client projects, ready-to-use engineering projects, free campus workshops, and technical careers.",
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
    "Hello, I visited your website and would like to inquire about your engineering projects or workshops.",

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
        "Computer vision, predictive models, and applied machine intelligence.",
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
        "Control systems modeling, FEA/CFD validation, and numerical analysis.",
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
        "Full-stack web platforms, mobile apps, and scalable data backends.",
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
      "We are an engineering and AI startup combining applied engineering with modern software and hardware development.",
      "Our work spans custom software, hardware, and prototype development for clients, ready-to-use engineering projects, free practical workshops for schools and colleges, and team careers across engineering disciplines.",
      "Alongside client builds and campus outreach, we are also building Eternal Platform — our own product, currently in development.",
    ],
    mission:
      "To deliver practical engineering solutions, support technical education through free campus workshops and hands-on roles, and build reliable engineering products.",
    vision:
      "To bridge software, electronics, and mechanical engineering into accessible, working systems for learners, teams, and organizations.",
  },
};
