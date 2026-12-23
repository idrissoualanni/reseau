"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CalendarDays, Loader2, Pencil } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SkillBadge } from "@/components/skill-badge";
import { PROJECT_TYPE_LABELS } from "@/lib/project-types";
import {
  deleteProjectAction,
  publishProjectAction,
  unpublishProjectAction,
  type ProjectFormState,
} from "@/lib/actions/projects";
import type { Project, Skill } from "@/lib/types";

type ProjectListItemProps = {
  project: Project;
  skills: Skill[];
};

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

// Carte d'un projet dans la liste `/me/projects` (F05) : statut, compétences,
// édition et actions Publier/Dépublier/Supprimer (suppression en deux temps).
export function ProjectListItem({ project, skills }: ProjectListItemProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const published = project.status === "published";

  function run(action: (formData: FormData) => Promise<ProjectFormState>) {
    setError(null);
    startTransition(async () => {
      const formData = new FormData();
      formData.set("id", project.id);
      const result = await action(formData);
      if (result.error) {
        setError(result.error);
        return;
      }
      setConfirming(false);
      router.refresh();
    });
  }

  return (
    <Card className="border-border gap-0 py-0">
      <CardContent className="flex flex-col gap-4 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0 space-y-1.5">
            <h2 className="text-base leading-snug font-semibold tracking-tight">
              <Link
                href={`/me/projects/${project.id}/edit`}
                className="hover:text-primary focus-visible:ring-ring rounded-sm underline-offset-4 outline-none transition-colors hover:underline focus-visible:ring-2"
              >
                {project.title}
              </Link>
            </h2>
            <p className="text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="size-3.5" aria-hidden="true" />
                Mis à jour le {formatDate(project.updatedAt)}
              </span>
              <span aria-hidden="true">·</span>
              <Badge variant="secondary">{PROJECT_TYPE_LABELS[project.type]}</Badge>
            </p>
          </div>
          {published ? (
            <Badge variant="success">Publié</Badge>
          ) : (
            <Badge variant="outline">Brouillon</Badge>
          )}
        </div>

        {skills.length > 0 ? (
          <ul className="flex flex-wrap gap-2" aria-label="Compétences du projet">
            {skills.map((skill) => (
              <li key={skill.id}>
                <SkillBadge skill={skill} />
              </li>
            ))}
          </ul>
        ) : null}

        {error ? (
          <p role="alert" className="text-destructive text-sm">
            {error}
          </p>
        ) : null}

        <div className="border-border/70 flex flex-wrap items-center gap-2 border-t pt-4">
          <Button asChild variant="outline" size="sm" className="min-h-11">
            <Link href={`/me/projects/${project.id}/edit`}>
              <Pencil aria-hidden="true" />
              Modifier
            </Link>
          </Button>
          {published ? (
            <Button
              variant="outline"
              size="sm"
              className="min-h-11"
              onClick={() => run(unpublishProjectAction)}
              disabled={pending}
            >
              {pending ? <Loader2 aria-hidden="true" className="animate-spin" /> : null}
              Dépublier
            </Button>
          ) : (
            <Button
              variant="outline"
              size="sm"
              className="min-h-11"
              onClick={() => run(publishProjectAction)}
              disabled={pending}
            >
              {pending ? <Loader2 aria-hidden="true" className="animate-spin" /> : null}
              Publier
            </Button>
          )}
          <div className="ml-auto flex flex-wrap items-center gap-2">
            {confirming ? (
              <div
                role="group"
                aria-label="Confirmer la suppression"
                className="flex flex-wrap items-center gap-2"
              >
                <span className="text-muted-foreground text-sm">
                  Supprimer ce projet&nbsp;?
                </span>
                <Button
                  variant="destructive"
                  size="sm"
                  className="min-h-11"
                  onClick={() => run(deleteProjectAction)}
                  disabled={pending}
                >
                  {pending ? <Loader2 aria-hidden="true" className="animate-spin" /> : null}
                  Confirmer
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="min-h-11"
                  onClick={() => setConfirming(false)}
                  disabled={pending}
                >
                  Annuler
                </Button>
              </div>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                className="text-destructive hover:bg-destructive/10 hover:text-destructive min-h-11"
                onClick={() => setConfirming(true)}
                disabled={pending}
                aria-label={`Supprimer le projet ${project.title}`}
              >
                Supprimer
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
