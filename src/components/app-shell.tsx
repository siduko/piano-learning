"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BarChart3, GraduationCap, Home, Library, Music2, Piano, Settings, Eye } from "lucide-react";
import { cn } from "@/lib/utils";
import { hydrateStores, useHydrated } from "@/lib/hooks";
import { useMidi } from "@/lib/input/midi";
import { useSettings } from "@/lib/store/settings";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Toaster } from "@/components/ui/sonner";
import { InputBridge } from "@/components/input-bridge";
import { MidiPanel } from "@/components/midi-panel";
import { BASE_PATH } from "@/lib/base-path";

const NAV = [
  { href: "/", label: "Trang chủ", icon: Home },
  { href: "/learn", label: "Lộ trình", icon: GraduationCap },
  { href: "/reading", label: "Đọc nhạc", icon: Eye },
  { href: "/library", label: "Thư viện", icon: Library },
  { href: "/progress", label: "Tiến độ", icon: BarChart3 },
  { href: "/settings", label: "Cài đặt", icon: Settings },
];

export function MidiChip({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const { inputs, status } = useMidi();
  const connected = inputs.length > 0;
  return (
    <>
      <Button
        variant={connected ? "secondary" : "outline"}
        size="sm"
        className={cn("gap-2", className)}
        onClick={() => setOpen(true)}
      >
        <span className={cn("size-2 rounded-full", connected ? "bg-good" : status === "denied" ? "bg-bad" : "bg-muted-foreground/50")} />
        <Piano className="size-4" />
        <span className="max-w-40 truncate">{connected ? inputs[0].name : "Kết nối đàn"}</span>
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Kết nối đàn piano (MIDI)</DialogTitle>
          </DialogHeader>
          <MidiPanel />
        </DialogContent>
      </Dialog>
    </>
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

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? "/";
  const ready = useHydrated();
  useTheme();

  useEffect(() => {
    hydrateStores();
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register(`${BASE_PATH}/sw.js`).catch(() => {});
    }
  }, []);

  const immersive = pathname.startsWith("/practice");
  const active = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <div className="flex min-h-dvh">
      <InputBridge />
      {!immersive ? (
        <aside className="sticky top-0 hidden h-dvh w-56 shrink-0 flex-col border-r bg-sidebar p-4 lg:flex">
          <Link href="/" className="mb-6 flex items-center gap-2 px-2 text-lg font-semibold">
            <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
              <Music2 className="size-5" />
            </span>
            Piano Học
          </Link>
          <nav className="flex flex-1 flex-col gap-1">
            {NAV.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-accent",
                  active(href) && "bg-accent text-accent-foreground",
                )}
              >
                <Icon className="size-4" />
                {label}
              </Link>
            ))}
          </nav>
          <MidiChip className="w-full justify-start" />
        </aside>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        {!immersive ? (
          <header className="sticky top-0 z-30 flex items-center justify-between border-b bg-background/85 px-4 py-2 backdrop-blur lg:hidden">
            <Link href="/" className="flex items-center gap-2 font-semibold">
              <span className="grid size-7 place-items-center rounded-md bg-primary text-primary-foreground">
                <Music2 className="size-4" />
              </span>
              Piano Học
            </Link>
            <MidiChip />
          </header>
        ) : null}
        <main className={cn("flex-1", !immersive && "pb-20 lg:pb-0")} data-ready={ready}>
          {children}
        </main>
        {!immersive ? (
          <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-6 border-t bg-background/95 backdrop-blur lg:hidden">
            {NAV.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex flex-col items-center gap-0.5 py-2 text-[11px] text-muted-foreground",
                  active(href) && "text-primary",
                )}
              >
                <Icon className="size-5" />
                {label}
              </Link>
            ))}
          </nav>
        ) : null}
      </div>
      <Toaster richColors position="top-center" />
    </div>
  );
}
