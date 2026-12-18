"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronsUpDown,
  Link2,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  UserRound,
} from "lucide-react";
import { NAV_ITEMS, ADMIN_NAV_ITEM } from "@/components/navigation";
import { signOutAction } from "@/lib/actions/auth";
import { Avatar } from "@/components/avatar";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export type SidebarUser = {
  username: string;
  displayName: string;
  avatarUrl: string | null;
  email?: string;
};

// Repli/dépli de la sidebar (icône explicite demandée en revue UI).
function SidebarCollapseButton() {
  const { state, toggleSidebar, isMobile, openMobile } = useSidebar();
  const collapsed = isMobile ? !openMobile : state === "collapsed";
  const label = collapsed ? "Déplier le menu" : "Replier le menu";

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="text-muted-foreground hover:text-foreground"
      onClick={toggleSidebar}
      aria-label={label}
      title={label}
    >
      {collapsed ? (
        <PanelLeftOpen className="size-4" aria-hidden="true" />
      ) : (
        <PanelLeftClose className="size-4" aria-hidden="true" />
      )}
    </Button>
  );
}

const EXPLORE_HREFS = new Set(["/", "/projects", "/messages", "/spaces", "/search"]);

const NAV_GROUPS = [
  { label: "Explorer", items: NAV_ITEMS.filter((item) => EXPLORE_HREFS.has(item.href)) },
  { label: "Mon espace", items: NAV_ITEMS.filter((item) => !EXPLORE_HREFS.has(item.href)) },
];

export function AppSidebar({ user, isAdmin = false }: { user: SidebarUser | null; isAdmin?: boolean }) {
  const pathname = usePathname();

  const navButtonClass =
    "text-muted-foreground hover:text-sidebar-foreground data-[active=true]:bg-sidebar-accent data-[active=true]:text-primary min-h-11 gap-3 rounded-md px-3 data-[active=true]:font-semibold [&>svg]:size-5";

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="flex-row items-center justify-between gap-2 px-4 pt-5 pb-3 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-2">
        <Link
          href="/"
          aria-label="Clink, accueil"
          className="focus-visible:ring-ring inline-flex items-center gap-2.5 rounded-sm outline-none focus-visible:ring-2"
        >
          <span className="bg-primary text-primary-foreground grid size-8 shrink-0 place-items-center rounded-sm">
            <Link2 className="size-4" aria-hidden="true" />
          </span>
          <span className="text-foreground text-lg font-bold tracking-tight group-data-[collapsible=icon]:hidden">
            Clink
          </span>
        </Link>
        <div className="group-data-[collapsible=icon]:hidden">
          <SidebarCollapseButton />
        </div>
      </SidebarHeader>
      <SidebarContent>
        {NAV_GROUPS.map((group) => (
          <SidebarGroup key={group.label} className="px-3 py-2">
            <SidebarGroupLabel className="text-muted-foreground px-3">{group.label}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-0.5">
                {group.items.map(({ href, label, icon: Icon }) => {
                  const target = href === "/me/profile" && user ? `/u/${user.username}` : href;
                  const active = target === "/" ? pathname === "/" : pathname.startsWith(target);
                  return (
                    <SidebarMenuItem key={href}>
                      <SidebarMenuButton
                        asChild
                        isActive={active}
                        tooltip={label}
                        aria-current={active ? "page" : undefined}
                        className={navButtonClass}
                      >
                        <Link href={target}>
                          <Icon />
                          <span>{label}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
        {isAdmin ? (
          <SidebarGroup className="px-3 py-2">
            <SidebarGroupLabel className="text-muted-foreground px-3">Administration</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className="gap-0.5">
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname.startsWith(ADMIN_NAV_ITEM.href)}
                    tooltip={ADMIN_NAV_ITEM.label}
                    aria-current={pathname.startsWith(ADMIN_NAV_ITEM.href) ? "page" : undefined}
                    className={navButtonClass}
                  >
                    <Link href={ADMIN_NAV_ITEM.href}>
                      <ADMIN_NAV_ITEM.icon />
                      <span>{ADMIN_NAV_ITEM.label}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ) : null}
      </SidebarContent>
      <SidebarFooter className="border-sidebar-border border-t p-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  tooltip={user?.displayName ?? "Membre"}
                  className="data-[state=open]:bg-sidebar-accent min-h-13 gap-2.5 rounded-md px-2 py-1.5"
                >
                  <Avatar
                    name={user?.displayName ?? "Membre"}
                    src={user?.avatarUrl ?? null}
                    size="md"
                    className="size-10 text-sm group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:text-xs"
                  />
                  <span className="flex min-w-0 flex-1 flex-col text-left">
                    <span className="truncate text-sm font-medium">{user?.displayName ?? "Membre"}</span>
                    {user?.email ? (
                      <span className="text-muted-foreground truncate text-xs">{user.email}</span>
                    ) : null}
                  </span>
                  <ChevronsUpDown className="text-muted-foreground ml-auto size-4" />
                </SidebarMenuButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-(--radix-dropdown-menu-trigger-width) min-w-56">
                <DropdownMenuLabel className="truncate">{user?.email ?? user?.displayName ?? "Membre"}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href={user ? `/u/${user.username}` : "/me/profile"}>
                    <UserRound />
                    Mon profil
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/settings">
                    <Settings />
                    Paramètres
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem variant="destructive" asChild>
                  <form action={signOutAction}>
                    <button type="submit" className="flex w-full items-center gap-2">
                      <LogOut />
                      Se déconnecter
                    </button>
                  </form>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}