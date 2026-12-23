import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireSession } from "@/lib/auth";
import { getOwnProfile } from "@/lib/profile";
import { PageShell } from "@/components/page-shell";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { PostComposer } from "@/components/posts/post-composer";

export const metadata: Metadata = { title: "Nouveau post" };

// Session (cookies) : route bloquante assumée (cacheComponents).
export const instant = false;

// Page dédiée de composition d'un post (F11) : pas de fil autour, l'attention
// reste sur le contenu.
export default async function NewPostPage() {
  const session = await requireSession();
  const profile = await getOwnProfile(session.user.id);
  if (!profile) redirect("/onboarding/profile");

  return (
    <PageShell width="feed" className="space-y-6">
      <PageHeader
        eyebrow="Fil"
        title="Nouveau post"
        description="Partage une activité, une découverte ou une question avec la communauté."
        actions={
          <Link
            href="/"
            className="text-muted-foreground hover:text-foreground hover:bg-secondary focus-visible:ring-ring inline-flex h-11 items-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors outline-none focus-visible:ring-2"
          >
            <ArrowLeft className="size-4" aria-hidden />
            Retour au fil
          </Link>
        }
      />

      <Card className="py-0">
        <CardContent className="p-4 sm:p-6">
          <PostComposer />
        </CardContent>
      </Card>
    </PageShell>
  );
}
