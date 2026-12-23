"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Skill } from "@/lib/types";

type SearchBarProps = {
  initial?: string;
};

// Champ de recherche avec autocomplétion (F09) : délai 250 ms + annulation
// des requêtes obsolètes (séquence). Le choix remplit le champ ; la
// navigation se fait via le formulaire (GET /search?skill=...).
export function SearchBar({ initial = "" }: SearchBarProps) {
  const router = useRouter();
  const [value, setValue] = useState(initial);
  const [suggestions, setSuggestions] = useState<Skill[]>([]);
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const requestSeq = useRef(0);
  const listId = "search-suggestions";

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  function navigate(next: string) {
    requestSeq.current += 1;
    setSuggestions([]);
    setOpen(false);
    if (timer.current) clearTimeout(timer.current);
    startTransition(() => {
      router.push(next ? `/search?skill=${encodeURIComponent(next)}` : "/search");
    });
  }

  function onChange(next: string) {
    setValue(next);
    if (timer.current) clearTimeout(timer.current);
    if (next.trim().length === 0) {
      setSuggestions([]);
      setOpen(false);
      return;
    }
    timer.current = setTimeout(async () => {
      const requestId = ++requestSeq.current;
      try {
        const response = await fetch(
          `/api/skills?q=${encodeURIComponent(next.trim())}&limit=6`,
        );
        if (requestId !== requestSeq.current) return;
        if (!response.ok) {
          setSuggestions([]);
          setOpen(false);
          return;
        }
        const data = (await response.json()) as { items: Skill[] };
        setSuggestions(data.items);
        setOpen(data.items.length > 0);
      } catch {
        if (requestId === requestSeq.current) {
          setSuggestions([]);
          setOpen(false);
        }
      }
    }, 250);
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    navigate(value.trim());
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-2 sm:flex-row">
      <div className="relative min-w-0 flex-1">
        <label htmlFor="skill-search" className="sr-only">
          Compétence
        </label>
        <Search
          className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2"
          aria-hidden="true"
        />
        <Input
          id="skill-search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onFocus={() => setOpen(suggestions.length > 0)}
          onBlur={() => setTimeout(() => setOpen(false), 120)}
          onKeyDown={(event) => {
            if (event.key === "Escape") setOpen(false);
          }}
          placeholder="ex. React, Python, UX…"
          autoComplete="off"
          className="pl-10"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={open ? listId : undefined}
        />
        {open && suggestions.length > 0 ? (
          <ul
            id={listId}
            className="border-border bg-popover text-popover-foreground shadow-popover absolute z-20 mt-2 w-full overflow-hidden rounded-lg border p-1"
            aria-label="Suggestions"
          >
            {suggestions.map((suggestion) => (
              <li key={suggestion.id}>
                <button
                  type="button"
                  className="hover:bg-secondary focus-visible:bg-secondary focus-visible:ring-ring flex min-h-11 w-full items-center rounded-md px-3 text-left text-sm outline-none focus-visible:ring-2"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => {
                    setValue(suggestion.name);
                    navigate(suggestion.slug);
                  }}
                >
                  {suggestion.name}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <Button type="submit" disabled={pending} className="sm:min-w-32">
        {pending ? (
          <Loader2 aria-hidden className="animate-spin" />
        ) : (
          <Search aria-hidden />
        )}
        Rechercher
      </Button>
    </form>
  );
}
