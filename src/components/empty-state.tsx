import type * as React from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type EmptyStateProps = {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
};

// État vide obligatoire (design system §7) : dire ce qui apparaîtrait ici,
// pourquoi c'est vide et proposer l'action suivante, sans données fictives.
export function EmptyState({ icon: Icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "border-border bg-card shadow-card flex flex-col items-center gap-4 rounded-lg border px-6 py-12 text-center sm:py-14",
        className,
      )}
    >
      {Icon ? (
        <span className="bg-secondary text-primary ring-border flex size-14 items-center justify-center rounded-xl ring-1">
          <Icon className="size-6" aria-hidden />
        </span>
      ) : null}
      <div className="space-y-1.5">
        <h2 className="text-foreground text-lg leading-6 font-semibold tracking-tight">
          {title}
        </h2>
        {description ? (
          <p className="text-muted-foreground mx-auto max-w-sm text-sm leading-5">
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="pt-1">{action}</div> : null}
    </div>
  );
}
