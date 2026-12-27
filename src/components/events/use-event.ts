"use client";

import { BookOpen, Bell, CalendarDays, Candy, Gamepad2, Gift, GraduationCap, Home, Library, Music, PartyPopper, Piano, Rocket, Snowflake, Sparkle, Sparkles, TreePine, Trophy, type LucideIcon } from "lucide-react";
import { resolveEvent, type EventId } from "@/lib/events";
import { useHydrated } from "@/lib/hooks";
import { useSettings } from "@/lib/store/settings";

export type NavKey = "home" | "learn" | "library" | "studio" | "games";

export function useEventTheme(): EventId {
  const choice = useSettings((s) => s.eventTheme);
  const ready = useHydrated();
  return ready ? resolveEvent(choice) : "classic";
}

interface EventLook {
  /** biểu tượng cạnh tên app */
  emblem: LucideIcon;
  nav: Record<NavKey, LucideIcon>;
  /** hạt rơi; không có thì không rơi */
  particle?: LucideIcon;
}

const BASE: Record<NavKey, LucideIcon> = { home: Home, learn: GraduationCap, library: Library, studio: Music, games: Gamepad2 };

export const EVENT_LOOKS: Record<EventId, EventLook> = {
  classic: { emblem: Piano, nav: BASE },
  noel: { emblem: Snowflake, particle: Snowflake, nav: { home: TreePine, learn: Gift, library: BookOpen, studio: Bell, games: Candy } },
  newyear: { emblem: PartyPopper, particle: Sparkle, nav: { home: PartyPopper, learn: Rocket, library: CalendarDays, studio: Sparkles, games: Trophy } },
};
