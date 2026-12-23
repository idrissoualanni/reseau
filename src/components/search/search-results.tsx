"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Loader2, MapPin } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SkillBadge } from "@/components/skill-badge";
import type { StudentResult } from "@/lib/search";

type SearchResultsProps = {
  initialItems: StudentResult[];
  initialNextCursor: string | null;
  skill: string;
};

// Résultats de recherche (F09) : liste paginée par curseur tuple. « Voir plus »
// interroge l'API REST et ajoute la page suivante sans recharger.
export function SearchResults({ initialItems, initialNextCursor, skill }: SearchResultsProps) {
  const [items, setItems] = useState<StudentResult[]>(initialItems);
  const [nextCursor, setNextCursor] = useState<string | null>(initialNextCursor);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function loadMore() {
    if (pending || !nextCursor) return;
    setError(null);
    startTransition(async () => {
      try {
        const response = await fetch(
          `/api/search/students?skill=${encodeURIComponent(skill)}&cursor=${encodeURIComponent(nextCursor)}`,
        );
        if (!response.ok) {
          setError("Impossible de charger la suite des résultats.");
          return;
        }
        const data = (await response.json()) as {
          items: StudentResult[];
          nextCursor: string | null;
        };
        setItems((prev) => [...prev, ...data.items]);
        setNextCursor(data.nextCursor);
      } catch {
        setError("Impossible de charger la suite des résultats.");
      }
    });
  }

  if (items.length === 0) return null;

  return (
    <div className="space-y-5">
      <ul className="clink-stagger grid gap-4 md:grid-cols-2">
        {items.map((item) => (
          <li key={item.id}>
            <Card className="border-border hover:border-primary/40 hover:shadow-popover gap-0 rounded-lg py-0 transition-[border-color,box-shadow] duration-[180ms] ease-out">
              <CardContent className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <Link
                    href={`/u/${item.username}`}
                    className="focus-visible:ring-ring inline-flex min-w-0 items-center gap-3 rounded-md outline-none focus-visible:ring-2"
                  >
                    <Avatar name={item.displayName} src={item.avatarUrl} />
                    <span className="min-w-0">
                      <span className="text-foreground block truncate text-sm font-semibold">
                        {item.displayName}
                      </span>
                      <span className="text-muted-foreground block truncate text-xs">
                        @{item.username}
                      </span>
                    </span>
                  </Link>
                </div>

                {item.schoolName || item.fieldOfStudy ? (
                  <p className="text-muted-foreground flex items-center gap-1.5 text-sm">
                    <MapPin className="size-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">
                      {[item.schoolName, item.fieldOfStudy].filter(Boolean).join(" · ")}
                    </span>
                  </p>
                ) : null}

                <div className="border-border/70 flex flex-wrap items-center gap-2 border-t pt-3">
                  <SkillBadge
                    skill={{
                      id: skill,
                      slug: skill,
                      name: skill,
                      proofLevel: item.proofLevel,
                    }}
                  />
                  <span className="text-muted-foreground ml-auto text-xs">
                    {item.projectCount} projet{item.projectCount > 1 ? "s" : ""}
                  </span>
                </div>
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>

      {error ? (
        <div className="flex flex-col items-center gap-2">
          <p role="alert" className="text-destructive text-sm">
            {error}
          </p>
          <Button variant="outline" onClick={loadMore} disabled={pending}>
            Réessayer
          </Button>
        </div>
      ) : null}

      {nextCursor ? (
        <div className="flex justify-center">
          <Button
            variant="outline"
            onClick={loadMore}
            disabled={pending}
            className="min-w-36"
          >
            {pending ? <Loader2 aria-hidden className="animate-spin" /> : null}
            {pending ? "Chargement…" : "Voir plus"}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
