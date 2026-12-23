"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Lock, Search } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import type { ConversationDto } from "@/components/messages/types";

export function relativeTime(value: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  const diff = Date.now() - date.getTime();
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return "à l'instant";
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} h`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} j`;
  return date.toLocaleDateString("fr-FR", { day: "2-digit", month: "short" });
}

export function otherParticipant(conversation: ConversationDto, currentProfileId: string) {
  return (
    conversation.participants.find((participant) => participant.id !== currentProfileId) ??
    conversation.participants[0]
  );
}

// Corps du sélecteur de conversation : recherche + liste. Affiché dans le
// panneau déroulant de `ConversationSwitcher`.
export function ConversationList({
  conversations,
  currentProfileId,
  activeId,
  loading,
  previews,
  onSelect,
}: {
  conversations: ConversationDto[];
  currentProfileId: string;
  activeId: string | null;
  loading: boolean;
  previews: Record<string, string>;
  onSelect: (id: string) => void;
}) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return conversations;
    return conversations.filter((conversation) => {
      const other = otherParticipant(conversation, currentProfileId);
      return (
        other.displayName.toLowerCase().includes(needle) ||
        other.username.toLowerCase().includes(needle)
      );
    });
  }, [conversations, currentProfileId, query]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="relative shrink-0 border-b p-2">
        <Search
          className="text-muted-foreground pointer-events-none absolute top-1/2 left-5 size-4 -translate-y-1/2"
          aria-hidden="true"
        />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Rechercher un contact"
          className="bg-secondary h-11 rounded-lg border-0 pl-9 shadow-none"
          aria-label="Rechercher un contact"
        />
      </div>

      <div className="border-border/70 min-h-0 flex-1 overflow-y-auto overscroll-contain p-2">
        {loading && conversations.length === 0 ? (
          <div className="space-y-3 p-2">
            {[0, 1, 2, 3].map((index) => (
              <div key={index} className="flex items-center gap-3">
                <Skeleton className="size-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-3 w-1/2" />
                  <Skeleton className="h-3 w-3/4" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="space-y-2 p-4 text-center">
            <p className="text-muted-foreground text-sm">
              {conversations.length === 0
                ? "Aucun contact pour le moment."
                : "Aucun contact ne correspond."}
            </p>
            {conversations.length === 0 ? <MessagesEmptyLink /> : null}
          </div>
        ) : (
          <ul aria-label="Contacts" className="space-y-0.5">
            {filtered.map((conversation) => {
              const other = otherParticipant(conversation, currentProfileId);
              const active = conversation.id === activeId;
              return (
                <li key={conversation.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(conversation.id)}
                    aria-current={active ? "true" : undefined}
                    className={cn(
                      "hover:bg-secondary focus-visible:ring-ring flex min-h-11 w-full items-center gap-3 rounded-lg px-2.5 py-1.5 text-left transition-colors duration-[180ms] ease-out outline-none focus-visible:ring-2",
                      active && "bg-secondary",
                    )}
                  >
                    <Avatar
                      name={other.displayName}
                      src={other.avatarUrl}
                      size="md"
                      className="size-10"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2">
                        <span
                          className={cn(
                            "truncate text-sm font-medium",
                            active && "text-primary font-semibold",
                          )}
                        >
                          {other.displayName}
                        </span>
                        <span className="text-muted-foreground shrink-0 text-xs">
                          {relativeTime(conversation.lastMessageAt)}
                        </span>
                      </span>
                      <span className="text-muted-foreground flex items-center gap-1.5 text-xs">
                        <Lock className="size-3 shrink-0" aria-hidden="true" />
                        <span className="truncate">
                          {conversation.lastMessage
                            ? previews[conversation.id]
                              ? `${
                                  conversation.lastMessage.senderId === currentProfileId
                                    ? "Vous : "
                                    : ""
                                }${previews[conversation.id]}`
                              : "Message chiffré"
                            : "Démarrer la discussion"}
                        </span>
                      </span>
                    </span>
                    {conversation.unreadCount > 0 ? (
                      <span className="bg-primary text-primary-foreground inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-xs font-semibold">
                        {conversation.unreadCount > 99 ? "99+" : conversation.unreadCount}
                      </span>
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

export function MessagesEmptyLink() {
  return (
    <Link
      href="/search"
      className="text-primary focus-visible:ring-ring inline-flex min-h-11 items-center rounded-sm text-sm font-medium underline-offset-4 outline-none hover:underline focus-visible:ring-2"
    >
      Trouver un profil
    </Link>
  );
}
