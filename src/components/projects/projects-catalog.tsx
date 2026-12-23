"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import {
  Check,
  Filter,
  Loader2,
  Plus,
  RotateCw,
  Search,
  SearchX,
  UserRound,
  X,
} from "lucide-react";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SkillBadge } from "@/components/skill-badge";
import { EmptyState } from "@/components/empty-state";
import { ErrorState } from "@/components/error-state";
import { ProjectFeed } from "@/components/projects/project-feed";
import {
  loadProjectsCatalogPage,
  type ProjectCatalogFilters,
} from "@/lib/actions/projects";
import { PROJECT_TYPES, PROJECT_TYPE_LABELS } from "@/lib/project-types";
import type { FeedPage } from "@/lib/feed";
import type { ProjectType, Skill } from "@/lib/types";
import { cn } from "@/lib/utils";

const MAX_SKILL_FILTERS = 5;

type CatalogFiltersState = {
  search: string;
  skillSlugs: string[];
  projectTypes: ProjectType[];
  authorUsername: string;
};

type ProjectsCatalogProps = {
  initialProjects: FeedPage;
  initialFilters?: CatalogFiltersState;
};

const EMPTY_FILTERS: CatalogFiltersState = {
  search: "",
  skillSlugs: [],
  projectTypes: [],
  authorUsername: "",
};

