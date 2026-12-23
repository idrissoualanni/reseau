import type { FeedPost } from "@/lib/posts-feed";
import type { ProfileSpaceMembership } from "@/lib/repositories/space-members";
import type { Project } from "@/lib/types";

export type ProfileActivityItem = {
  id: string;
  kind: "post" | "project" | "space";
  label: string;
  target: string;
  date: Date;
  href?: string;
};

type BuildProfileActivityArgs = {
  posts: FeedPost[];
  projects: Project[];
  spaces: ProfileSpaceMembership[];
  includeDrafts?: boolean;
};

export function buildProfileActivity({
  posts,
  projects,
  spaces,
  includeDrafts = false,
}: BuildProfileActivityArgs): ProfileActivityItem[] {
  const items: ProfileActivityItem[] = [];

  for (const post of posts) {
    items.push({
      id: `post-${post.id}`,
      kind: "post",
      label: "a publié une publication",
      target: post.body.trim() || "Publication",
      date: new Date(post.createdAt),
      href: `/posts/${post.id}`,
    });
  }

  for (const project of projects) {
    if (project.status !== "published" && !includeDrafts) continue;
    const isDraft = project.status === "draft";
    items.push({
      id: `project-${project.id}`,
      kind: "project",
      label: isDraft ? "a enregistré un brouillon" : "a publié un projet",
      target: project.title,
      date: project.publishedAt ?? project.updatedAt,
      href:
        isDraft && includeDrafts
          ? `/me/projects/${project.id}/edit`
          : `/projects/${project.id}`,
    });
  }

  for (const space of spaces) {
    items.push({
      id: `space-${space.spaceId}`,
      kind: "space",
      label: "a rejoint un espace",
      target: space.name,
      date: space.joinedAt,
      href: `/spaces/${space.slug}`,
    });
  }

  return items
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .slice(0, 10);
}
