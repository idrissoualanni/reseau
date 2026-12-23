import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Check, FolderKanban, Plus } from "lucide-react";
import { requireSession } from "@/lib/auth";
import { getOwnProfile } from "@/lib/profile";
import { getProjectSkills, listMyProjects } from "@/lib/projects";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { PageShell } from "@/components/page-shell";
import { ProjectListItem } from "@/components/projects/project-list-item";
import { PROJECT_TYPES, PROJECT_TYPE_LABELS } from "@/lib/project-types";
import { cn } from "@/lib/utils";
import type { ProjectType, Skill } from "@/lib/types";

export const metadata: Metadata = { title: "Mes projets" };

// Session (cookies) : route bloquante assumée (cacheComponents).
export const instant = false;

const filterPillClass =
  "focus-visible:ring-ring inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-3.5 text-sm font-medium transition-[color,background-color,border-color] duration-[180ms] ease-out outline-none focus-visible:ring-2";

// Liste des projets de l'auteur avec leur statut (F05 règle 5).
export default async function MyProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const session = await requireSession();
  const profile = await getOwnProfile(session.user.id);
  if (!profile) redirect("/onboarding/profile");

  const { type } = await searchParams;
  const activeType = PROJECT_TYPES.includes(type as ProjectType)
    ? (type as ProjectType)
    : undefined;

  const ctx = { userId: session.user.id, profileId: profile.id };
  const page = await listMyProjects(ctx, 20, undefined, activeType);
  const projects = page.edges.map((edge) => edge.node);

  const skillsByProject = new Map<string, Skill[]>();
  for (const project of projects) {
    skillsByProject.set(project.id, await getProjectSkills(project.id));
  }

  return (
    <PageShell>
      <div className="space-y-6">
        <PageHeader
          eyebrow="Mon espace"
          title="Mes projets"
          description="Gère tes brouillons et tes projets publiés, puis suis leur progression."
          actions={
            <Button asChild>
              <Link href="/me/projects/new">
                <Plus aria-hidden="true" />
                Nouveau projet
              </Link>
            </Button>
          }
        />

        <nav aria-label="Filtrer les projets par type" className="flex flex-wrap gap-2">
          <Link
            href="/me/projects"
            aria-current={!activeType ? "page" : undefined}
            className={cn(
              filterPillClass,
              !activeType
                ? "border-primary bg-primary/10 text-primary"
                : "border-border bg-card text-foreground hover:bg-secondary",
            )}
          >
            {!activeType ? <Check className="size-4" aria-hidden="true" /> : null}
            Tous
          </Link>
          {PROJECT_TYPES.map((value) => {
            const active = activeType === value;
            return (
              <Link
                key={value}
                href={`/me/projects?type=${value}`}
                aria-current={active ? "page" : undefined}
                className={cn(
                  filterPillClass,
                  active
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-card text-foreground hover:bg-secondary",
                )}
              >
                {active ? <Check className="size-4" aria-hidden="true" /> : null}
                {PROJECT_TYPE_LABELS[value]}
              </Link>
            );
          })}
        </nav>

        {projects.length === 0 ? (
          <EmptyState
            icon={FolderKanban}
            title={
              activeType
                ? "Aucun projet de ce type"
                : "Aucun projet pour l'instant"
            }
            description={
              activeType
                ? "Change de filtre ou crée un projet de ce type pour le retrouver ici."
                : "Décris un projet réalisé pour prouver ce que tu sais faire."
            }
            action={
              <Button asChild>
                <Link href="/me/projects/new">Créer un projet</Link>
              </Button>
            }
          />
        ) : (
          <ul className="flex flex-col gap-4">
            {projects.map((project) => (
              <li key={project.id}>
                <ProjectListItem
                  project={project}
                  skills={skillsByProject.get(project.id) ?? []}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </PageShell>
  );
}
