import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ExternalLink, FolderKanban, PencilLine, PenLine, Plus } from "lucide-react";
import { requireSession } from "@/lib/auth";
import { getOwnProfile } from "@/lib/profile";
import { listMyProjects } from "@/lib/projects";
import { listOwnSkills } from "@/lib/skills";
import { loadAuthorPostsFeed } from "@/lib/posts-feed";
import {
  countProjectFollowsByProfile,
  countProjectFollowersByAuthor,
} from "@/lib/repositories/projects";
import { countPostsByAuthor } from "@/lib/repositories/posts";
import { listSpaceMembershipsForProfile } from "@/lib/repositories/space-members";
import { galleryUrls, getPublicUrl } from "@/lib/storage";
import { EmptyState } from "@/components/empty-state";
import { PostCard } from "@/components/posts/post-card";
import { HomeComposer } from "@/components/home/home-composer";
import { ProfileHeader } from "@/components/profile/profile-header";
import { ProfileTabs, type ProfileTab, type ProfileTabItem } from "@/components/profile/profile-tabs";
import {
  ProfileAboutCard,
  ProfileActivityCard,
  ProfileCompletionCard,
  ProfileSkillsCard,
} from "@/components/profile/profile-sidebar";
import { buildProfileActivity } from "@/components/profile/profile-activity";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ImageGallery } from "@/components/ui/image-gallery";
import { PROJECT_TYPE_LABELS } from "@/lib/project-types";
import type { AuthorSummary } from "@/lib/api/mappers/profile";
import type { Project } from "@/lib/types";

export const metadata: Metadata = { title: "Mon profil" };

export const instant = false;

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

// Hub privé du profil : identité, statistiques, publications, projets et
// activité réelle. L'édition vit sur `/me/profile/edit`.
export default async function MyProfileHubPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const session = await requireSession();
  const profile = await getOwnProfile(session.user.id);
  if (!profile) redirect("/onboarding/profile");

  const { tab } = await searchParams;
  let activeTab: ProfileTab = "publications";
  if (tab === "projects" || tab === "drafts") activeTab = "projects";
  else if (tab === "about" || tab === "activity") activeTab = tab;

  const ctx = { userId: session.user.id, profileId: profile.id };
  const [projectsPage, postsPage, skills, postCount, followersCount, followsCount, spaces] =
    await Promise.all([
      listMyProjects(ctx, 50),
      loadAuthorPostsFeed(ctx, profile.id, { limit: 10 }),
      listOwnSkills(profile.id),
      countPostsByAuthor(profile.id),
      countProjectFollowersByAuthor(profile.id),
      countProjectFollowsByProfile(profile.id),
      listSpaceMembershipsForProfile(profile.id, 5),
    ]);

  const projects = projectsPage.edges.map((edge) => edge.node);
  const published = projects.filter((project) => project.status === "published");
  const drafts = projects.filter((project) => project.status === "draft");
  const avatarUrl = profile.avatarKey ? getPublicUrl(profile.avatarKey) : null;
  const firstName = profile.displayName.trim().split(/\s+/)[0] ?? profile.displayName;

  const author: AuthorSummary = {
    id: profile.id,
    username: profile.username,
    displayName: profile.displayName,
    avatarUrl,
  };

  const feedPosts = postsPage.edges.map((edge) => edge.post);
  const activities = buildProfileActivity({
    posts: feedPosts,
    projects,
    spaces,
    includeDrafts: true,
  });

  const tabs: ProfileTabItem[] = [
    { key: "publications", label: "Publications", count: postCount },
    { key: "projects", label: "Projets", count: projects.length },
    { key: "about", label: "À propos" },
    { key: "activity", label: "Activité" },
  ];

  const completion = (
    <ProfileCompletionCard
      avatarUrl={avatarUrl}
      bio={profile.bio}
      hasSkills={skills.length > 0}
      hasProjects={published.length > 0}
      hasPosts={postCount > 0}
    />
  );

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
              { label: "Projets", value: projects.length },
              { label: "Abonnés", value: followersCount },
              { label: "Abonnements", value: followsCount },
            ]}
            actions={
              <>
                <Button asChild variant="outline" className="min-h-11 rounded-full">
                  <Link href="/me/profile/edit">
                    <PencilLine aria-hidden="true" />
                    Modifier le profil
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="icon"
                  className="min-h-11 rounded-full"
                >
                  <Link href={`/u/${profile.username}`} aria-label="Voir mon profil public">
                    <ExternalLink aria-hidden="true" />
                  </Link>
                </Button>
              </>
            }
          />

          <ProfileTabs
            tabs={tabs}
            activeTab={activeTab}
            basePath="/me/profile"
            defaultTab="publications"
          />

          {activeTab === "publications" ? (
            <>
              <div className="lg:hidden">{completion}</div>
              <HomeComposer
                firstName={firstName}
                displayName={profile.displayName}
                avatarUrl={avatarUrl}
              />
              {feedPosts.length === 0 ? (
                <EmptyState
                  icon={PenLine}
                  title="Aucune publication pour l'instant"
                  description="Partage une activité pour lancer la conversation."
                  action={
                    <Button asChild>
                      <Link href="/posts/new">Créer une publication</Link>
                    </Button>
                  }
                />
              ) : (
                <div className="space-y-5">
                  {feedPosts.map((post) => (
                    <PostCard key={post.id} post={post} author={author} />
                  ))}
                  <div className="flex justify-center">
                    <Button asChild variant="ghost">
                      <Link href="/me/posts">Gérer mes publications</Link>
                    </Button>
                  </div>
                </div>
              )}
            </>
          ) : null}

          {activeTab === "projects" ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-muted-foreground text-sm">
                  {published.length} publié{published.length > 1 ? "s" : ""}
                  {drafts.length > 0
                    ? ` · ${drafts.length} brouillon${drafts.length > 1 ? "s" : ""}`
                    : ""}
                </p>
                <Button asChild size="sm" className="min-h-11 rounded-full">
                  <Link href="/me/projects/new">
                    <Plus aria-hidden="true" />
                    Nouveau projet
                  </Link>
                </Button>
              </div>
              <ProjectList projects={projects} />
            </div>
          ) : null}

          {activeTab === "about" ? (
            <div className="space-y-5">
              <ProfileAboutCard
                bio={profile.bio}
                schoolName={profile.schoolName}
                fieldOfStudy={profile.fieldOfStudy}
                createdAt={profile.createdAt}
                isOwn
              />
              <ProfileSkillsCard
                skills={skills}
                isOwn
                allHref="/me/profile?tab=about"
              />
            </div>
          ) : null}

          {activeTab === "activity" ? (
            <ProfileActivityCard
              items={activities}
              emptyText="Tes publications, projets et espaces rejoints apparaîtront ici."
            />
          ) : null}
        </div>

        <aside className="hidden lg:block" aria-label="Détails du profil">
          <div className="sticky top-6 space-y-5">
            {completion}
            {activeTab !== "about" ? (
              <>
                <ProfileAboutCard
                  bio={profile.bio}
                  schoolName={profile.schoolName}
                  fieldOfStudy={profile.fieldOfStudy}
                  createdAt={profile.createdAt}
                  isOwn
                />
                <ProfileSkillsCard
                  skills={skills}
                  isOwn
                  allHref="/me/profile?tab=about"
                />
              </>
            ) : null}
            {activeTab !== "activity" ? (
              <ProfileActivityCard
                items={activities}
                emptyText="Tes prochaines activités apparaîtront ici."
                limit={4}
                footerHref="/me/profile?tab=activity"
              />
            ) : null}
          </div>
        </aside>
      </div>
    </div>
  );
}

