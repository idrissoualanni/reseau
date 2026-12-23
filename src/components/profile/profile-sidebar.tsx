import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  CalendarDays,
  Check,
  Circle,
  FolderKanban,
  GraduationCap,
  PenLine,
  PencilLine,
  Sparkles,
  Users,
} from "lucide-react";
import { SkillBadge } from "@/components/skill-badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ProfileActivityItem } from "@/components/profile/profile-activity";
import type { ProofLevel, Skill } from "@/lib/types";

function formatMemberSince(date: Date): string {
  return new Intl.DateTimeFormat("fr-FR", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function formatActivityDate(date: Date): string {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

type ProfileCompletionCardProps = {
  avatarUrl: string | null;
  bio: string | null;
  hasSkills: boolean;
  hasProjects: boolean;
  hasPosts: boolean;
};

export function ProfileCompletionCard({
  avatarUrl,
  bio,
  hasSkills,
  hasProjects,
  hasPosts,
}: ProfileCompletionCardProps) {
  const items = [
    {
      key: "avatar",
      label: "Ajouter une photo de profil",
      done: Boolean(avatarUrl),
      href: "/me/profile/edit",
    },
    {
      key: "bio",
      label: "Rédiger ta bio",
      done: Boolean(bio),
      href: "/me/profile/edit",
    },
    {
      key: "skills",
      label: "Ajouter tes compétences",
      done: hasSkills,
      href: "/me/profile/edit",
    },
    {
      key: "project",
      label: "Publier un projet",
      done: hasProjects,
      href: "/me/projects/new",
    },
    {
      key: "post",
      label: "Partager une publication",
      done: hasPosts,
      href: "/posts/new",
    },
  ];
  const doneCount = items.filter((item) => item.done).length;
  const percent = Math.round((doneCount / items.length) * 100);

  return (
    <section
      aria-label="Complétion du profil"
      className="border-border/70 bg-card shadow-card rounded-xl border p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-bold tracking-tight">Complète ton profil</h2>
          <p className="text-muted-foreground mt-1 text-sm" aria-live="polite">
            {percent} % complété
          </p>
        </div>
        <span className="bg-primary/10 text-primary grid size-10 shrink-0 place-items-center rounded-xl">
          <Sparkles className="size-5" aria-hidden="true" />
        </span>
      </div>

      <progress
        value={percent}
        max={100}
        aria-label="Progression du profil"
        className="accent-primary mt-4 h-2 w-full"
      />

      <ul className="divide-border/60 mt-4 flex flex-col divide-y">
        {items.map((item) => (
          <li key={item.key}>
            <Link
              href={item.href}
              className="focus-visible:ring-ring flex min-h-11 items-center gap-3 rounded-lg py-2 text-sm outline-none transition-colors focus-visible:ring-2"
            >
              <span
                className={cn(
                  "grid size-7 shrink-0 place-items-center rounded-full border",
                  item.done
                    ? "border-success-strong bg-success-strong text-white"
                    : "border-border text-muted-foreground",
                )}
              >
                {item.done ? (
                  <Check className="size-4" aria-hidden="true" />
                ) : (
                  <Circle className="size-3.5" aria-hidden="true" />
                )}
              </span>
              <span
                className={cn(
                  "min-w-0 flex-1 leading-5",
                  item.done ? "text-muted-foreground" : "text-foreground font-medium",
                )}
              >
                <span className="sr-only">{item.done ? "Terminé : " : "À faire : "}</span>
                {item.label}
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {percent < 100 ? (
        <Button asChild variant="outline" className="mt-4 w-full rounded-full">
          <Link href="/me/profile/edit">
            Compléter mon profil
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      ) : (
        <p role="status" className="text-success-strong mt-4 flex items-center gap-2 text-sm font-medium">
          <BadgeCheck className="size-4 shrink-0" aria-hidden="true" />
          Ton profil est complet.
        </p>
      )}
    </section>
  );
}

type ProfileAboutCardProps = {
  bio: string | null;
  schoolName: string | null;
  fieldOfStudy: string | null;
  createdAt: Date;
  isOwn: boolean;
};

export function ProfileAboutCard({
  bio,
  schoolName,
  fieldOfStudy,
  createdAt,
  isOwn,
}: ProfileAboutCardProps) {
  return (
    <section
      aria-label="À propos"
      className="border-border/70 bg-card shadow-card rounded-xl border p-5"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-base font-bold tracking-tight">À propos</h2>
        {isOwn ? (
          <Link
            href="/me/profile/edit"
            aria-label="Modifier les informations du profil"
            className="text-muted-foreground hover:bg-secondary hover:text-foreground focus-visible:ring-ring grid size-11 shrink-0 place-items-center rounded-full outline-none transition-colors focus-visible:ring-2"
          >
            <PencilLine className="size-4" aria-hidden="true" />
          </Link>
        ) : null}
      </div>

      <div className="space-y-3 text-sm">
        {bio ? (
          <p className="text-foreground/90 leading-6 whitespace-pre-wrap">{bio}</p>
        ) : (
          <p className="text-muted-foreground leading-6">
            {isOwn
              ? "Ajoute quelques mots sur toi pour compléter ton profil."
              : "Ce membre n'a pas encore ajouté de bio."}
          </p>
        )}

        <dl className="space-y-3">
          <div className="flex items-start gap-2.5">
            <GraduationCap
              className="text-muted-foreground mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <dt className="text-muted-foreground text-xs">Établissement</dt>
              <dd className="text-foreground font-medium break-words">
                {schoolName ?? (isOwn ? "À renseigner" : "Non renseigné")}
              </dd>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <BookOpen
              className="text-muted-foreground mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <dt className="text-muted-foreground text-xs">Filière</dt>
              <dd className="text-foreground font-medium break-words">
                {fieldOfStudy ?? (isOwn ? "À renseigner" : "Non renseignée")}
              </dd>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <CalendarDays
              className="text-muted-foreground size-4 shrink-0"
              aria-hidden="true"
            />
            <p className="text-muted-foreground">Membre depuis {formatMemberSince(createdAt)}</p>
          </div>
        </dl>
      </div>
    </section>
  );
}

type ProfileSkillsCardProps = {
  skills: Array<Skill & { proofLevel?: ProofLevel }>;
  isOwn: boolean;
  allHref: string;
};

export function ProfileSkillsCard({ skills, isOwn, allHref }: ProfileSkillsCardProps) {
  const visibleSkills = skills.slice(0, 6);

  return (
    <section
      aria-label="Compétences"
      className="border-border/70 bg-card shadow-card rounded-xl border p-5"
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-base font-bold tracking-tight">Compétences</h2>
        {isOwn ? (
          <Link
            href="/me/profile/edit"
            aria-label="Gérer mes compétences"
            className="text-muted-foreground hover:bg-secondary hover:text-foreground focus-visible:ring-ring grid size-11 shrink-0 place-items-center rounded-full outline-none transition-colors focus-visible:ring-2"
          >
            <PencilLine className="size-4" aria-hidden="true" />
          </Link>
        ) : null}
      </div>

      {skills.length === 0 ? (
        <p className="text-muted-foreground text-sm leading-6">
          {isOwn
            ? "Ajoute tes compétences pour montrer ce que tu sais faire."
            : "Aucune compétence renseignée pour l'instant."}
        </p>
      ) : (
        <>
          <div className="flex flex-wrap gap-1.5">
            {visibleSkills.map((skill) => (
              <SkillBadge key={skill.id} skill={skill} />
            ))}
          </div>
          {skills.length > visibleSkills.length ? (
            <Link
              href={allHref}
              className="text-primary focus-visible:ring-ring mt-3 inline-flex min-h-11 items-center gap-1 rounded-lg text-sm font-semibold outline-none hover:underline hover:underline-offset-4 focus-visible:ring-2"
            >
              Voir les {skills.length} compétences
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          ) : null}
        </>
      )}

      {isOwn ? (
        <Link
          href="/me/profile/edit"
          className="text-primary focus-visible:ring-ring mt-3 inline-flex min-h-11 items-center gap-1 rounded-lg text-sm font-semibold outline-none hover:underline hover:underline-offset-4 focus-visible:ring-2"
        >
          {skills.length === 0 ? "Ajouter des compétences" : "Gérer mes compétences"}
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      ) : null}
    </section>
  );
}

const ACTIVITY_ICONS = {
  post: PenLine,
  project: FolderKanban,
  space: Users,
} as const;

const ACTIVITY_TILE_STYLES = {
  post: "bg-primary/10 text-primary",
  project: "bg-secondary text-brand",
  space: "bg-warning/15 text-warning",
} as const;

type ProfileActivityCardProps = {
  items: ProfileActivityItem[];
  emptyText: string;
  limit?: number;
  footerHref?: string;
};

export function ProfileActivityCard({
  items,
  emptyText,
  limit,
  footerHref,
}: ProfileActivityCardProps) {
  const visible = typeof limit === "number" ? items.slice(0, limit) : items;

  return (
    <section
      aria-label="Activité récente"
      className="border-border/70 bg-card shadow-card rounded-xl border p-5"
    >
      <h2 className="mb-4 text-base font-bold tracking-tight">Activité récente</h2>

      {visible.length === 0 ? (
        <p className="text-muted-foreground text-sm leading-6">{emptyText}</p>
      ) : (
        <ul className="divide-border/60 flex flex-col divide-y">
          {visible.map((item) => {
            const Icon = ACTIVITY_ICONS[item.kind];
            const content = (
              <>
                <span
                  className={cn(
                    "grid size-9 shrink-0 place-items-center rounded-xl",
                    ACTIVITY_TILE_STYLES[item.kind],
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="text-foreground block text-sm leading-5 font-medium first-letter:uppercase">
                    {item.label}
                  </span>
                  <span className="text-muted-foreground line-clamp-1 block text-xs">
                    {item.target}
                  </span>
                  <time
                    dateTime={item.date.toISOString()}
                    className="text-muted-foreground mt-0.5 block text-xs"
                  >
                    {formatActivityDate(item.date)}
                  </time>
                </span>
              </>
            );

            return (
              <li key={item.id} className="py-2 first:pt-0 last:pb-0">
                {item.href ? (
                  <Link
                    href={item.href}
                    className="hover:bg-secondary/60 focus-visible:ring-ring flex min-h-11 items-center gap-3 rounded-xl px-1 py-1.5 outline-none transition-colors focus-visible:ring-2"
                  >
                    {content}
                  </Link>
                ) : (
                  <div className="flex items-center gap-3 px-1 py-1.5">{content}</div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {footerHref && visible.length > 0 ? (
        <Link
          href={footerHref}
          className="text-primary focus-visible:ring-ring mt-3 inline-flex min-h-11 items-center gap-1 rounded-lg text-sm font-semibold outline-none hover:underline hover:underline-offset-4 focus-visible:ring-2"
        >
          Toute l&apos;activité
          <ArrowRight className="size-4" aria-hidden="true" />
        </Link>
      ) : null}
    </section>
  );
}
