import { redirect } from "next/navigation";
import Link from "next/link";
import { Bell, MessageSquare, Search } from "lucide-react";
import { requireSession } from "@/lib/auth";
import { getOwnProfile } from "@/lib/profile";
import { loadPostsFeed } from "@/lib/posts-feed";
import { loadProjectsCatalogFeed } from "@/lib/feed";
import { listSuggestedProfiles } from "@/lib/repositories/profiles";
import { getPublicUrl } from "@/lib/storage";
import { ThemeToggle } from "@/components/theme-toggle";
import { PostFeed } from "@/components/posts/post-feed";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { WelcomeBanner } from "@/components/home/welcome-banner";
import { HomeComposer } from "@/components/home/home-composer";
import { HomeRightRail } from "@/components/home/home-right-rail";

// Fil d'actualité (F11) : page d'accueil des membres connectés. Tous les posts
// publiés y sont regroupés ; la session est lue à chaque requête (route bloquante).
export const instant = false;

export default async function HomePage() {
  const session = await requireSession();
  const profile = await getOwnProfile(session.user.id);
  if (!profile) redirect("/onboarding/profile");

  const ctx = { userId: session.user.id, profileId: profile.id };
  const [feed, trending, people] = await Promise.all([
    loadPostsFeed(ctx, { limit: 20 }),
    loadProjectsCatalogFeed(ctx, { limit: 3 }),
    listSuggestedProfiles(profile.id, 3),
  ]);

  const avatarUrl = profile.avatarKey ? getPublicUrl(profile.avatarKey) : null;
  const firstName = profile.displayName.trim().split(/\s+/)[0] ?? profile.displayName;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pt-5 pb-16 sm:px-6 md:pt-7 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] xl:gap-8">
        <div className="min-w-0 space-y-5">
          <div className="flex h-12 items-center gap-3">
            <form action="/search" method="get" role="search" className="relative w-full max-w-lg">
              <Search
                className="text-muted-foreground pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                type="search"
                name="skill"
                aria-label="Rechercher sur Clink"
                placeholder="Rechercher sur Clink..."
                className="border-transparent bg-secondary text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-ring/50 h-12 w-full rounded-full border pr-4 pl-12 text-sm outline-none transition-[border-color,box-shadow] duration-[180ms] ease-out focus-visible:ring-[3px]"
              />
            </form>
          </div>

          <WelcomeBanner displayName={profile.displayName} avatarUrl={avatarUrl} />
          <HomeComposer
            firstName={firstName}
            displayName={profile.displayName}
            avatarUrl={avatarUrl}
          />

          <section aria-label="Fil d'actualité">
            {feed.edges.length === 0 ? (
              <EmptyState
                icon={MessageSquare}
                title="Aucun post pour l'instant"
                description="Publie le premier pour lancer la discussion."
                action={
                  <Button asChild>
                    <Link href="/posts/new">Publier le premier post</Link>
                  </Button>
                }
              />
            ) : (
              <PostFeed initialPage={feed} />
            )}
          </section>
        </div>

        <aside className="hidden lg:block" aria-label="Découvertes">
          <div className="sticky top-6 space-y-5">
            <div className="flex h-12 items-center justify-end gap-2.5">
              <Link
                href="/messages"
                aria-label="Messagerie"
                className="border-border bg-card text-muted-foreground hover:text-primary focus-visible:ring-ring shadow-card grid size-11 place-items-center rounded-full border outline-none transition-colors focus-visible:ring-2"
              >
                <Bell className="size-5" aria-hidden="true" />
              </Link>
              <div className="border-border bg-card shadow-card rounded-full border p-0.5">
                <ThemeToggle />
              </div>
            </div>

            <HomeRightRail projects={trending.edges} people={people} />
          </div>
        </aside>
      </div>
    </div>
  );
}
