import Link from "next/link";
import { ArrowRight, BarChart3, Code2, Sparkles } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { Button } from "@/components/ui/button";

type WelcomeBannerProps = {
  displayName: string;
  avatarUrl: string | null;
};

export function WelcomeBanner({ displayName, avatarUrl }: WelcomeBannerProps) {
  return (
    <section className="relative isolate overflow-hidden rounded-xl bg-linear-to-br from-primary-active via-primary to-primary-hover text-primary-foreground shadow-card">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-24 size-56 rounded-full bg-card/10 blur-2xl"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/3 size-48 rounded-full bg-card/10 blur-xl"
      />

      <div className="relative z-10 flex items-center gap-6 p-6 sm:p-7 lg:p-8">
        <div className="min-w-0 flex-1 space-y-3">
          <h1 className="flex items-center gap-2 text-2xl leading-tight font-bold tracking-tight text-balance sm:text-3xl">
            <span>Bienvenue sur Clink !</span>
            <Sparkles className="size-6 shrink-0 text-warning" aria-hidden="true" />
          </h1>
          <p className="text-primary-foreground/85 max-w-md text-sm leading-6 sm:text-base">
            Explore, partage et construis ton avenir avec une communauté engagée.
          </p>
          <Button
            asChild
            variant="secondary"
            className="bg-card text-primary hover:bg-card/90 mt-1 rounded-full px-5 shadow-none"
          >
            <Link href="/projects">
              Découvrir les projets
              <ArrowRight aria-hidden="true" />
            </Link>
          </Button>
        </div>

        <div className="relative hidden shrink-0 items-center justify-center sm:flex">
          <span
            aria-hidden="true"
            className="absolute size-44 rounded-full border border-primary-foreground/20"
          />
          <span
            aria-hidden="true"
            className="absolute size-56 rounded-full border border-primary-foreground/10"
          />
          <span className="bg-card/15 absolute top-2 left-0 grid size-12 -rotate-6 place-items-center rounded-xl">
            <Code2 className="size-6" aria-hidden="true" />
          </span>
          <span className="bg-card/15 absolute right-0 bottom-4 grid size-12 rotate-6 place-items-center rounded-xl">
            <BarChart3 className="size-6" aria-hidden="true" />
          </span>
          <div className="relative rounded-full border-4 border-primary-foreground/25 bg-primary-foreground/10 p-1">
            <Avatar
              name={displayName}
              src={avatarUrl}
              size="lg"
              className="size-28 rounded-full bg-card text-3xl text-primary"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
