"use client";

import Link from "next/link";
import { useInsights } from "@/lib/store/insights";

export default function GamesPage() {
  const high = useInsights((s) => s.highScores);
  const games = [
    { href: "/games/shoot", icon: "🎯", title: "Bắn nốt", detail: "Nốt trôi trên khuông, bấm đúng phím để bắn trước khi nó chạm khoá nhạc.", best: high.shoot, unit: "nốt" },
    { href: "/games/ear", icon: "👂", title: "Luyện tai", detail: "Nghe một đoạn ngắn rồi đánh lại. Đoạn nhạc dài dần.", best: high.ear, unit: "nốt liền" },
    { href: "/games/free", icon: "🌈", title: "Chơi tự do", detail: "Mỗi phím một làn sóng màu, hiện tên hợp âm, ghi lại và nghe lại.", best: undefined, unit: "" },
  ];
  return (
    <div className="mx-auto max-w-4xl space-y-6 p-4 md:p-8">
      <header>
        <h1 className="text-3xl font-bold">Trò chơi</h1>
        <p className="mt-1 text-muted-foreground">Vừa chơi vừa luyện đọc nốt và luyện tai. Dùng đàn, bàn phím máy tính hoặc phím trên màn hình.</p>
      </header>
      <div className="grid gap-4 md:grid-cols-3">
        {games.map((g) => (
          <Link key={g.href} href={g.href} className="group rounded-xl border bg-card p-5 transition-transform hover:-translate-y-1 hover:border-primary">
            <p className="text-5xl transition-transform group-hover:scale-110" aria-hidden="true">
              {g.icon}
            </p>
            <h2 className="mt-3 text-xl font-bold">{g.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{g.detail}</p>
            {g.best ? (
              <p className="mt-3 text-sm font-semibold">
                Kỷ lục: {g.best} {g.unit}
              </p>
            ) : null}
          </Link>
        ))}
      </div>
    </div>
  );
}
