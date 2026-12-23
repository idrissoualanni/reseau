import Link from "next/link";
import { ArrowRight, FolderPlus, ImageIcon, MoreHorizontal, Users } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type HomeComposerProps = {
  firstName: string;
  displayName: string;
  avatarUrl: string | null;
};

const chipClass =
  "text-muted-foreground hover:bg-secondary hover:text-foreground focus-visible:ring-ring inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-3.5 text-sm font-medium transition-colors outline-none focus-visible:ring-2";

export function HomeComposer({ firstName, displayName, avatarUrl }: HomeComposerProps) {
  return (
    <section
      aria-label="Créer une publication"
      className="border-border/70 bg-card shadow-card rounded-xl border p-3 sm:p-4"
    >
      <Link
        href="/posts/new"
        className="focus-visible:ring-ring flex items-center gap-3 rounded-xl outline-none focus-visible:ring-2"
      >
        <Avatar name={displayName} src={avatarUrl} size="md" className="size-11 shrink-0" />
        <span className="border-border bg-background text-muted-foreground hover:border-primary/40 flex min-h-12 min-w-0 flex-1 items-center rounded-xl border px-4 text-sm transition-colors sm:text-base">
          <span className="truncate">Quoi de neuf, {firstName} ?</span>
        </span>
      </Link>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Link href="/posts/new" className={chipClass}>
          <ImageIcon className="size-4 text-primary" aria-hidden="true" />
          Photo
        </Link>
        <Link href="/me/projects/new" className={chipClass}>
          <FolderPlus className="size-4 text-primary" aria-hidden="true" />
          Projet
        </Link>
        <Link href="/spaces" className={chipClass}>
          <Users className="size-4 text-primary" aria-hidden="true" />
          Espace
        </Link>
        <Link href="/posts/new" aria-label="Plus d'options de publication" className={cn(chipClass, "px-3")}>
          <MoreHorizontal className="size-4" aria-hidden="true" />
        </Link>

        <Button asChild className="ml-auto rounded-full px-5">
          <Link href="/posts/new">
            Publier
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </section>
  );
}
