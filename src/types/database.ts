export type ProjectBranch =
  | "CS/AI"
  | "ENTC/Electronics"
  | "Mechanical/CAD"
  | "Chemical";

export type MediaType = "image" | "video";

export interface Project {
  id: string;
  title: string;
  branch: ProjectBranch;
  description: string;
  keywords?: string[];
  media_url: string;
  thumbnail_url?: string;
  media_type: MediaType;
  display_order: number;
  is_published: boolean;
  created_at?: string;
}

export interface WorkshopPhoto {
  id: string;
  image_url: string;
  thumbnail_url?: string;
  alt_text: string;
  caption: string;
  display_order: number;
  created_at?: string;
}

export interface WorkshopQuote {
  id: string;
  quote: string;
  author_label: string;
  institution_label: string;
  display_order: number;
  created_at?: string;
}

export type CareerRoleType =
  | "Internship"
  | "Full-time"
  | "Part-time"
  | "Project-based";

export type CareerWorkMode = "On-site" | "Remote" | "Hybrid";

export interface CareerOpening {
  id: string;
  title: string;
  type: CareerRoleType;
  mode: CareerWorkMode;
  domain?: string;
  duration?: string;
  description: string;
  deadline: string;
  skills_required?: string[];
  is_open: boolean;
  created_at?: string;
}

export type SubmissionType =
  | "contact"
  | "quote"
  | "project_inquiry"
  | "workshop_booking"
  | "career_application"
  | "early_access";

export type SubmissionStatus = "New" | "Contacted" | "Closed";

export type DisplayedSubmissionStatus =
  | "New"
  | "Seen"
  | "Contacted"
  | "Closed";

export type CareerOutcome = "" | "Selected" | "Not selected" | "On hold";

export interface SubmissionNote {
  id: string;
  submission_type: SubmissionType;
  submission_id: string;
  note: string;
  created_by: string;
  created_at: string;
}

export type ContactHelpTopic =
  | "Build a Custom Project"
  | "Buy a Ready Project"
  | "Book a Workshop"
  | "Careers / Join Us"
  | "Other";

export interface SiteSettings {
  id?: number;
  company_name: string;
  contact_email: string;
  contact_phone: string;
  whatsapp_number: string;
  address: string;
  linkedin_url: string;
  instagram_url: string;
  youtube_url: string;
  updated_at?: string;
}