function labelFromSlug(slug: string): string {
  return slug
    .split(/[-_]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function toSlug(raw: string): string {
  return raw
    .trim()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9+#.]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^[-.]+|[-.]+$/g, "")
    .slice(0, 40);
}

function countActive(filters: CatalogFiltersState): number {
  return (
    filters.skillSlugs.length +
    filters.projectTypes.length +
    (filters.authorUsername.trim() ? 1 : 0) +
    (filters.search.trim() ? 1 : 0)
  );
}

function syncUrl(filters: CatalogFiltersState) {
  if (typeof window === "undefined") return;
  const params = new URLSearchParams();
  if (filters.search.trim()) params.set("q", filters.search.trim());
  if (filters.skillSlugs.length > 0) params.set("skills", filters.skillSlugs.join(","));
  if (filters.projectTypes.length > 0) params.set("types", filters.projectTypes.join(","));
  if (filters.authorUsername.trim()) params.set("author", filters.authorUsername.trim());
  const query = params.toString();
  window.history.replaceState(null, "", query ? `/projects?${query}` : "/projects");
}

// Filtre compétences : autocomplétion sur le référentiel réel `/api/skills`,
// 5 compétences maximum, toutes requises (ET) côté catalogue.
function SkillFilter({
  slugs,
  onChange,
}: {
  slugs: string[];
  onChange: (slugs: string[]) => void;
}) {
  const [selected, setSelected] = useState<Skill[]>(() =>
    slugs.map((slug) => ({ id: slug, slug, name: labelFromSlug(slug) })),
  );
  const [value, setValue] = useState("");
  const [suggestions, setSuggestions] = useState<Skill[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const requestSeq = useRef(0);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const atLimit = selected.length >= MAX_SKILL_FILTERS;

  function update(next: Skill[]) {
    setSelected(next);
    onChange(next.map((skill) => skill.slug));
  }

  function add(skill: Skill) {
    if (atLimit || selected.some((item) => item.slug === skill.slug)) return;
    update([...selected, skill]);
    setValue("");
    setSuggestions([]);
  }

  function addFromLabel() {
    const slug = toSlug(value);
    if (!slug) return;
    add({ id: slug, slug, name: value.trim().replace(/\s+/g, " ") });
  }

  function handleInput(next: string) {
    setValue(next);
    if (timer.current) clearTimeout(timer.current);
    if (next.trim().length === 0) {
      setSuggestions([]);
      return;
    }
    timer.current = setTimeout(async () => {
      const requestId = ++requestSeq.current;
      try {
        const response = await fetch(
          `/api/skills?q=${encodeURIComponent(next.trim())}&limit=6`,
        );
        if (requestId !== requestSeq.current || !response.ok) return;
        const data = (await response.json()) as { items: Skill[] };
        setSuggestions(data.items);
      } catch {
        if (requestId === requestSeq.current) setSuggestions([]);
      }
    }, 250);
  }

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-2">
        <Label htmlFor="catalog-skills">Compétences</Label>
        <span className="text-muted-foreground text-xs">
          {selected.length}/{MAX_SKILL_FILTERS}
        </span>
      </div>
      <div className="flex gap-2">
        <Input
          id="catalog-skills"
          value={value}
          onChange={(event) => handleInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              addFromLabel();
            }
          }}
          placeholder={atLimit ? "Limite atteinte" : "Ex. React, Python…"}
          disabled={atLimit}
          autoComplete="off"
        />
        <Button
          type="button"
          variant="outline"
          onClick={addFromLabel}
          disabled={atLimit || value.trim().length === 0}
          aria-label="Ajouter la compétence"
          className="shrink-0 px-3"
        >
          <Plus aria-hidden />
        </Button>
      </div>
      {suggestions.length > 0 && !atLimit ? (
        <ul className="flex flex-wrap gap-2" aria-label="Suggestions de compétences">
          {suggestions.map((suggestion) => (
            <li key={suggestion.id}>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => add(suggestion)}
                className="min-h-9"
              >
                {suggestion.name}
              </Button>
            </li>
          ))}
        </ul>
      ) : null}
      {selected.length > 0 ? (
        <ul className="flex flex-wrap gap-2 pt-1">
          {selected.map((skill) => (
            <li key={skill.slug}>
              <SkillBadge
                skill={skill}
                onRemove={() => update(selected.filter((item) => item.slug !== skill.slug))}
              />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground text-xs">
          Toutes les compétences choisies doivent être présentes dans le projet.
        </p>
      )}
    </div>
  );
}

// Catalogue global des projets publiés (F18) : données réelles chargées côté
// serveur, filtres validés, pagination par curseur et état vide/erreur.
export function ProjectsCatalog({
  initialProjects,
  initialFilters = EMPTY_FILTERS,
}: ProjectsCatalogProps) {
  const [draft, setDraft] = useState<CatalogFiltersState>(initialFilters);
  const [applied, setApplied] = useState<CatalogFiltersState>(initialFilters);
  const [projects, setProjects] = useState<FeedPage>(initialProjects);
  const [feedKey, setFeedKey] = useState(0);
  const [showFilters, setShowFilters] = useState(
    initialFilters.skillSlugs.length > 0 ||
      initialFilters.projectTypes.length > 0 ||
      initialFilters.authorUsername.length > 0,
  );
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const activeCount = countActive(applied);

  function applyFilters(next: CatalogFiltersState) {
    const author = next.authorUsername.trim().toLowerCase();
    if (author && !/^[a-z0-9_]{3,30}$/.test(author)) {
      setFormError("Nom d'utilisateur invalide (3 à 30 lettres, chiffres ou _).");
      return;
    }
    setFormError(null);
    setError(null);
    startTransition(async () => {
      try {
        const page = await loadProjectsCatalogPage({
          filters: {
            search: next.search.trim() || undefined,
            skillSlugs: next.skillSlugs.length > 0 ? next.skillSlugs : undefined,
            projectTypes: next.projectTypes.length > 0 ? next.projectTypes : undefined,
            authorUsername: author || undefined,
          },
        });
        setApplied(next);
        setProjects(page);
        setFeedKey((key) => key + 1);
        syncUrl(next);
      } catch {
        setError("Le catalogue n'a pas pu être chargé. Vérifie ta connexion puis réessaie.");
      }
    });
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    applyFilters(draft);
  }

  function clearFilters() {
    const next = { ...EMPTY_FILTERS };
    setDraft(next);
    applyFilters(next);
  }

  function toggleProjectType(type: ProjectType) {
    setDraft((prev) => ({
      ...prev,
      projectTypes: prev.projectTypes.includes(type)
        ? prev.projectTypes.filter((value) => value !== type)
        : [...prev.projectTypes, type],
    }));
  }

  const appliedFilters: ProjectCatalogFilters = {
    search: applied.search.trim() || undefined,
    skillSlugs: applied.skillSlugs.length > 0 ? applied.skillSlugs : undefined,
    projectTypes: applied.projectTypes.length > 0 ? applied.projectTypes : undefined,
    authorUsername: applied.authorUsername.trim() || undefined,
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Explorer"
        title="Catalogue des projets"
        description="Parcours les projets publiés, filtre par compétence, type ou auteur, et trouve l'inspiration ou la personne à contacter."
      />

      <form onSubmit={handleSubmit} className="space-y-4" aria-label="Rechercher et filtrer les projets">
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative min-w-0 flex-1">
            <Search
              className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
              aria-hidden="true"
            />
            <Input
              type="search"
              data-testid="search-input"
              value={draft.search}
              onChange={(event) =>
                setDraft((prev) => ({ ...prev, search: event.target.value }))
              }
              placeholder="Rechercher un projet, une idée, une technologie…"
              aria-label="Rechercher un projet"
              className="pl-10"
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={pending} className="flex-1 sm:flex-none">
              {pending ? (
                <Loader2 className="animate-spin" aria-hidden="true" />
              ) : (
                <Search aria-hidden="true" />
              )}
              Rechercher
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowFilters((open) => !open)}
              aria-expanded={showFilters}
              aria-controls="catalog-filters"
              className="flex-1 sm:flex-none"
            >
              <Filter aria-hidden="true" />
              Filtres
              {activeCount > 0 ? (
                <span className="bg-primary text-primary-foreground grid size-5 place-items-center rounded-full text-xs font-semibold">
                  {activeCount}
                </span>
              ) : null}
            </Button>
          </div>
        </div>

        {showFilters ? (
          <Card
            id="catalog-filters"
            className="clink-rise gap-5 rounded-lg p-4 sm:p-5"
          >
            <div className="grid gap-5 md:grid-cols-2">
              <SkillFilter
                slugs={draft.skillSlugs}
                onChange={(skillSlugs) =>
                  setDraft((prev) => ({ ...prev, skillSlugs }))
                }
              />

              <div className="space-y-2">
                <Label htmlFor="catalog-author">Auteur</Label>
                <div className="relative">
                  <UserRound
                    className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
                    aria-hidden="true"
                  />
                  <Input
                    id="catalog-author"
                    value={draft.authorUsername}
                    onChange={(event) =>
                      setDraft((prev) => ({ ...prev, authorUsername: event.target.value }))
                    }
                    placeholder="Nom d'utilisateur"
                    autoComplete="off"
                    className="pl-10"
                  />
                </div>
                <p className="text-muted-foreground text-xs">
                  Affiche uniquement les projets publiés par ce membre.
                </p>
              </div>

              <fieldset className="space-y-2 md:col-span-2">
                <legend className="text-sm font-medium">Type de projet</legend>
                <div className="flex flex-wrap gap-2">
                  {PROJECT_TYPES.map((type) => {
                    const active = draft.projectTypes.includes(type);
                    return (
                      <button
                        key={type}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleProjectType(type)}
                        className={cn(
                          "focus-visible:ring-ring inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-3 text-sm font-medium transition-[color,background-color,border-color] duration-[180ms] ease-out outline-none focus-visible:ring-2",
                          active
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border bg-card text-foreground hover:bg-secondary",
                        )}
                      >
                        {active ? <Check className="size-4" aria-hidden="true" /> : null}
                        {PROJECT_TYPE_LABELS[type]}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            </div>

            {formError ? (
              <p role="alert" className="text-destructive text-sm">
                {formError}
              </p>
            ) : null}

            <div className="border-border flex flex-wrap items-center justify-between gap-2 border-t pt-4">
              {activeCount > 0 ? (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={clearFilters}
                  disabled={pending}
                >
                  <X aria-hidden="true" />
                  Tout effacer
                </Button>
              ) : (
                <p className="text-muted-foreground text-xs">
                  Les filtres s&apos;ajoutent entre eux.
                </p>
              )}
              <Button type="submit" disabled={pending}>
                {pending ? <Loader2 className="animate-spin" aria-hidden="true" /> : null}
                Appliquer les filtres
              </Button>
            </div>
          </Card>
        ) : formError ? (
          <p role="alert" className="text-destructive text-sm">
            {formError}
          </p>
        ) : null}
      </form>

      {activeCount > 0 ? (
        <div className="text-muted-foreground flex flex-wrap items-center gap-2 text-sm">
          <span>
            {activeCount} filtre{activeCount > 1 ? "s" : ""} actif
            {activeCount > 1 ? "s" : ""}
          </span>
          <button
            type="button"
            onClick={clearFilters}
            className="text-primary hover:text-primary/80 focus-visible:ring-ring rounded-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-2"
          >
            Réinitialiser
          </button>
        </div>
      ) : null}

      {error ? (
        <ErrorState
          title="Le catalogue n'a pas répondu"
          description={error}
          onRetry={() => applyFilters(applied)}
        />
      ) : projects.edges.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title={
            activeCount > 0 ? "Aucun projet ne correspond" : "Aucun projet publié pour l'instant"
          }
          description={
            activeCount > 0
              ? "Essaie de retirer un filtre ou d'élargir ta recherche pour voir plus de projets."
              : "Les projets publiés par la communauté apparaîtront ici. Publie le tien pour ouvrir le bal."
          }
          action={
            activeCount > 0 ? (
              <Button variant="outline" onClick={clearFilters} disabled={pending}>
                <RotateCw aria-hidden="true" />
                Réinitialiser les filtres
              </Button>
            ) : (
              <Button asChild>
                <Link href="/me/projects/new">Publier un projet</Link>
              </Button>
            )
          }
        />
      ) : (
        <ProjectFeed key={feedKey} initialPage={projects} filters={appliedFilters} />
      )}
    </div>
  );
}
