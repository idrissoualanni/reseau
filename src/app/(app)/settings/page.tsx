import type { Metadata } from "next";
import { PageShell } from "@/components/page-shell";
import { PageHeader } from "@/components/page-header";
import { ThemeSettings } from "@/components/settings/theme-settings";

export const metadata: Metadata = { title: "Paramètres" };
export const instant = false;

export default function SettingsPage() {
  return (
    <PageShell>
      <PageHeader
        title="Paramètres"
        description="Personnalise l'apparence de Clink sur cet appareil."
        className="mb-8"
      />

      <section aria-labelledby="appearance-title" className="space-y-4">
        <div className="space-y-1">
          <h2 id="appearance-title" className="text-base font-semibold">
            Apparence
          </h2>
          <p className="text-muted-foreground text-sm">
            Le choix est enregistré dans ce navigateur.
          </p>
        </div>
        <ThemeSettings />
      </section>
    </PageShell>
  );
}
