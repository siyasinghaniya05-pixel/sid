import { cache } from "react";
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

const fetchPublishedProjectsUncached = async (): Promise<Project[]> => {
  const client = createSupabaseAnonClient();
  if (!client) return [];

  try {
    let { data, error } = await client
      .from("projects")
      .select(
        "id, title, branch, description, keywords, media_url, thumbnail_url, media_type, display_order, is_published, created_at"
      )
      .eq("is_published", true)
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error && /thumbnail_url/i.test(error.message)) {
      const legacy = await client
        .from("projects")
        .select(
          "id, title, branch, description, keywords, media_url, media_type, display_order, is_published, created_at"
        )
        .eq("is_published", true)
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: false });
      data = (legacy.data ?? null) as typeof data;
      error = legacy.error;
    }

    if (error || !data) return [];
    return data as Project[];
  } catch {
    return [];
  }
};

const getCachedPublishedProjects = unstable_cache(
  fetchPublishedProjectsUncached,
  ["published-projects"],
  { revalidate: 120, tags: ["projects"] }
);

export const getPublishedProjects = cache(async (): Promise<Project[]> => {
  return getCachedPublishedProjects();
});

const fetchWorkshopContentUncached = async (): Promise<{
  photos: WorkshopPhoto[];
  quotes: WorkshopQuote[];
}> => {
  const client = createSupabaseAnonClient();
  if (!client) {
    return { photos: [], quotes: [] };
  }

  try {
    const [initialPhotosRes, quotesRes] = await Promise.all([
      client
        .from("workshop_photos")
        .select(
          "id, image_url, thumbnail_url, alt_text, caption, display_order, created_at"
        )
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: false }),
      client
        .from("workshop_quotes")
        .select(
          "id, quote, author_label, institution_label, display_order, created_at"
        )
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: false }),
    ]);

    let photosRes = initialPhotosRes;

    if (photosRes.error && /thumbnail_url/i.test(photosRes.error.message)) {
      const legacyPhotos = await client
        .from("workshop_photos")
        .select("id, image_url, alt_text, caption, display_order, created_at")
        .order("display_order", { ascending: true })
        .order("created_at", { ascending: false });
      photosRes = legacyPhotos as unknown as typeof photosRes;
    }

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
};

const getCachedWorkshopContent = unstable_cache(
  fetchWorkshopContentUncached,
  ["workshop-content"],
  { revalidate: 120, tags: ["workshops"] }
);

export const getWorkshopContent = cache(async () => {
  return getCachedWorkshopContent();
});

const fetchOpenCareersUncached = async (): Promise<CareerOpening[]> => {
  const client = createSupabaseAnonClient();
  if (!client) return [];

  try {
    const { data, error } = await client
      .from("career_openings")
      .select(
        "id, title, type, mode, domain, duration, description, deadline, skills_required, is_open, created_at"
      )
      .eq("is_open", true)
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error || !data) return [];
    return data as CareerOpening[];
  } catch {
    return [];
  }
};

const getCachedOpenCareers = unstable_cache(
  fetchOpenCareersUncached,
  ["open-careers"],
  { revalidate: 120, tags: ["careers"] }
);

export const getOpenCareers = cache(async (): Promise<CareerOpening[]> => {
  return getCachedOpenCareers();
});

const fetchSiteSettingsUncached = async (): Promise<SiteSettings> => {
  const fallback = getDefaultSiteSettings();
  const client = createSupabaseAnonClient();
  if (!client) return fallback;

  try {
    let { data, error } = await client
      .from("site_settings")
      .select(
        "company_name, contact_email, contact_phone, whatsapp_number, address, linkedin_url, instagram_url, youtube_url"
      )
      .eq("id", 1)
      .maybeSingle();

    if (error && /company_name/i.test(error.message)) {
      const legacy = await client
        .from("site_settings")
        .select(
          "contact_email, contact_phone, whatsapp_number, address, linkedin_url, instagram_url, youtube_url"
        )
        .eq("id", 1)
        .maybeSingle();
      data = legacy.data as typeof data;
      error = legacy.error;
    }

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

const getCachedSiteSettings = unstable_cache(
  fetchSiteSettingsUncached,
  ["site-settings"],
  { revalidate: 120, tags: ["site-settings"] }
);

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  return getCachedSiteSettings();
});
