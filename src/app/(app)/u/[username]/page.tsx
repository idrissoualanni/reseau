import Link from "next/link";
import { notFound } from "next/navigation";
import { FolderKanban, PencilLine, PenLine } from "lucide-react";
import { requireSession } from "@/lib/auth";
import { getOwnProfile, getPublicProfile } from "@/lib/profile";
import { listProjects } from "@/lib/projects";
import { loadAuthorPostsFeed } from "@/lib/posts-feed";
import {
  countProjectCommentsForProjects,
  countProjectFollowersByAuthor,
  countProjectFollowersForProjects,
  countProjectFollowsByProfile,
  countProjectReactionsForProjects,
  countPublishedProjectsByAuthor,
  listProjectSkillsForProjects,
} from "@/lib/repositories/projects";
import { countPostsByAuthor } from "@/lib/repositories/posts";
import { listSpaceMembershipsForProfile } from "@/lib/repositories/space-members";
import { findProfileSummariesByIds } from "@/lib/repositories/profiles";
import { projectCountsOf } from "@/lib/feed";
import { toAuthorSummary, type AuthorSummary } from "@/lib/api/mappers/profile";
import { galleryUrls, getPublicUrl } from "@/lib/storage";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/empty-state";
import { ProjectCard } from "@/components/projects/project-card";
import { PostCard } from "@/components/posts/post-card";
import { MessageButton } from "@/components/messages/message-button";
import { ProfileHeader } from "@/components/profile/profile-header";
import { ProfileTabs, type ProfileTab, type ProfileTabItem } from "@/components/profile/profile-tabs";
import {
  ProfileAboutCard,
  ProfileActivityCard,
  ProfileSkillsCard,
} from "@/components/profile/profile-sidebar";
import { buildProfileActivity } from "@/components/profile/profile-activity";
import type { Skill } from "@/lib/types";

type ProjectEdge = {
  cursor: string;
  node: Awaited<ReturnType<typeof listProjects>>["edges"][number]["node"];
  skills: Skill[];
  author: AuthorSummary | null;
  counts: { reactions: number; comments: number; followers: number };
};

const toFeedProject = (
  project: ProjectEdge["node"],
  counts: ProjectEdge["counts"],
) => ({
  id: project.id,
  title: project.title,
  body: project.body,
  excerpt:
    project.body.length <= 160
      ? project.body
      : `${project.body.slice(0, 160).trimEnd()}…`,
  coverUrl: project.coverKey ? getPublicUrl(project.coverKey) : null,
  imageUrls: galleryUrls(project.coverKey, project.imageKeys),
  publishedAt: project.publishedAt?.toISOString() ?? null,
  authorId: project.authorId,
  type: project.type,
  reactionCount: counts.reactions,
  commentCount: counts.comments,
  followerCount: counts.followers,
});