function ProjectList({ projects }: { projects: Project[] }) {
  if (projects.length === 0) {
    return (
      <EmptyState
        icon={FolderKanban}
        title="Aucun projet pour l'instant"
        description="Décris un projet réalisé pour prouver ce que tu sais faire."
        action={
          <Button asChild>
            <Link href="/me/projects/new">Créer un projet</Link>
          </Button>
        }
      />
    );
  }

  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {projects.map((project) => {
        const images =
          project.status === "published"
            ? galleryUrls(project.coverKey, project.imageKeys)
            : [];

        return (
          <li key={project.id}>
            <Card className="border-border/70 shadow-card hover:shadow-popover gap-0 overflow-hidden rounded-xl py-0 transition-[box-shadow,border-color] duration-[180ms] ease-out">
              {images.length > 0 ? (
                <ImageGallery
                  images={images}
                  href={`/projects/${project.id}`}
                  alt={`Aperçu de ${project.title}`}
                  className="rounded-none"
                  imageClassName="aspect-[16/9] max-h-56"
                />
              ) : null}
              <CardContent className="flex h-full flex-col gap-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-base leading-snug font-semibold tracking-tight">
                    <Link
                      href={`/me/projects/${project.id}/edit`}
                      className="hover:text-primary focus-visible:ring-ring rounded-sm underline-offset-4 outline-none transition-colors hover:underline focus-visible:ring-2"
                    >
                      {project.title}
                    </Link>
                  </h3>
                  <Badge variant={project.status === "published" ? "success" : "outline"}>
                    {project.status === "published" ? "Publié" : "Brouillon"}
                  </Badge>
                </div>
                <p className="text-muted-foreground line-clamp-2 text-sm leading-5">
                  {project.body.trim() || "Aucune description pour l'instant."}
                </p>
                <div className="text-muted-foreground flex flex-wrap items-center gap-2 text-xs">
                  <Badge variant="secondary">{PROJECT_TYPE_LABELS[project.type]}</Badge>
                  <span>Modifié le {formatDate(project.updatedAt)}</span>
                </div>
                <div className="border-border/70 mt-auto flex gap-2 border-t pt-3">
                  <Button asChild variant="outline" size="sm" className="min-h-11">
                    <Link href={`/me/projects/${project.id}/edit`}>Modifier</Link>
                  </Button>
                  {project.status === "published" ? (
                    <Button asChild variant="ghost" size="sm" className="min-h-11">
                      <Link href={`/projects/${project.id}`}>Voir</Link>
                    </Button>
                  ) : null}
                </div>
              </CardContent>
            </Card>
          </li>
        );
      })}
    </ul>
  );
}
