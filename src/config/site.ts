/**
 * Centralized Site Content, Domains, EterNova Platform Copy & Navigation
 * ---------------------------------------------------------------------
 * Edit company copy, page headlines, "What We Do" descriptions, and domain
 * tool chips here.
 * Note: Do not publish details of EterNova Platform beyond its name, "Coming Soon"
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
  /** Master animation toggle & performance fallback */
  animations: {
    enabled: boolean;
  };
  /** Default company name (overridable from Admin Site Settings) */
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
    rotatingPrefix: string;
    rotatingWords: string[];
    subheading: string;
    primaryCta: string;
    secondaryCta: string;
    buildCardHeader: string;
    buildDomains: {
      id: string;
      domainId: string;
      name: string;
      shortLine: string;
      href: string;
    }[];
    quickPaths: {
      label: string;
      href: string;
    }[];
  };
  homeCta: {
    headline: string;
    primaryCta: string;
    primaryHref: string;
  };
  workshopsCopy: {
    heroTitle: string;
    heroAccent: string;
    heroSubtitle: string;
    metaDescription: string;
    programEyebrow: string;
    programHeadingLead: string;
    programHeadingAccent: string;
    programSubtitle: string;
    programItems: {
      title: string;
      desc: string;
    }[];
    pastSessionsHeadingLead: string;
    pastSessionsHeadingAccent: string;
    processSteps: {
      num: string;
      title: string;
      desc: string;
    }[];
    bookingEyebrow: string;
    bookingHeadingLead: string;
    bookingHeadingAccent: string;
    bookingSubtitle: string;
    bookingSuccessTitle: string;
    bookingSuccessMessage: string;
  };
  platform: {
    name: string;
    tag: string;
    line: string;
    ctaLabel: string;
  };
  whatWeDo: WhatWeDoConfigItem[];
  domains: DomainConfigItem[];
  companyCopy: {
    bannerLabel: string;
    bannerTitle: string;
    bannerAccent: string;
    bannerIntro: string;
    metaDescription: string;
    storyHeadingLead: string;
    storyHeadingAccent: string;
    aboutStory: string[];
    storyClosingLead: string;
    storyClosingAccent: string;
    mission: string[];
    vision: string[];
    coreValues: {
      id: string;
      title: string;
      description: string;
    }[];
  };
}

