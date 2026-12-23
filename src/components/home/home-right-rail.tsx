import type { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Code2,
  Leaf,
  Sparkles,
} from "lucide-react";
import { Avatar } from "@/components/avatar";
import { getPublicUrl } from "@/lib/storage";
import type { FeedEdge } from "@/lib/feed";
import type { SuggestedProfileRow } from "@/lib/repositories/profiles";
import type { ProjectType } from "@/lib/types";

type RightRailProps = {
  projects: FeedEdge[];
  people: SuggestedProfileRow[];
};

const TYPE_LABELS: Record<ProjectType, string> = {
  personal: "Personnel",
  team: "Équipe",
  open_source: "Open source",
  research: "Recherche",
  coursework: "Cours",
};

const TILE_STYLES = [
  { icon: Leaf, className: "bg-foreground text-background" },
  { icon: Code2, className: "bg-primary text-primary-foreground" },
  { icon: BarChart3, className: "bg-warning/15 text-warning" },
];

function SectionCard({
  title,
  href,
  hrefLabel,
  children,
}: {
  title: string;
  href: string;
  hrefLabel: string;
  children: ReactNode;
}) {
  return (
    <section className="border-border/70 bg-card shadow-card rounded-xl border p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-base font-bold tracking-tight">{title}</h2>
        <Link
          href={href}
          aria-label={hrefLabel}
          className="text-foreground hover:bg-secondary focus-visible:ring-ring grid size-11 place-items-center rounded-full outline-none transition-colors focus-visible:ring-2"
        >
          <ArrowRight className="size-5" aria-hidden="true" />
        </Link>
      </div>
      {children}
    </section>
  );
}

export function HomeRightRail({ projects, people }: RightRailProps) {
  return (
    <div className="flex flex-col gap-5">
      <SectionCard title="Projets tendance" href="/projects" hrefLabel="Voir tous les projets">
        {projects.length === 0 ? (
          <p className="text-muted-foreground text-sm leading-6">
            Les premiers projets publiés apparaîtront ici.
          </p>
        ) : (
          <ul className="divide-border/60 flex flex-col divide-y">
            {projects.map(({ project, skills, author }, index) => {
              const tile = TILE_STYLES[index % TILE_STYLES.length]!;
              const Icon = tile.icon;
              const meta = skills[0]?.name ?? TYPE_LABELS[project.type];

              return (
                <li key={project.id} className="py-3 first:pt-0 last:pb-0">
                  <Link
                    href={`/projects/${project.id}`}
                    className="group focus-visible:ring-ring flex items-center gap-3 rounded-xl outline-none focus-visible:ring-2"
                  >
                    <span
                      className={`grid size-14 shrink-0 place-items-center rounded-xl ${tile.className}`}
                    >
                      <Icon className="size-6" aria-hidden="true" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="text-foreground group-hover:text-primary block truncate text-sm font-semibold transition-colors">
                        {project.title}
                      </span>
                      <span className="text-muted-foreground mt-0.5 block truncate text-xs">
                        {meta}
                        {author ? ` · ${author.displayName}` : ""}
                      </span>
                    </span>
                    <span className="bg-secondary text-primary shrink-0 rounded-full px-2.5 py-1 text-xs font-medium">
                      {project.reactionCount > 0 ? `${project.reactionCount} j'aime` : "Nouveau"}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </SectionCard>

      <SectionCard
        title="Personnes à suivre"
        href="/search"
        hrefLabel="Rechercher des membres"
      >
        {people.length === 0 ? (
          <p className="text-muted-foreground text-sm leading-6">
            Invite d&apos;autres membres à rejoindre Clink.
          </p>
        ) : (
          <ul className="divide-border/60 flex flex-col divide-y">
            {people.map((person) => (
              <li key={person.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-center gap-3">
                  <Link
                    href={`/u/${person.username}`}
                    className="focus-visible:ring-ring flex min-w-0 flex-1 items-center gap-3 rounded-xl outline-none focus-visible:ring-2"
                  >
                    <Avatar
                      name={person.displayName}
                      src={person.avatarKey ? getPublicUrl(person.avatarKey) : null}
                      size="md"
                      className="size-11 shrink-0"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="text-foreground block truncate text-sm font-semibold">
                        {person.displayName}
                      </span>
                      <span className="text-muted-foreground block truncate text-xs">
                        {person.fieldOfStudy ?? person.schoolName ?? `@${person.username}`}
                      </span>
                    </span>
                  </Link>
                  <Link
                    href={`/u/${person.username}`}
                    className="border-primary/50 text-primary hover:bg-primary hover:text-primary-foreground focus-visible:ring-ring inline-flex min-h-11 shrink-0 items-center rounded-full border px-4 text-xs font-semibold transition-colors outline-none focus-visible:ring-2"
                  >
                    Voir
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>

      <section className="relative isolate overflow-hidden rounded-xl bg-linear-to-br from-primary-active via-primary to-primary-hover p-5 text-primary-foreground shadow-card">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-10 -bottom-12 size-40 rounded-full bg-card/10"
        />
        <span className="bg-card/15 mb-4 grid size-11 place-items-center rounded-xl">
          <Sparkles className="size-5" aria-hidden="true" />
        </span>
        <h2 className="relative text-lg leading-tight font-bold">Lance ton projet</h2>
        <p className="text-primary-foreground/85 relative mt-1.5 text-sm leading-6">
          Partage ce que tu construis et inspire la communauté.
        </p>
        <Link
          href="/me/projects/new"
          className="bg-card text-primary hover:bg-card/90 focus-visible:ring-ring relative mt-4 inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-semibold transition-colors outline-none focus-visible:ring-2"
        >
          Créer un projet
          <ArrowUpRight className="size-4" aria-hidden="true" />
        </Link>
      </section>
    </div>
  );
}
