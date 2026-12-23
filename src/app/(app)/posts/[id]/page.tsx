import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { Pencil } from "lucide-react";
import { requireSession } from "@/lib/auth";
import { getOwnProfile } from "@/lib/profile";
import { loadPostDetail } from "@/lib/posts-feed";
import { PageShell } from "@/components/page-shell";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ImageGallery } from "@/components/ui/image-gallery";
import { Avatar } from "@/components/avatar";
import { CommentThread } from "@/components/posts/comment-thread";
import { CommentInput } from "@/components/posts/comment-input";
import { PostLikeButton } from "@/components/posts/post-like-button";

// Détail d'un post (F11) : texte complet + commentaires et réponses imbriquées
// (indentation max 3 niveaux visuels). La session est lue à chaque requête.
export const instant = false;
export default async function PostDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireSession();
  const profile = await getOwnProfile(session.user.id);
  if (!profile) redirect("/onboarding/profile");

  const { id } = await params;
  const detail = await loadPostDetail(
    { userId: session.user.id, profileId: profile.id },
    id,
  );
  if (!detail) notFound();

  const { post, imageUrls, author, comments, likeCount, hasLiked } = detail;
  const isOwner = post.authorId === profile.id;

  return (
    <PageShell width="feed" className="space-y-6">
      <Card className="py-0">
        <CardContent className="space-y-4 p-4 sm:p-6">
          <div className="flex items-center gap-2">
            {author ? (
              <Link
                href={`/u/${author.username}`}
                className="hover:bg-secondary focus-visible:ring-ring inline-flex min-w-0 items-center gap-2.5 rounded-lg p-1 -ml-1 outline-none transition-colors focus-visible:ring-2"
              >
                <Avatar name={author.displayName} src={author.avatarUrl} size="sm" />
                <span className="truncate text-sm font-semibold">{author.displayName}</span>
              </Link>
            ) : (
              <span className="text-muted-foreground text-sm">Membre</span>
            )}
            <time
              dateTime={post.createdAt.toISOString()}
              className="text-muted-foreground ml-auto shrink-0 text-xs"
            >
              {new Intl.DateTimeFormat("fr-FR", {
                day: "2-digit",
                month: "short",
                year: "numeric",
                timeZone: "UTC",
              }).format(post.createdAt)}
            </time>
            {isOwner ? (
              <Button asChild variant="ghost" size="icon" className="-mr-2 shrink-0">
                <Link href={`/posts/${post.id}/edit`} aria-label="Modifier le post">
                  <Pencil className="size-4" />
                </Link>
              </Button>
            ) : null}
          </div>

          <p className="text-base leading-7 whitespace-pre-wrap">{post.body}</p>

          {imageUrls.length > 0 ? (
            <ImageGallery images={imageUrls} alt="Image du post" />
          ) : null}

          <div className="border-border/60 border-t pt-3">
            <PostLikeButton
              postId={post.id}
              initialLikeCount={likeCount}
              initialHasLiked={hasLiked}
            />
          </div>
        </CardContent>
      </Card>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Commentaires</h2>
        <CommentInput postId={post.id} />
        <CommentThread postId={post.id} comments={comments} viewerId={profile.id} />
      </section>
    </PageShell>
  );
}