export const siteConfig: SiteContentConfig = {
  animations: {
    enabled: true,
  },
  name: "EterNova",
  footerTagline: "Technology & Engineering Innovation",
  footerSummary:
    "Custom engineering and AI solutions, ready-to-use projects, hands-on workshops for institutions and organizations, and careers.",
  description:
    "Custom engineering and AI solutions, ready-to-use projects, and hands-on workshops for institutions and organizations.",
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
    "Hello EterNova, I visited your website and would like to inquire about your projects or workshops.",

  homeHero: {
    eyebrow: "ENGINEERING & AI",
    headlineLead: "Applied Engineering.",
    headlineAccent: "Intelligent Systems.",
    rotatingPrefix: "We build",
    rotatingWords: [
      "software",
      "electronics",
      "embedded systems",
      "CAD models",
      "intelligent systems",
    ],
    subheading:
      "Custom engineering and AI solutions, ready-to-use projects, and hands-on workshops for institutions and organizations.",
    primaryCta: "Explore Projects",
    secondaryCta: "Book a Workshop",
    buildCardHeader: "WHAT WE BUILD",
    buildDomains: [
      {
        id: "ai-ml",
        domainId: "ai-ml",
        name: "AI & ML",
        shortLine: "Models, vision, and intelligent software",
        href: "/projects?branch=CS%2FAI",
      },
      {
        id: "cad-3d",
        domainId: "cad-3d",
        name: "CAD & 3D Design",
        shortLine: "Enclosures, mechanisms, and assemblies",
        href: "/projects?branch=Mechanical%2FCAD",
      },
      {
        id: "matlab",
        domainId: "simulation",
        name: "MATLAB/Simulink",
        shortLine: "Control models and system analysis",
        href: "/#our-domains",
      },
      {
        id: "embedded",
        domainId: "embedded",
        name: "Embedded Systems",
        shortLine: "Firmware, sensors, and edge controllers",
        href: "/projects?branch=ENTC%2FElectronics",
      },
      {
        id: "electronics",
        domainId: "electronics",
        name: "Electronics",
        shortLine: "PCB layouts, circuits, and FPGA logic",
        href: "/projects?branch=ENTC%2FElectronics",
      },
      {
        id: "software",
        domainId: "software",
        name: "Software",
        shortLine: "Web apps, APIs, and mobile platforms",
        href: "/projects?branch=CS%2FAI",
      },
    ],
    quickPaths: [
      { label: "Need a project built?", href: "/services" },
      { label: "Want a workshop for your institution?", href: "/workshops" },
      { label: "Looking to join us?", href: "/careers" },
    ],
  },

  homeCta: {
    headline:
      "Have a project in mind or want a workshop for your institution or organization?",
    primaryCta: "Contact Us",
    primaryHref: "/contact",
  },

  workshopsCopy: {
    heroTitle: "Hands-on workshops for",
    heroAccent: "everyone",
    heroSubtitle:
      "Practical, hands-on workshops for schools, colleges, companies, and communities, featuring live project demonstrations and career guidance.",
    metaDescription:
      "Hands-on workshops with live project demonstrations and career guidance for schools, colleges, companies, and communities.",
    programEyebrow: "WORKSHOP PROGRAM",
    programHeadingLead: "Practical",
    programHeadingAccent: "hands-on sessions",
    programSubtitle:
      "We deliver practical sessions for institutions and organizations with live demonstrations and technical mentorship.",
    programItems: [
      {
        title: "Live Project Demonstrations",
        desc: "Participants observe working embedded controllers, vision models, and mechanical assemblies in live sessions.",
      },
      {
        title: "Hands-On Practice",
        desc: "Participants wire sensors, test firmware, and run guided exercises during the session.",
      },
      {
        title: "Career Guidance",
        desc: "Practical roadmaps covering project architecture, R&D workflows, and engineering careers.",
      },
    ],
    pastSessionsHeadingLead: "Past",
    pastSessionsHeadingAccent: "Sessions",
    processSteps: [
      {
        num: "01",
        title: "Request",
        desc: "Submit your institution or organization details, preferred dates, and number of participants below.",
      },
      {
        num: "02",
        title: "Confirm",
        desc: "Our coordinators align on the topic track, venue setup, and session schedule.",
      },
      {
        num: "03",
        title: "Deliver",
        desc: "Our engineering team conducts the workshop for your institution or organization with live working systems.",
      },
    ],
    bookingEyebrow: "WORKSHOP REQUEST",
    bookingHeadingLead: "Request a",
    bookingHeadingAccent: "Workshop",
    bookingSubtitle:
      "Submit your institution or organization details and preferred dates to request a workshop.",
    bookingSuccessTitle: "Workshop Request Received",
    bookingSuccessMessage:
      "Thank you. We will contact you shortly to confirm your workshop.",
  },

  platform: {
    name: "EterNova Platform",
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
      title: "EterNova Platform",
      comingSoon: true,
      description: "Our own product, currently in development. More soon.",
      href: "/services#eternova-platform",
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
    bannerLabel: "ABOUT US",
    bannerTitle: "About",
    bannerAccent: "Us",
    bannerIntro: "Technology & Engineering Innovation",
    metaDescription:
      "A technology and engineering innovation company working at the intersection of Artificial Intelligence, Engineering and Software.",
    storyHeadingLead: "Our",
    storyHeadingAccent: "Story",
    aboutStory: [
      "We are a technology and engineering innovation company focused on developing intelligent solutions at the intersection of Artificial Intelligence, Engineering and Software Technology.",
      "Our work spans AI and Machine Learning, CAD and 3D Design, MATLAB and Simulink, Embedded Systems, Electronics and Software Development. We combine engineering expertise with emerging technologies to solve practical challenges and create meaningful innovations.",
      "At the heart of our journey is the development of our own AI-integrated engineering platform, designed to transform traditional engineering workflows.",
      "Alongside our product research and development, we undertake independent and customer-driven technology projects. From intelligent software applications and machine learning models to embedded systems, electronic solutions and engineering designs, we turn concepts and problem statements into practical, working solutions.",
      "We believe innovation is not limited to ideas. It is about researching, designing, building, testing and bringing technology into the real world.",
    ],
    storyClosingLead:
      "We are building more than solutions. We are creating technology for",
    storyClosingAccent: "what comes next",
    mission: [
      "Our mission is to bridge the gap between engineering, artificial intelligence and human interaction by developing intelligent technologies that make complex engineering processes simpler, faster and more accessible.",
      "We aim to build innovative AI-powered tools, intelligent software and practical engineering solutions that empower individuals, businesses and industries to transform ideas into reality.",
      "Through continuous research, creativity and technological excellence, we strive to make innovation more accessible and engineering more efficient.",
    ],
    vision: [
      "To become a globally recognized technology and engineering innovation company, shaping the future of how humans interact with technology.",
      "We envision a world where artificial intelligence and intelligent automation redefine engineering, design and problem-solving.",
      "Our vision is to create an ecosystem where ideas move seamlessly from imagination to design, development and real-world implementation.",
    ],
    coreValues: [
      {
        id: "innovation",
        title: "Innovation",
        description: "Exploring new ideas and technologies",
      },
      {
        id: "excellence",
        title: "Engineering Excellence",
        description: "Building reliable and practical solutions",
      },
      {
        id: "intelligent-thinking",
        title: "Intelligent Thinking",
        description: "Using AI to solve complex problems",
      },
      {
        id: "creativity",
        title: "Creativity",
        description: "Turning imagination into meaningful products",
      },
      {
        id: "collaboration",
        title: "Collaboration",
        description: "Bringing diverse engineering minds together",
      },
      {
        id: "continuous-learning",
        title: "Continuous Learning",
        description: "Improving through research and experimentation",
      },
    ],
  },
};
