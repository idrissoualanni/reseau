"use client";

import { CircleAlert, RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";

type ErrorStateProps = {
  title?: string;
  description?: string;
  onRetry?: () => void;
};

// État d'erreur obligatoire (design system §7) : cause claire, issue
// actionnable (« Réessayer »), jamais de code technique ni de message générique.
export function ErrorState({
  title = "Impossible de charger cette page",
  description = "Vérifie ta connexion puis réessaie.",
  onRetry,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="border-destructive/30 bg-card shadow-card flex flex-col items-center gap-4 rounded-lg border px-6 py-12 text-center"
    >
      <span className="bg-destructive/10 text-danger-strong flex size-14 items-center justify-center rounded-xl">
        <CircleAlert className="size-6" aria-hidden />
      </span>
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
      {onRetry ? (
        <Button variant="outline" onClick={onRetry}>
          <RotateCw aria-hidden />
          Réessayer
        </Button>
      ) : null}
    </div>
  );
}
