"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { BarChart3, PanelLeftClose, PanelLeftOpen, Piano, Settings, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import { hydrateStores, useHydrated } from "@/lib/hooks";
import { useMidi } from "@/lib/input/midi";
import { useSettings } from "@/lib/store/settings";
import { useWindows, type WindowId } from "@/lib/store/windows";
import { holdWakeLock } from "@/lib/wake-lock";
import { EVENT_NAMES } from "@/lib/events";
import { AppWindow } from "@/components/app/app-window";
import { UpdatePopups } from "@/components/app/update-popups";
import { EventParticles } from "@/components/events/event-effects";
import { EVENT_LOOKS, useEventTheme, type NavKey } from "@/components/events/use-event";
import { ProgressPanel } from "@/components/panels/progress-panel";
import { SettingsPanel } from "@/components/panels/settings-panel";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { InputBridge } from "@/components/input-bridge";
import { MidiPanel } from "@/components/midi-panel";
import { FocusEscape } from "@/components/piano/focus-escape";
import { SoundPanel } from "@/components/piano/sound-panel";
import { BASE_PATH } from "@/lib/base-path";
import { APP_VERSION } from "@/lib/store/updates";

const NAV: { key: NavKey; href: string; label: string; also?: string[] }[] = [
  { key: "home", href: "/", label: "Trang chủ" },
  { key: "learn", href: "/learn", label: "Học", also: ["/reading"] },
  { key: "library", href: "/library", label: "Thư viện" },
  { key: "studio", href: "/studio", label: "Studio" },
  { key: "games", href: "/games", label: "Trò chơi" },
];

const WINDOWS: Record<WindowId, { title: string; icon: typeof Piano }> = {
  midi: { title: "Kết nối đàn", icon: Piano },
  piano: { title: "Âm thanh đàn", icon: SlidersHorizontal },
  progress: { title: "Tiến độ", icon: BarChart3 },
  settings: { title: "Cài đặt", icon: Settings },
};

export function MidiChip({ className }: { className?: string }) {
  const show = useWindows((s) => s.show);
  const { inputs, status } = useMidi();
  const connected = inputs.length > 0;
  return (
    <Button variant={connected ? "secondary" : "outline"} size="sm" className={cn("gap-2", className)} onClick={() => show("midi")}>
      <span className={cn("size-2 rounded-full", connected ? "bg-good" : status === "denied" ? "bg-bad" : "bg-muted-foreground/50")} />
      <Piano className="size-4" />
      <span className="max-w-40 truncate">{connected ? inputs[0].name : "Kết nối đàn"}</span>
    </Button>
  );
}

function useTheme() {
  const theme = useSettings((s) => s.theme);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const dark = theme === "dark" || (theme === "system" && mq.matches);
      document.documentElement.classList.toggle("dark", dark);
    };
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, [theme]);
}

