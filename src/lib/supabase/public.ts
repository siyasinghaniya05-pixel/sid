import { unstable_cache } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import { siteConfig } from "@/config/site";
import type {
  CareerOpening,
  Project,
  SiteSettings,
  WorkshopPhoto,
  WorkshopQuote,
} from "@/types/database";

export function createSupabaseAnonClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) return null;

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function getDefaultSiteSettings(): SiteSettings {
  return {
    company_name: siteConfig.name,
    contact_email: "",
    contact_phone: "",
    whatsapp_number: "",
    address: "",
    linkedin_url: "",
    instagram_url: "",
    youtube_url: "",
  };
}

export async function getPublishedProjects(): Promise<Project[]> {
  const client = createSupabaseAnonClient();
  if (!client) return [];

  try {
    const { data, error } = await client
      .from("projects")
      .select("*")
      .eq("is_published", true)
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error || !data) return [];
    return data as Project[];
  } catch {
    return [];
  }
}

export async function getWorkshopContent(): Promise<{
  photos: WorkshopPhoto[];
  quotes: WorkshopQuote[];
}> {
  const client = createSupabaseAnonClient();
  if (!client) {
    return { photos: [], quotes: [] };
  }

  try {
    const [photosRes, quotesRes] = await Promise.all([
      client
        .from("workshop_photos")
        .select("*")
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: false }),
      client
        .from("workshop_quotes")
        .select("*")
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: false }),
    ]);

    return {
      photos:
        !photosRes.error && photosRes.data
          ? (photosRes.data as WorkshopPhoto[])
          : [],
      quotes:
        !quotesRes.error && quotesRes.data
          ? (quotesRes.data as WorkshopQuote[])
          : [],
    };
  } catch {
    return { photos: [], quotes: [] };
  }
}

export async function getOpenCareers(): Promise<CareerOpening[]> {
  const client = createSupabaseAnonClient();
  if (!client) return [];

  try {
    const { data, error } = await client
      .from("career_openings")
      .select("*")
      .eq("is_open", true)
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error || !data) return [];
    return data as CareerOpening[];
  } catch {
    return [];
  }
}

const fetchSiteSettingsUncached = async (): Promise<SiteSettings> => {
  const fallback = getDefaultSiteSettings();
  const client = createSupabaseAnonClient();
  if (!client) return fallback;

  try {
    const { data, error } = await client
      .from("site_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (error || !data) return fallback;
    const row = data as Partial<SiteSettings>;
    return {
      ...fallback,
      ...row,
      company_name: row.company_name?.trim() || fallback.company_name,
    };
  } catch {
    return fallback;
  }
};

export const getSiteSettings = unstable_cache(
  fetchSiteSettingsUncached,
  ["site-settings"],
  { revalidate: 60, tags: ["site-settings"] }
);
