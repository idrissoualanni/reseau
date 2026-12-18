import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { ImageGallery } from "@/components/ui/image-gallery";
import { Avatar } from "@/components/avatar";
import { PostLikeButton } from "@/components/posts/post-like-button";
import type { FeedComment, FeedPost } from "@/lib/posts-feed";
import type { AuthorSummary } from "@/lib/api/mappers/profile";

type PostCardProps = {
  post: FeedPost;
  author: AuthorSummary | null;
  comments?: FeedComment[];
};

const MAX_PREVIEW_COMMENTS = 2;

function formatRelativeTime(iso: string): string {
  const diffMinutes = Math.round((new Date(iso).getTime() - Date.now()) / 60000);
  if (diffMinutes >= 0) return "à l'instant";
  const minutes = Math.abs(diffMinutes);
  if (minutes < 60) return `il y a ${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `il y a ${hours} h`;
  const days = Math.round(hours / 24);
  if (days === 1) return "hier";
  if (days < 7) return `il y a ${days} j`;
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: days > 365 ? "numeric" : undefined,
    timeZone: "UTC",
  }).format(new Date(iso));
}

function formatFullDate(iso: string): string {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  }).format(new Date(iso));
}

// Carte d'un post du fil (F11), inspirée du fil Instagram : auteur, texte
// court, média plein cadre, actions, puis aperçu des commentaires. Aucun
// séparateur de jour : le fil reste continu. L'`id` sert d'ancre `#post-<id>`.
export function PostCard({ post, author, comments = [] }: PostCardProps) {
  const preview = comments
    .filter((comment) => comment.parentId === null)
    .slice(-MAX_PREVIEW_COMMENTS);

  return (
    <Card
      id={`post-${post.id}`}
      className="scroll-mt-20 gap-0 overflow-hidden rounded-lg border py-0 transition-shadow hover:shadow-popover target:ring-primary/40 target:ring-2"
    >
      <div className="flex items-center gap-2.5 px-4 pt-4 pb-2.5">
        {author ? (
          <Link
            href={`/u/${author.username}`}
            className="hover:underline focus-visible:ring-ring inline-flex min-w-0 items-center gap-2.5 rounded-sm outline-none focus-visible:ring-2"
          >
            <Avatar name={author.displayName} src={author.avatarUrl} size="md" />
            <span className="flex min-w-0 flex-col">
              <span className="text-foreground truncate text-sm font-semibold">
                {author.displayName}
              </span>
              <time
                dateTime={post.createdAt}
                title={formatFullDate(post.createdAt)}
                aria-label={formatFullDate(post.createdAt)}
                className="text-muted-foreground text-xs"
              >
                {formatRelativeTime(post.createdAt)}
              </time>
            </span>
          </Link>
        ) : (
          <span className="text-muted-foreground text-sm">Membre</span>
        )}
        {!author ? (
          <time
            dateTime={post.createdAt}
            title={formatFullDate(post.createdAt)}
            aria-label={formatFullDate(post.createdAt)}
            className="text-muted-foreground ml-auto text-xs"
          >
            {formatRelativeTime(post.createdAt)}
          </time>
        ) : null}
      </div>

      {post.body.trim() ? (
        <Link
          href={`/posts/${post.id}`}
          className="focus-visible:ring-ring group/body block px-4 pb-3 outline-none focus-visible:ring-2"
        >
          <p className="text-foreground line-clamp-3 text-base leading-6 whitespace-pre-wrap transition-colors group-hover/body:text-foreground/85">
            {post.body}
          </p>
          {post.body.length > 160 ? (
            <span className="text-primary mt-1 inline-flex items-center gap-1 text-sm font-medium">
              Lire la suite
              <ArrowRight className="size-4" aria-hidden="true" />
            </span>
          ) : null}
        </Link>
      ) : null}

      {post.imageUrls.length > 0 ? (
        <ImageGallery
          images={post.imageUrls}
          href={`/posts/${post.id}`}
          alt="Image du post"
          className="rounded-none"
          imageClassName="aspect-[4/5] max-h-[32rem]"
        />
      ) : null}

      <CardContent className="p-0">
        <div className="border-border/60 flex items-center gap-1 border-b px-2 py-1">
          <PostLikeButton
            postId={post.id}
            initialLikeCount={post.likeCount}
            initialHasLiked={post.hasLiked}
          />
          <Link
            href={`/posts/${post.id}`}
            className="text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:ring-ring inline-flex min-h-11 items-center gap-1.5 rounded-sm px-2.5 text-sm outline-none focus-visible:ring-2"
          >
            <MessageCircle className="size-5" aria-hidden="true" />
            {post.commentCount > 0 ? (
              <span className="font-medium tabular-nums">{post.commentCount}</span>
            ) : (
              <span>Commenter</span>
            )}
            <span className="sr-only">
              {post.commentCount > 0
                ? `commentaire${post.commentCount > 1 ? "s" : ""}`
                : "ce post"}
            </span>
          </Link>
        </div>

        {preview.length > 0 ? (
          <div className="flex flex-col gap-1.5 px-4 pt-3 pb-4">
            {post.commentCount > preview.length ? (
              <Link
                href={`/posts/${post.id}`}
                className="text-muted-foreground hover:text-primary self-start text-sm font-medium"
              >
                Voir les {post.commentCount} commentaires
              </Link>
            ) : null}
            {preview.map((comment) => (
              <p key={comment.id} className="line-clamp-1 text-sm leading-5">
                {comment.author ? (
                  <Link
                    href={`/u/${comment.author.username}`}
                    className="font-semibold hover:underline"
                  >
                    {comment.author.displayName}
                  </Link>
                ) : (
                  <span className="font-semibold">Membre</span>
                )}{" "}
                <span className="text-foreground/90">{comment.body}</span>
              </p>
            ))}
            <div className="border-border/60 mt-1 flex items-center border-t pt-2.5">
              <Link
                href={`/posts/${post.id}`}
                className="text-primary text-sm font-semibold hover:underline hover:underline-offset-4"
              >
                Répondre
              </Link>
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
