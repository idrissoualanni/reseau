import Link from "next/link";
import { Heart, ImageIcon, MessageCircle, Users, type LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { ImageGallery } from "@/components/ui/image-gallery";
import { Avatar } from "@/components/avatar";
import { SkillBadge } from "@/components/skill-badge";
import type { FeedProject } from "@/lib/feed";
import type { AuthorSummary } from "@/lib/api/mappers/profile";
import type { Skill } from "@/lib/types";

type ProjectCardProps = {
  project: FeedProject;
  skills: Skill[];
  author: AuthorSummary | null;
};

const MAX_SKILLS_SHOWN = 3;

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(iso));
}

function Count({
  icon: Icon,
  value,
  label,
}: {
  icon: LucideIcon;
  value: number;
  label: string;
}) {
  return (
    <span className="inline-flex items-center gap-1" title={`${value} ${label}`}>
      <Icon className="size-3.5" aria-hidden="true" />
      <span className="tabular-nums">{value}</span>
      <span className="sr-only">{label}</span>
    </span>
  );
}

// Carte d'un projet publié (F07/F18) : visuel en tête, titre lisible sans
// surimpression, auteur, compteurs et compétences. Toute la carte reste
// atteignable au clavier via le lien principal.
export function ProjectCard({ project, skills, author }: ProjectCardProps) {
  const hasImage = project.imageUrls.length > 0;

  return (
    <Card
      data-testid="project-card"
      className="group border-border bg-card shadow-card hover:shadow-popover focus-within:border-primary/40 gap-0 overflow-hidden rounded-lg py-0 transition-[box-shadow,border-color] duration-[180ms] ease-out"
    >
      {hasImage ? (
        <ImageGallery
          images={project.imageUrls}
          href={`/projects/${project.id}`}
          alt={`Aperçu de ${project.title}`}
          className="rounded-none"
          imageClassName="aspect-[16/9] max-h-60"
        />
      ) : (
        <Link
          href={`/projects/${project.id}`}
          aria-label={`Ouvrir ${project.title}`}
          className="bg-secondary focus-visible:ring-ring flex aspect-[16/9] max-h-60 w-full items-center justify-center outline-none focus-visible:ring-2 focus-visible:ring-inset"
        >
          <ImageIcon className="text-primary/50 size-8" aria-hidden="true" />
        </Link>
      )}

      <CardContent className="flex flex-1 flex-col gap-3 p-4">
        <div className="space-y-1">
          <h2 className="text-base leading-snug font-semibold tracking-tight">
            <Link
              href={`/projects/${project.id}`}
              className="hover:text-primary focus-visible:ring-ring line-clamp-2 rounded-sm outline-none transition-colors focus-visible:ring-2"
            >
              {project.title}
            </Link>
          </h2>
          <p className="text-muted-foreground line-clamp-2 text-sm leading-5">
            {project.excerpt}
          </p>
        </div>

        <div className="mt-auto space-y-3">
          <div className="flex items-center gap-2">
            {author ? (
              <Link
                href={`/u/${author.username}`}
                className="hover:text-foreground focus-visible:ring-ring inline-flex min-w-0 items-center gap-2 rounded-sm text-muted-foreground outline-none transition-colors focus-visible:ring-2"
              >
                <Avatar
                  name={author.displayName}
                  src={author.avatarUrl}
                  size="md"
                  className="size-6 text-xs"
                />
                <span className="truncate text-sm">{author.displayName}</span>
              </Link>
            ) : (
              <span className="text-muted-foreground text-sm">Membre</span>
            )}
            {project.publishedAt ? (
              <time
                dateTime={project.publishedAt}
                className="text-muted-foreground ml-auto text-xs"
              >
                {formatDate(project.publishedAt)}
              </time>
            ) : null}
          </div>

          <div className="text-muted-foreground border-border/70 flex items-center gap-4 border-t pt-3 text-xs">
            <Count icon={Heart} value={project.reactionCount} label="réactions" />
            <Count
              icon={MessageCircle}
              value={project.commentCount}
              label="commentaires"
            />
            <Count icon={Users} value={project.followerCount} label="abonnés" />
          </div>

          {skills.length > 0 ? (
            <div className="flex flex-wrap items-center gap-1.5">
              {skills.slice(0, MAX_SKILLS_SHOWN).map((skill) => (
                <SkillBadge key={skill.id} skill={skill} />
              ))}
              {skills.length > MAX_SKILLS_SHOWN ? (
                <span className="text-muted-foreground text-xs">
                  +{skills.length - MAX_SKILLS_SHOWN}
                </span>
              ) : null}
            </div>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
