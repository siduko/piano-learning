"use client";

import { Check } from "lucide-react";
import { RadioGroup } from "radix-ui";
import { EVENT_LOOKS } from "@/components/events/use-event";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EVENT_COLORS, EVENT_IDS, EVENT_NAMES, LATEST_EVENT, resolveEvent, type EventId } from "@/lib/events";
import { useSettings } from "@/lib/store/settings";

/** Mọi theme đã phát hành, mới nhất đứng đầu, kèm xem trước biểu tượng và màu. */
export function ThemePicker() {
  const choice = useSettings((s) => s.eventTheme);
  const set = useSettings((s) => s.set);
  return (
    <Card>
      <CardHeader>
        <CardTitle>Theme sự kiện</CardTitle>
        <CardDescription>Đổi biểu tượng, viền và hiệu ứng. Khi có theme mới, ứng dụng chuyển sang một lần; bạn chọn lại theme cũ lúc nào cũng được.</CardDescription>
      </CardHeader>
      <CardContent>
        <RadioGroup.Root
          aria-label="Theme sự kiện"
          value={resolveEvent(choice)}
          onValueChange={(v) => set({ eventTheme: v as EventId })}
          className="grid gap-3 sm:grid-cols-2"
        >
          {[...EVENT_IDS].reverse().map((id) => {
            const look = EVENT_LOOKS[id];
            return (
              <RadioGroup.Item
                key={id}
                value={id}
                className="space-y-3 rounded-lg border-2 p-4 text-left data-[state=checked]:border-foreground"
              >
                <span className="flex items-center gap-2 font-semibold">
                  <look.emblem className="size-5" />
                  {EVENT_NAMES[id]}
                  {id === LATEST_EVENT ? <Badge variant="secondary">Mới</Badge> : null}
                  <RadioGroup.Indicator className="ml-auto">
                    <Check className="size-5" />
                  </RadioGroup.Indicator>
                </span>
                <span className="flex gap-2 text-muted-foreground" aria-hidden="true">
                  {Object.values(look.nav).map((Icon, i) => (
                    <Icon key={i} className="size-4" />
                  ))}
                </span>
                <span className="flex gap-1" aria-hidden="true">
                  {EVENT_COLORS[id].map((c) => (
                    <span key={c} className="h-2 flex-1 rounded-full" style={{ background: c }} />
                  ))}
                </span>
              </RadioGroup.Item>
            );
          })}
        </RadioGroup.Root>
      </CardContent>
    </Card>
  );
}
