import Link from "next/link";
import { ArrowUpRight, MessageCircle, MoreHorizontal } from "lucide-react";
import { Card } from "@/components/ui/card";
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
      className="clink-rise border-border/70 bg-card shadow-card hover:shadow-popover gap-0 overflow-hidden rounded-xl border py-0 transition-[box-shadow,border-color] duration-[180ms] ease-out target:ring-primary/40 target:ring-2"
    >
      <div className="flex items-center gap-3 px-4 pt-4 pb-3 sm:px-5">
        {author ? (
          <Link
            href={`/u/${author.username}`}
            className="focus-visible:ring-ring inline-flex min-w-0 flex-1 items-center gap-3 rounded-xl outline-none focus-visible:ring-2"
          >
            <Avatar
              name={author.displayName}
              src={author.avatarUrl}
              size="md"
              className="size-12 shrink-0 text-base"
            />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-foreground truncate text-base font-bold tracking-tight">
                {author.displayName}
              </span>
              <span className="text-muted-foreground flex items-center gap-1 text-xs">
                <time
                  dateTime={post.createdAt}
                  title={formatFullDate(post.createdAt)}
                  aria-label={formatFullDate(post.createdAt)}
                >
                  {formatRelativeTime(post.createdAt)}
                </time>
                <span aria-hidden="true">·</span>
                <span>Actualités</span>
              </span>
            </span>
          </Link>
        ) : (
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="text-muted-foreground text-sm font-semibold">Membre</span>
            <time
              dateTime={post.createdAt}
              title={formatFullDate(post.createdAt)}
              aria-label={formatFullDate(post.createdAt)}
              className="text-muted-foreground text-xs"
            >
              {formatRelativeTime(post.createdAt)} · Actualités
            </time>
          </div>
        )}

        <Link
          href={`/posts/${post.id}`}
          aria-label="Ouvrir le post"
          className="text-muted-foreground hover:bg-secondary hover:text-foreground focus-visible:ring-ring grid size-11 shrink-0 place-items-center rounded-full outline-none transition-colors focus-visible:ring-2"
        >
          <MoreHorizontal className="size-5" aria-hidden="true" />
        </Link>
      </div>

      {post.body.trim() ? (
        <Link
          href={`/posts/${post.id}`}
          className="focus-visible:ring-ring group/body block px-4 pb-3 outline-none sm:px-5"
        >
          <p className="text-foreground line-clamp-4 text-base leading-7 whitespace-pre-wrap">
            {post.body}
          </p>
          {post.body.length > 220 ? (
            <span className="text-primary mt-1 inline-flex items-center gap-1 text-sm font-semibold">
              Lire la suite
            </span>
          ) : null}
        </Link>
      ) : null}

      {post.imageUrls.length > 0 ? (
        <div className="px-4 pb-3 sm:px-5">
          <ImageGallery
            images={post.imageUrls}
            href={`/posts/${post.id}`}
            alt="Image du post"
            className="rounded-xl"
            imageClassName="aspect-[16/10] max-h-[28rem]"
          />
        </div>
      ) : null}

      <div className="px-2.5 pb-2 sm:px-3.5">
        <div className="flex items-center gap-1">
          <PostLikeButton
            postId={post.id}
            initialLikeCount={post.likeCount}
            initialHasLiked={post.hasLiked}
          />
          <Link
            href={`/posts/${post.id}`}
            className="text-muted-foreground hover:bg-secondary hover:text-foreground focus-visible:ring-ring inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-sm outline-none transition-colors focus-visible:ring-2"
          >
            <MessageCircle className="size-5" aria-hidden="true" />
            {post.commentCount > 0 ? (
              <span className="font-medium tabular-nums">{post.commentCount}</span>
            ) : (
              <span className="font-medium">Commenter</span>
            )}
            <span className="sr-only">
              {post.commentCount > 0
                ? `commentaire${post.commentCount > 1 ? "s" : ""}`
                : "ce post"}
            </span>
          </Link>
          <Link
            href={`/posts/${post.id}`}
            aria-label="Voir le post"
            className="text-muted-foreground hover:bg-secondary hover:text-primary focus-visible:ring-ring ml-auto grid size-11 place-items-center rounded-full outline-none transition-colors focus-visible:ring-2"
          >
            <ArrowUpRight className="size-5" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {preview.length > 0 ? (
        <div className="border-border/60 mx-4 flex flex-col gap-1.5 border-t px-1 pt-3 pb-4 sm:mx-5">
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
          <Link
            href={`/posts/${post.id}`}
            className="text-primary mt-0.5 self-start text-sm font-semibold hover:underline hover:underline-offset-4"
          >
            Répondre
          </Link>
        </div>
      ) : null}
    </Card>
  );
}