// Profil public F08 : identité, compétences, projets publiés et publications.
// Les projets publiés restent l'action principale (règle F08).
export const instant = false;
export default async function PublicProfilePage({
  params,
  searchParams,
}: {
  params: Promise<{ username: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const session = await requireSession();
  const currentProfile = await getOwnProfile(session.user.id);
  if (!currentProfile) {
    throw new Error("profil requis");
  }

  const { username } = await params;
  const { tab } = await searchParams;
  const result = await getPublicProfile(username);
  if (!result) notFound();

  const { profile } = result;
  const isOwn = profile.id === currentProfile.id;
  const skills = result.skills;
  const avatarUrl = profile.avatarKey ? getPublicUrl(profile.avatarKey) : null;

  let activeTab: ProfileTab = "projects";
  if (tab === "publications" || tab === "posts") activeTab = "publications";
  else if (tab === "about" || tab === "activity") activeTab = tab;

  const viewer = { userId: session.user.id, profileId: currentProfile.id };
  const [
    projectsPage,
    postsPage,
    postCount,
    projectsCount,
    followersCount,
    followsCount,
    spaces,
  ] = await Promise.all([
    listProjects(viewer, { limit: 20, authorUsername: username }),
    loadAuthorPostsFeed(viewer, profile.id, { limit: 10 }),
    countPostsByAuthor(profile.id),
    countPublishedProjectsByAuthor(profile.id),
    countProjectFollowersByAuthor(profile.id),
    countProjectFollowsByProfile(profile.id),
    listSpaceMembershipsForProfile(profile.id, 5, true),
  ]);

  let projectEdges: ProjectEdge[] = [];
  if (projectsPage.edges.length > 0) {
    const projectIds = projectsPage.edges.map((edge) => edge.node.id);
    const [authorRows, skillRows, reactionCounts, commentCounts, followerCounts] =
      await Promise.all([
        findProfileSummariesByIds([profile.id]),
        listProjectSkillsForProjects(projectIds),
        countProjectReactionsForProjects(projectIds),
        countProjectCommentsForProjects(projectIds),
        countProjectFollowersForProjects(projectIds),
      ]);
    const author = authorRows[0] ?? null;
    const skillsByProject = new Map<string, Skill[]>();
    for (const row of skillRows) {
      const list = skillsByProject.get(row.projectId) ?? [];
      list.push({ id: row.id, slug: row.slug, name: row.name });
      skillsByProject.set(row.projectId, list);
    }
    projectEdges = projectsPage.edges.map((edge) => ({
      cursor: edge.cursor,
      node: edge.node,
      skills: skillsByProject.get(edge.node.id) ?? [],
      author: toAuthorSummary(author),
      counts: projectCountsOf(edge.node.id, {
        reactions: reactionCounts,
        comments: commentCounts,
        followers: followerCounts,
      }),
    }));
  }

  const posts = postsPage.edges.map((edge) => edge.post);
  const activities = buildProfileActivity({
    posts,
    projects: projectEdges.map((edge) => edge.node),
    spaces,
  });

  const tabs: ProfileTabItem[] = [
    { key: "publications", label: "Publications", count: postCount },
    { key: "projects", label: "Projets", count: projectsCount },
    { key: "about", label: "À propos" },
    { key: "activity", label: "Activité" },
  ];
  const basePath = `/u/${profile.username}`;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 pt-5 pb-16 sm:px-6 md:pt-7 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] xl:gap-8">
        <div className="min-w-0 space-y-5">
          <ProfileHeader
            displayName={profile.displayName}
            username={profile.username}
            avatarUrl={avatarUrl}
            bio={profile.bio}
            schoolName={profile.schoolName}
            fieldOfStudy={profile.fieldOfStudy}
            stats={[
              { label: "Publications", value: postCount },
              { label: "Projets", value: projectsCount },
              { label: "Abonnés", value: followersCount },
              { label: "Abonnements", value: followsCount },
            ]}
            actions={
              isOwn ? (
                <>
                  <Button asChild variant="outline" className="min-h-11 rounded-full">
                    <Link href="/me/profile">Mon espace</Link>
                  </Button>
                  <Button asChild className="min-h-11 rounded-full">
                    <Link href="/me/profile/edit">
                      <PencilLine aria-hidden="true" />
                      Modifier
                    </Link>
                  </Button>
                </>
              ) : (
                <MessageButton profileId={profile.id} />
              )
            }
          />

          <ProfileTabs
            tabs={tabs}
            activeTab={activeTab}
            basePath={basePath}
            defaultTab="projects"
          />

          {activeTab === "publications" ? (
            postsPage.edges.length === 0 ? (
              <EmptyState
                icon={PenLine}
                title={isOwn ? "Tu n'as pas encore publié de post" : "Aucune publication pour l'instant"}
                description={
                  isOwn
                    ? "Partage une activité ou une découverte pour lancer la conversation."
                    : "Les publications de ce membre apparaîtront ici."
                }
                action={
                  isOwn ? (
                    <Button asChild>
                      <Link href="/posts/new">Créer une publication</Link>
                    </Button>
                  ) : undefined
                }
              />
            ) : (
              <div className="space-y-5">
                {postsPage.edges.map((edge) => (
                  <PostCard key={edge.cursor} post={edge.post} author={edge.author} />
                ))}
                {isOwn ? (
                  <div className="flex justify-center">
                    <Button asChild variant="ghost">
                      <Link href="/me/posts">Gérer mes publications</Link>
                    </Button>
                  </div>
                ) : null}
              </div>
            )
          ) : null}

          {activeTab === "projects" ? (
            <div className="space-y-4">
              {isOwn ? (
                <div className="flex justify-end">
                  <Button asChild variant="outline" size="sm" className="min-h-11 rounded-full">
                    <Link href="/me/projects">Gérer mes projets</Link>
                  </Button>
                </div>
              ) : null}
              {projectEdges.length === 0 ? (
                <EmptyState
                  icon={FolderKanban}
                  title={
                    isOwn
                      ? "Tu n'as pas encore publié de projet"
                      : "Aucun projet publié pour l'instant"
                  }
                  description={
                    isOwn
                      ? "Publie un projet pour montrer concrètement ce que tu sais faire."
                      : "Les projets publiés par ce membre apparaîtront ici."
                  }
                  action={
                    isOwn ? (
                      <Button asChild>
                        <Link href="/me/projects/new">Créer un projet</Link>
                      </Button>
                    ) : undefined
                  }
                />
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {projectEdges.map((edge) => (
                    <ProjectCard
                      key={edge.cursor}
                      project={toFeedProject(edge.node, edge.counts)}
                      skills={edge.skills}
                      author={edge.author}
                    />
                  ))}
                </div>
              )}
            </div>
          ) : null}

          {activeTab === "about" ? (
            <div className="space-y-5">
              <ProfileAboutCard
                bio={profile.bio}
                schoolName={profile.schoolName}
                fieldOfStudy={profile.fieldOfStudy}
                createdAt={profile.createdAt}
                isOwn={isOwn}
              />
              <ProfileSkillsCard
                skills={skills}
                isOwn={isOwn}
                allHref={`${basePath}?tab=about`}
              />
            </div>
          ) : null}

          {activeTab === "activity" ? (
            <ProfileActivityCard
              items={activities}
              emptyText="Les publications, projets et espaces de ce membre apparaîtront ici."
            />
          ) : null}
        </div>

        <aside className="hidden lg:block" aria-label="Détails du profil">
          <div className="sticky top-6 space-y-5">
            {activeTab !== "about" ? (
              <>
                <ProfileAboutCard
                  bio={profile.bio}
                  schoolName={profile.schoolName}
                  fieldOfStudy={profile.fieldOfStudy}
                  createdAt={profile.createdAt}
                  isOwn={isOwn}
                />
                <ProfileSkillsCard
                  skills={skills}
                  isOwn={isOwn}
                  allHref={`${basePath}?tab=about`}
                />
              </>
            ) : null}
            {activeTab !== "activity" ? (
              <ProfileActivityCard
                items={activities}
                emptyText="Aucune activité récente."
                limit={4}
                footerHref={`${basePath}?tab=activity`}
              />
            ) : null}
          </div>
        </aside>
      </div>
    </div>
  );
}
