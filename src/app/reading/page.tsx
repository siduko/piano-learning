"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Dices } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Segmented } from "@/components/segmented";
import { keyNameVi } from "@/lib/music/theory";

const LEVELS = [
  { v: "1", t: "1 · Bước liền, 4 nốt" },
  { v: "2", t: "2 · Nhảy quãng 3, móc đơn" },
  { v: "3", t: "3 · Rộng hơn, dấu lặng" },
  { v: "4", t: "4 · Móc kép, quãng 5" },
  { v: "5", t: "5 · Khó (quãng rộng)" },
] as const;

const KEYS = [0, 1, -1, 2, -2, 3, -3];

export default function ReadingPage() {
  const router = useRouter();
  const [level, setLevel] = useState<(typeof LEVELS)[number]["v"]>("1");
  const [hands, setHands] = useState<"right" | "left" | "both">("right");
  const [fifths, setFifths] = useState(0);
  const [bars, setBars] = useState("4");

  const go = () => {
    const seed = Math.floor(Math.random() * 1_000_000);
    router.push(`/practice?piece=gen-${level}-${hands}-${fifths}-${bars}-${seed}&mode=play`);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 p-4 md:p-8">
      <header>
        <h1 className="text-3xl font-bold">Đọc nhạc nhanh</h1>
        <p className="mt-1 text-muted-foreground">
          Mỗi lần bấm sẽ tạo một đoạn nhạc mới, bạn chưa từng thấy. Nhìn khuông nhạc và chơi theo nhịp — đây là cách nhanh nhất để đọc được mọi bản nhạc.
        </p>
      </header>
      <Card>
        <CardHeader>
          <CardTitle>Thiết lập</CardTitle>
          <CardDescription>Bắt đầu dễ rồi tăng dần. Mẹo: luôn nhìn trước một ô nhịp.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <Field label="Độ khó">
            <Segmented value={level} onChange={setLevel} options={LEVELS.map((l) => ({ value: l.v, label: l.t }))} className="flex-wrap" size="sm" />
          </Field>
          <Field label="Tay">
            <Segmented
              value={hands}
              onChange={setHands}
              options={[
                { value: "right", label: "Tay phải" },
                { value: "left", label: "Tay trái" },
                { value: "both", label: "Hai tay" },
              ]}
            />
          </Field>
          <Field label="Giọng (hoá biểu)">
            <div className="flex flex-wrap gap-2">
              {KEYS.map((k) => (
                <Button key={k} size="sm" variant={fifths === k ? "default" : "outline"} onClick={() => setFifths(k)}>
                  {keyNameVi(k)}
                </Button>
              ))}
            </div>
          </Field>
          <Field label="Số ô nhịp">
            <Segmented value={bars} onChange={setBars} options={["2", "4", "8"].map((v) => ({ value: v, label: v }))} />
          </Field>
          <Button size="lg" onClick={go} className="w-full">
            <Dices className="size-5" /> Tạo bài và chơi
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">{label}</p>
      {children}
    </div>
  );
}
