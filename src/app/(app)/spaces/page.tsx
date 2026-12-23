import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight, Building2, GraduationCap, Hash, Users } from "lucide-react";
import { listPublicSpacesUseCase } from "@/lib/admin";
import { requireSession } from "@/lib/auth";
import { getOwnProfile } from "@/lib/profile";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/page-header";
import { PageShell } from "@/components/page-shell";
import type { Space } from "@/lib/types";

export const instant = false;

const TYPE_META: Record<string, { label: string; icon: typeof Users }> = {
  university: { label: "Université", icon: GraduationCap },
  department: { label: "Filière", icon: Building2 },
  theme: { label: "Thème", icon: Hash },
};

function SpaceTypeMeta(space: Space) {
  return TYPE_META[space.type] ?? { label: space.type, icon: Users };
}

// Liste des espaces publics (F15) : point d'entrée pour découvrir et rejoindre.
// La session (cookies) est lue à chaque requête.
export default async function SpacesPage() {
  const session = await requireSession();
  const profile = await getOwnProfile(session.user.id);
  if (!profile) redirect("/onboarding/profile");

  const spaces = await listPublicSpacesUseCase();

  return (
    <PageShell width="feed">
      <div className="space-y-6">
        <PageHeader
          eyebrow="Explorer"
          title="Espaces"
          description="Rejoins l'université, la filière ou le thème qui te correspond et retrouve les personnes qui partagent tes centres d'intérêt."
        />

        {spaces.length === 0 ? (
          <EmptyState
            icon={Users}
            title="Aucun espace pour l'instant"
            description="Les espaces apparaîtront ici dès qu'un administrateur en créera un."
          />
        ) : (
          <ul className="clink-stagger flex flex-col gap-3">
            {spaces.map((space) => {
              const meta = SpaceTypeMeta(space);
              const Icon = meta.icon;
              return (
                <li key={space.id}>
                  <Card className="group border-border hover:border-primary/40 hover:shadow-popover gap-0 rounded-lg py-0 transition-[border-color,box-shadow] duration-[180ms] ease-out">
                    <CardContent className="flex items-start gap-4 p-4">
                      <span className="bg-secondary text-primary grid size-11 shrink-0 place-items-center rounded-xl">
                        <Icon className="size-5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-base leading-snug font-semibold tracking-tight">
                            <Link
                              href={`/spaces/${space.slug}`}
                              className="hover:text-primary focus-visible:ring-ring rounded-sm outline-none transition-colors focus-visible:ring-2"
                            >
                              {space.name}
                            </Link>
                          </h2>
                          <Badge variant="secondary">{meta.label}</Badge>
                          {space.visibility === "private" ? (
                            <Badge variant="outline">Privé</Badge>
                          ) : null}
                        </div>
                        {space.description ? (
                          <p className="text-muted-foreground line-clamp-2 text-sm leading-5">
                            {space.description}
                          </p>
                        ) : null}
                        <Link
                          href={`/spaces/${space.slug}`}
                          className="text-primary focus-visible:ring-ring inline-flex items-center gap-1 rounded-sm text-sm font-medium outline-none hover:underline hover:underline-offset-4 focus-visible:ring-2"
                        >
                          Ouvrir l&apos;espace
                          <ArrowRight
                            className="size-4 transition-transform duration-[180ms] ease-out group-hover:translate-x-0.5"
                            aria-hidden="true"
                          />
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </PageShell>
  );
}
