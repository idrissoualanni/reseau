import { BookOpen, GraduationCap } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { Card, CardContent } from "@/components/ui/card";
import type { ReactNode } from "react";

export type ProfileStat = {
  label: string;
  value: number;
};

type ProfileHeaderProps = {
  displayName: string;
  username: string;
  avatarUrl: string | null;
  bio: string | null;
  schoolName: string | null;
  fieldOfStudy: string | null;
  stats: ProfileStat[];
  actions: ReactNode;
};

export function ProfileHeader({
  displayName,
  username,
  avatarUrl,
  bio,
  schoolName,
  fieldOfStudy,
  stats,
  actions,
}: ProfileHeaderProps) {
  return (
    <Card className="border-border/70 shadow-card gap-0 overflow-hidden rounded-xl py-0">
      <div className="relative h-36 overflow-hidden bg-linear-to-br from-primary-active via-primary to-primary-hover sm:h-44">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 right-16 size-52 rounded-full bg-card/10 blur-2xl"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/4 size-44 rounded-full bg-card/10 blur-xl"
        />
      </div>

      <CardContent className="px-5 pb-5 sm:px-7 sm:pb-6">
        <div className="-mt-12 flex flex-col gap-4 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-end sm:gap-4">
            <Avatar
              name={displayName}
              src={avatarUrl}
              size="lg"
              className="border-card bg-card shadow-card size-24 shrink-0 rounded-full border-4 text-2xl sm:size-28"
            />
            <div className="min-w-0 sm:pb-1">
              <h1 className="text-2xl leading-tight font-bold tracking-tight break-words sm:text-3xl">
                {displayName}
              </h1>
              <p className="text-muted-foreground text-sm">@{username}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">{actions}</div>
        </div>

        {bio ? (
          <p className="text-foreground/90 mt-4 max-w-2xl text-sm leading-6 whitespace-pre-wrap">
            {bio}
          </p>
        ) : null}

        {schoolName || fieldOfStudy ? (
          <div className="text-muted-foreground mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm">
            {schoolName ? (
              <span className="inline-flex min-w-0 items-center gap-1.5">
                <GraduationCap className="size-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{schoolName}</span>
              </span>
            ) : null}
            {fieldOfStudy ? (
              <span className="inline-flex min-w-0 items-center gap-1.5">
                <BookOpen className="size-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{fieldOfStudy}</span>
              </span>
            ) : null}
          </div>
        ) : null}

        <dl className="border-border/70 mt-5 grid grid-cols-2 gap-3 border-t pt-4 sm:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col">
              <dt className="text-muted-foreground order-2 text-xs sm:text-sm">{stat.label}</dt>
              <dd className="text-foreground order-1 text-xl font-bold tracking-tight tabular-nums">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}
