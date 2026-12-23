"use client";

import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProjectCard } from "@/components/projects/project-card";
import {
  loadProjectsCatalogPage,
  type ProjectCatalogFilters,
} from "@/lib/actions/projects";
import type { FeedPage } from "@/lib/feed";

// Liste paginée du catalogue (F18) : le bouton « Voir plus » conserve les
// filtres actifs et recharge la page suivante côté serveur (curseur opaque).
export function ProjectFeed({
  initialPage,
  filters = {},
}: {
  initialPage: FeedPage;
  filters?: ProjectCatalogFilters;
}) {
  const [page, setPage] = useState<FeedPage>(initialPage);
  const [pending, startTransition] = useTransition();

  function handleMore() {
    if (pending || !page.hasNextPage || !page.endCursor) return;
    startTransition(async () => {
      const next = await loadProjectsCatalogPage({
        after: page.endCursor ?? undefined,
        filters,
      });
      setPage((prev) => ({
        edges: [
          ...prev.edges,
          ...next.edges.filter(
            (edge) => !prev.edges.some((item) => item.cursor === edge.cursor),
          ),
        ],
        hasNextPage: next.hasNextPage,
        endCursor: next.endCursor,
      }));
    });
  }

  return (
    <div className="space-y-6">
      <div className="clink-stagger grid gap-4 md:grid-cols-2">
        {page.edges.map((edge) => (
          <ProjectCard
            key={edge.cursor}
            project={edge.project}
            skills={edge.skills}
            author={edge.author}
          />
        ))}
      </div>

      {page.hasNextPage ? (
        <div className="flex justify-center">
          <Button
            variant="outline"
            onClick={handleMore}
            disabled={pending}
            data-testid="load-more"
            className="min-w-44"
          >
            {pending ? <Loader2 className="animate-spin" aria-hidden /> : null}
            {pending ? "Chargement…" : "Voir plus de projets"}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
