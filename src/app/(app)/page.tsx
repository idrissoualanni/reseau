import { redirect } from "next/navigation";
import Link from "next/link";
import { MessageSquare, Plus } from "lucide-react";
import { requireSession } from "@/lib/auth";
import { getOwnProfile } from "@/lib/profile";
import { loadPostsFeed } from "@/lib/posts-feed";
import { getPublicUrl } from "@/lib/storage";
import { PageShell } from "@/components/page-shell";
import { Avatar } from "@/components/avatar";
import { Button } from "@/components/ui/button";
import { PostFeed } from "@/components/posts/post-feed";
import { EmptyState } from "@/components/empty-state";

// Fil d'actualité (F11) : page d'accueil des membres connectés. Tous les posts
// publiés y sont regroupés ; la session est lue à chaque requête (route bloquante).
export const instant = false;
export default async function HomePage() {
  const session = await requireSession();
  const profile = await getOwnProfile(session.user.id);
  if (!profile) redirect("/onboarding/profile");

  const feed = await loadPostsFeed(
    { userId: session.user.id, profileId: profile.id },
    { limit: 20 },
  );

  const avatarUrl = profile.avatarKey ? getPublicUrl(profile.avatarKey) : null;
  const firstName = profile.displayName.trim().split(/\s+/)[0] ?? profile.displayName;

  return (
    <PageShell width="feed" className="space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-[1.75rem] leading-9 font-bold tracking-tight">Actualités</h1>
          <p className="text-muted-foreground mt-1 text-sm leading-5">
            Tout ce que publie la communauté, au fil du temps.
          </p>
        </div>
        <Button asChild aria-label="Publier un post" title="Publier un post" className="flex-none">
          <Link href="/posts/new">
            <Plus aria-hidden="true" />
            <span className="hidden sm:inline">Publier un post</span>
          </Link>
        </Button>
      </div>

      <Link
        href="/posts/new"
        aria-label={`Quoi de neuf, ${firstName} ? Créer un post`}
        className="border-border bg-card shadow-card hover:shadow-popover focus-visible:ring-ring flex items-center gap-3 rounded-lg border p-3 pl-4 outline-none transition-shadow focus-visible:ring-2"
      >
        <Avatar name={profile.displayName} src={avatarUrl} size="md" />
        <span className="min-w-0 flex-1">
          <span className="text-foreground block truncate text-sm font-medium">
            Quoi de neuf, {firstName}&nbsp;?
          </span>
          <span className="text-muted-foreground mt-0.5 block text-xs">Photo, texte…</span>
        </span>
      </Link>

      {feed.edges.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          title="Aucun post pour l'instant."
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
    </PageShell>
  );
}
