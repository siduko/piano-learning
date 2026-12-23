import { Suspense } from "react";
import { StudioView } from "@/components/studio/studio-view";

export const metadata = { title: "Studio sáng tác" };

export default function StudioPage() {
  return (
    <Suspense fallback={<p className="p-8 text-muted-foreground">Đang tải…</p>}>
      <StudioView />
    </Suspense>
  );
}
