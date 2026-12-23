import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { getOwnProfile } from "@/lib/profile";
import { loadProjectsCatalogFeed } from "@/lib/feed";
import { PROJECT_TYPES } from "@/lib/project-types";
import { PageShell } from "@/components/page-shell";
import { ProjectsCatalog } from "@/components/projects/projects-catalog";
import type { ProjectType } from "@/lib/types";

export const metadata: Metadata = { title: "Catalogue des projets" };

// Catalogue global des projets publiés (F18) : filtres, recherche, pagination.
export const instant = false;

type CatalogSearchParams = {
  q?: string;
  skills?: string;
  types?: string;
  author?: string;
};

export default async function ProjectsCatalogPage({
  searchParams,
}: {
  searchParams: Promise<CatalogSearchParams>;
}) {
  const session = await requireSession();
  const profile = await getOwnProfile(session.user.id);
  if (!profile) redirect("/onboarding/profile");

  const params = await searchParams;
  const search = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const skillSlugs =
    typeof params.skills === "string"
      ? params.skills
          .split(",")
          .map((slug) => slug.trim().toLowerCase())
          .filter((slug) => /^[a-z0-9+#.-]{1,40}$/.test(slug))
          .slice(0, 5)
      : [];
  const projectTypes =
    typeof params.types === "string"
      ? params.types
          .split(",")
          .map((type) => type.trim())
          .filter((type): type is ProjectType => PROJECT_TYPES.includes(type as ProjectType))
      : [];
  const authorUsername =
    typeof params.author === "string" &&
    /^[a-z0-9_]{3,30}$/i.test(params.author.trim())
      ? params.author.trim().toLowerCase()
      : "";

  const feed = await loadProjectsCatalogFeed(
    { userId: session.user.id, profileId: profile.id },
    {
      limit: 20,
      search: search || undefined,
      skillSlugs: skillSlugs.length > 0 ? skillSlugs : undefined,
      projectTypes: projectTypes.length > 0 ? projectTypes : undefined,
      authorUsername: authorUsername || undefined,
    },
  );

  return (
    <PageShell width="wide">
      <ProjectsCatalog
        initialProjects={feed}
        initialFilters={{
          search,
          skillSlugs,
          projectTypes,
          authorUsername,
        }}
      />
    </PageShell>
  );
}
