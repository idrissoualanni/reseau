"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronsUpDown,
  Compass,
  FolderKanban,
  Home,
  LogOut,
  MessagesSquare,
  PanelLeftClose,
  PanelLeftOpen,
  PenLine,
  Search,
  Settings,
  Shield,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import { ADMIN_NAV_ITEM } from "@/components/navigation";
import { signOutAction } from "@/lib/actions/auth";
import { Avatar } from "@/components/avatar";
import { Button } from "@/components/ui/button";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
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
  fieldOfStudy?: string | null;
};

type SidebarNavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  profileAlias?: boolean;
};

const MAIN_NAV: SidebarNavItem[] = [
  { href: "/", label: "Accueil", icon: Home },
  { href: "/me/projects", label: "Mes projets", icon: FolderKanban },
  { href: "/projects", label: "Catalogue", icon: Compass },
  { href: "/spaces", label: "Espaces", icon: Users },
  { href: "/messages", label: "Messagerie", icon: MessagesSquare },
  { href: "/search", label: "Recherche", icon: Search },
];

const SECONDARY_NAV: SidebarNavItem[] = [
  { href: "/settings", label: "Paramètres", icon: Settings },
  { href: "/me/posts", label: "Mes posts", icon: PenLine },
  {
    href: "/me/profile",
    label: "Mon profil",
    icon: UserRound,
    profileAlias: true,
  },
];

function SidebarCollapseButton() {
  const { state, toggleSidebar, isMobile, openMobile } = useSidebar();
  const collapsed = isMobile ? !openMobile : state === "collapsed";
  const label = collapsed ? "Déplier le menu" : "Replier le menu";

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      className="text-muted-foreground hover:bg-secondary hover:text-foreground size-9 rounded-lg"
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

function isActivePath(pathname: string, target: string): boolean {
  return target === "/" ? pathname === "/" : pathname.startsWith(target);
}

export function AppSidebar({ user, isAdmin = false }: { user: SidebarUser | null; isAdmin?: boolean }) {
  const pathname = usePathname();

  const navButtonClass =
    "text-muted-foreground hover:bg-secondary/70 hover:text-foreground data-[active=true]:bg-secondary data-[active=true]:text-primary relative min-h-12 gap-3.5 rounded-xl px-4 transition-colors duration-[180ms] ease-out data-[active=true]:font-semibold [&>svg]:size-5 data-[active=true]:[&>svg]:text-primary";

  const renderItem = ({ href, label, icon: Icon, profileAlias }: SidebarNavItem) => {
    const target = profileAlias && user ? `/u/${user.username}` : href;
    const active =
      isActivePath(pathname, target) || (profileAlias && pathname.startsWith("/me/profile"));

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
  };

  return (
    <Sidebar collapsible="icon" className="border-sidebar-border">
      <SidebarHeader className="flex-row items-center justify-between gap-2 px-5 pt-6 pb-5 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-2">
        <Link
          href="/"
          aria-label="Clink, accueil"
          className="focus-visible:ring-ring inline-flex items-center gap-3 rounded-lg outline-none focus-visible:ring-2"
        >
          <span className="bg-primary text-primary-foreground grid size-11 shrink-0 place-items-center rounded-xl text-2xl font-black">
            C
          </span>
          <span className="text-foreground text-2xl leading-none font-bold tracking-tight group-data-[collapsible=icon]:hidden">
            Clink
          </span>
        </Link>
        <div className="group-data-[collapsible=icon]:hidden">
          <SidebarCollapseButton />
        </div>
      </SidebarHeader>

      <SidebarContent className="px-3 py-2">
        <SidebarGroup className="px-0 py-0">
          <SidebarGroupContent>
            <SidebarMenu className="gap-1.5">{MAIN_NAV.map(renderItem)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup className="border-sidebar-border mt-4 border-t px-0 pt-4 pb-0">
          <SidebarGroupContent>
            <SidebarMenu className="gap-1.5">{SECONDARY_NAV.map(renderItem)}</SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {isAdmin ? (
          <SidebarGroup className="border-sidebar-border mt-4 border-t px-0 pt-4 pb-0">
            <SidebarGroupContent>
              <SidebarMenu className="gap-1.5">
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    isActive={pathname.startsWith(ADMIN_NAV_ITEM.href)}
                    tooltip={ADMIN_NAV_ITEM.label}
                    aria-current={pathname.startsWith(ADMIN_NAV_ITEM.href) ? "page" : undefined}
                    className={navButtonClass}
                  >
                    <Link href={ADMIN_NAV_ITEM.href}>
                      <Shield aria-hidden="true" />
                      <span>Administration</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ) : null}
      </SidebarContent>

      <SidebarFooter className="gap-2.5 p-3">
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <SidebarMenuButton
                  tooltip={user?.displayName ?? "Membre"}
                  className="data-[state=open]:bg-secondary hover:bg-secondary/70 border-sidebar-border bg-card shadow-card data-[state=open]:ring-sidebar-ring min-h-16 gap-3 rounded-xl border px-2.5 py-2 group-data-[collapsible=icon]:rounded-full group-data-[collapsible=icon]:p-1.5"
                >
                  <Avatar
                    name={user?.displayName ?? "Membre"}
                    src={user?.avatarUrl ?? null}
                    size="md"
                    className="size-11 shrink-0 text-sm group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:text-xs"
                  />
                  <span className="flex min-w-0 flex-1 flex-col text-left group-data-[collapsible=icon]:hidden">
                    <span className="truncate text-sm font-semibold">
                      {user?.displayName ?? "Membre"}
                    </span>
                    <span className="text-muted-foreground truncate text-xs">
                      {user?.fieldOfStudy ?? (user?.username ? `@${user.username}` : "Membre Clink")}
                    </span>
                  </span>
                  <ChevronsUpDown className="text-muted-foreground ml-auto size-4 group-data-[collapsible=icon]:hidden" />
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
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>

        <form action={signOutAction}>
          <button
            type="submit"
            className="border-sidebar-border bg-card text-foreground hover:bg-secondary focus-visible:ring-ring shadow-card inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border px-3 text-sm font-semibold transition-colors outline-none focus-visible:ring-2 group-data-[collapsible=icon]:px-0"
          >
            <LogOut className="size-4 shrink-0" aria-hidden="true" />
            <span className="group-data-[collapsible=icon]:hidden">Se déconnecter</span>
          </button>
        </form>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
