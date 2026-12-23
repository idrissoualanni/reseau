import Link from "next/link";
import { cn } from "@/lib/utils";

export type ProfileTab = "publications" | "projects" | "about" | "activity";

export type ProfileTabItem = {
  key: ProfileTab;
  label: string;
  count?: number;
};

type ProfileTabsProps = {
  tabs: ProfileTabItem[];
  activeTab: ProfileTab;
  basePath: string;
  defaultTab: ProfileTab;
};

export function ProfileTabs({
  tabs,
  activeTab,
  basePath,
  defaultTab,
}: ProfileTabsProps) {
  return (
    <nav
      aria-label="Sections du profil"
      className="border-border/70 flex gap-1 overflow-x-auto border-b"
    >
      {tabs.map((item) => {
        const active = activeTab === item.key;
        const href =
          item.key === defaultTab ? basePath : `${basePath}?tab=${item.key}`;

        return (
          <Link
            key={item.key}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "focus-visible:ring-ring relative inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-t-lg px-3.5 text-sm font-medium outline-none transition-colors duration-[180ms] ease-out focus-visible:ring-2 sm:px-4",
              active
                ? "text-primary after:bg-primary after:absolute after:inset-x-3 after:-bottom-px after:h-0.5 after:rounded-full"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary/60",
            )}
          >
            {item.label}
            {typeof item.count === "number" ? (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-xs tabular-nums",
                  active
                    ? "bg-primary/10 text-primary"
                    : "bg-secondary text-muted-foreground",
                )}
              >
                {item.count}
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
