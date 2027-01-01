import { NextResponse } from "next/server";
import { getOpenCareers, getPublishedProjects } from "@/lib/supabase/public";
import { getProjectSlug } from "@/lib/form-utils";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [projects, careers] = await Promise.all([
      getPublishedProjects(),
      getOpenCareers(),
    ]);

    return NextResponse.json({
      projects: projects.map((p) => ({
        id: p.id,
        slug: getProjectSlug(p.title, p.id),
        title: p.title,
        branch: p.branch,
      })),
      careers: careers.map((c) => ({
        id: c.id,
        title: c.title,
        type: c.type,
        mode: c.mode,
      })),
    });
  } catch {
    return NextResponse.json({ projects: [], careers: [] });
  }
}