function Windows() {
  const { open, show } = useWindows();
  const pathname = usePathname();
  // bấm liên kết trong cửa sổ thì đóng cửa sổ
  useEffect(() => show(null), [pathname, show]);
  if (!open) return null;
  const { title, icon: Icon } = WINDOWS[open];
  return (
    <AppWindow key={open} title={title} icon={<Icon className="size-4" />} onClose={() => show(null)}>
      {open === "progress" ? <ProgressPanel /> : open === "settings" ? <SettingsPanel /> : open === "piano" ? <SoundPanel /> : <div className="p-4"><MidiPanel /></div>}
    </AppWindow>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? "/";
  const ready = useHydrated();
  const event = useEventTheme();
  const look = EVENT_LOOKS[event];
  const collapsed = useSettings((s) => s.sidebarCollapsed);
  const setSettings = useSettings((s) => s.set);
  const show = useWindows((s) => s.show);
  useTheme();
  const keepAwake = useSettings((s) => s.keepAwake);

  // chờ nạp cài đặt để không xin khoá khi người dùng đã tắt
  useEffect(() => (ready && keepAwake ? holdWakeLock() : undefined), [ready, keepAwake]);

  useEffect(() => {
    document.documentElement.dataset.event = event;
  }, [event]);

  useEffect(() => {
    hydrateStores();
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register(`${BASE_PATH}/sw.js`).catch(() => {});
    }
  }, []);

  const immersive = pathname.startsWith("/practice");
  const active = (n: (typeof NAV)[number]) =>
    n.href === "/" ? pathname === "/" : [n.href, ...(n.also ?? [])].some((h) => pathname.startsWith(h));
  const Emblem = look.emblem;
  const tool = (id: WindowId) => {
    const { title, icon: Icon } = WINDOWS[id];
    return (
      <Button
        key={id}
        variant="ghost"
        className={cn("h-11 justify-start gap-3 px-3", collapsed && "justify-center px-0")}
        onClick={() => show(id)}
        aria-label={title}
        title={collapsed ? title : undefined}
      >
        <Icon className="size-5" />
        {!collapsed ? title : null}
      </Button>
    );
  };

  return (
    <div className="flex min-h-dvh">
      <InputBridge />
      <FocusEscape />
      {!immersive ? (
        <aside
          className={cn(
            "app-sidebar sticky top-0 hidden h-dvh shrink-0 flex-col gap-1 overflow-y-auto border-r bg-card p-3 lg:flex",
            collapsed ? "w-[4.5rem]" : "w-56",
          )}
        >
          <Link href="/" className={cn("mb-3 flex items-center gap-2 px-2 py-1 font-display text-xl font-extrabold", collapsed && "justify-center px-0")}>
            <Emblem className="event-emblem size-6 shrink-0" />
            {!collapsed ? "Piano Học" : <span className="sr-only">Piano Học</span>}
          </Link>
          <nav aria-label="Điều hướng chính" className="flex flex-col gap-1">
            {NAV.map((n) => {
              const Icon = look.nav[n.key];
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  aria-current={active(n) ? "page" : undefined}
                  title={collapsed ? n.label : undefined}
                  className={cn(
                    "flex h-11 items-center gap-3 rounded-md px-3 text-sm font-medium hover:bg-accent",
                    collapsed && "justify-center px-0",
                    active(n) && "bg-primary text-primary-foreground hover:bg-primary",
                  )}
                >
                  <Icon className="size-5 shrink-0" />
                  <span className={cn(collapsed && "sr-only")}>{n.label}</span>
                </Link>
              );
            })}
          </nav>
          <div className="mt-auto flex flex-col gap-1 pt-3">
            {tool("midi")}
            {tool("piano")}
            {tool("progress")}
            {tool("settings")}
            <Button
              variant="ghost"
              className={cn("h-9 justify-start gap-3 px-3 text-muted-foreground", collapsed && "justify-center px-0")}
              onClick={() => setSettings({ sidebarCollapsed: !collapsed })}
              aria-label={collapsed ? "Mở rộng menu" : "Thu gọn menu"}
            >
              {collapsed ? <PanelLeftOpen className="size-5" /> : <PanelLeftClose className="size-5" />}
              {!collapsed ? "Thu gọn" : null}
            </Button>
            {!collapsed ? (
              <p className="px-3 text-xs text-muted-foreground">
                {event !== "classic" ? `${EVENT_NAMES[event]} · ` : ""}v{APP_VERSION}
              </p>
            ) : null}
          </div>
        </aside>
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col">
        {!immersive ? (
          <>
            <header className="sticky top-0 z-30 flex items-center gap-1 border-b bg-background px-3 py-2 lg:hidden">
              <Link href="/" className="mr-auto flex items-center gap-2 font-display text-lg font-extrabold">
                <Emblem className="event-emblem size-5" />
                Piano Học
              </Link>
              <MidiChip />
              {(["piano", "progress", "settings"] as const).map((id) => {
                const { title, icon: Icon } = WINDOWS[id];
                return (
                  <Button key={id} variant="ghost" size="icon" onClick={() => show(id)} aria-label={title}>
                    <Icon className="size-5" />
                  </Button>
                );
              })}
            </header>
            <div aria-hidden="true" className="event-garland" />
          </>
        ) : null}
        <main className={cn("flex-1", !immersive && "pb-20 lg:pb-0")} data-ready={ready}>
          {children}
        </main>
        {!immersive ? (
          <nav aria-label="Điều hướng chính" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t bg-background/95 backdrop-blur lg:hidden">
            {NAV.map((n) => {
              const Icon = look.nav[n.key];
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  aria-current={active(n) ? "page" : undefined}
                  className={cn(
                    "flex flex-col items-center gap-0.5 py-2 text-[11px] text-muted-foreground",
                    active(n) && "font-semibold text-foreground underline underline-offset-4",
                  )}
                >
                  <Icon className="size-5" />
                  {n.label}
                </Link>
              );
            })}
          </nav>
        ) : null}
      </div>
      {!immersive ? <EventParticles /> : null}
      <Windows />
      <UpdatePopups />
      <Toaster richColors position="top-center" />
    </div>
  );
}
