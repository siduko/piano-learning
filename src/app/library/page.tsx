"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Download, FileUp, Globe, Link2, Pencil, Play, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PdfImportGuide } from "@/components/pdf-import-guide";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DEFAULT_CATALOG_URL,
  PdfImportError,
  addFromCatalog,
  entryUrl,
  fetchCatalog,
  importFile,
  importUrl,
  listImported,
  removeImported,
  slugify,
} from "@/lib/import";
import { toPieceFile } from "@/lib/import/piece-file";
import { BUILTIN_PIECES } from "@/lib/music/pieces";
import { summarize } from "@/lib/music/piece-utils";
import type { Catalog, CatalogEntry, Piece } from "@/lib/music/types";
import { useProgress } from "@/lib/store/progress";
import { useSettings } from "@/lib/store/settings";

type LoadedCatalog = Catalog & { base: string; source: string; error?: string };

export default function LibraryPage() {
  const router = useRouter();
  const [imported, setImported] = useState<Piece[]>([]);
  const [q, setQ] = useState("");
  const stats = useProgress((s) => s.pieces);
  const extra = useSettings((s) => s.catalogs);
  const setSettings = useSettings((s) => s.set);
  const [catalogs, setCatalogs] = useState<LoadedCatalog[]>([]);
  const [loadingCat, setLoadingCat] = useState(true);
  const [catUrl, setCatUrl] = useState("");
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const drop = useRef<HTMLLabelElement>(null);
  const [over, setOver] = useState(false);
  const [pdfs, setPdfs] = useState<string[]>([]);

  const refresh = useCallback(() => listImported().then(setImported), []);
  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    let alive = true;
    const urls = [DEFAULT_CATALOG_URL(), ...extra];
    Promise.all(
      urls.map(async (u): Promise<LoadedCatalog> => {
        try {
          const c = await fetchCatalog(u);
          return { ...c, source: u };
        } catch (e) {
          return { version: 1, name: u, pieces: [], base: u, source: u, error: e instanceof Error ? e.message : String(e) };
        }
      }),
    ).then((res) => {
      if (!alive) return;
      setCatalogs(res);
      setLoadingCat(false);
    });
    return () => {
      alive = false;
    };
  }, [extra]);

  const matches = (p: { title: string; composer?: string }) =>
    !q || `${p.title} ${p.composer ?? ""}`.toLowerCase().includes(q.toLowerCase());

  const files = async (list: FileList | File[]) => {
    setBusy(true);
    let last: Piece | null = null;
    const skipped: string[] = [];
    for (const f of Array.from(list)) {
      try {
        last = await importFile(f);
        toast.success(`Đã nhập “${last.title}” (${last.notes.length} nốt)`);
      } catch (e) {
        if (e instanceof PdfImportError) skipped.push(f.name);
        else toast.error(`${f.name}: ${e instanceof Error ? e.message : "lỗi không xác định"}`);
      }
    }
    setPdfs(skipped);
    await refresh();
    setBusy(false);
    if (last && list.length === 1) router.push(`/practice?piece=${last.id}`);
  };

  const fromUrl = async () => {
    if (!url.trim()) return;
    setBusy(true);
    try {
      const p = await importUrl(url.trim());
      toast.success(`Đã nhập “${p.title}”`);
      setUrl("");
      await refresh();
      router.push(`/practice?piece=${p.id}`);
    } catch (e) {
      if (e instanceof PdfImportError) setPdfs([e.fileName]);
      else toast.error(e instanceof Error ? e.message : "Không nhập được. Máy chủ cần bật CORS.");
    } finally {
      setBusy(false);
    }
  };

  const exportPiece = (p: Piece) => {
    const blob = new Blob([JSON.stringify(toPieceFile(p))], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${slugify(p.title)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const importedIds = useMemo(() => new Set(imported.map((p) => p.id)), [imported]);

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 md:p-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">Thư viện</h1>
          <p className="text-muted-foreground">Bài dựng sẵn, bản nhạc bạn nhập và danh mục công khai trên GitHub Pages.</p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-2.5 top-2.5 size-4 text-muted-foreground" />
          <Input className="pl-8" placeholder="Tìm bản nhạc…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
      </header>

      <Tabs defaultValue="mine">
        <TabsList>
          <TabsTrigger value="mine">Của tôi</TabsTrigger>
          <TabsTrigger value="catalog">Danh mục công khai</TabsTrigger>
          <TabsTrigger value="import">Nhập nhạc</TabsTrigger>
        </TabsList>

        <TabsContent value="mine" className="space-y-6 pt-4">
          {[
            { title: "Sáng tác của tôi", list: imported.filter((p) => p.source === "studio" && matches(p)) },
            { title: "Đã nhập / đã thêm", list: imported.filter((p) => p.source !== "studio" && matches(p)) },
          ].map(({ title, list }) => list.length > 0 ? (
            <Section key={title} title={title}>
              {list.map((p) => (
                <PieceRow
                  key={p.id}
                  p={p}
                  best={stats[p.id]?.best}
                  actions={
                    <>
                      {p.source === "studio" ? (
                        <Button asChild variant="ghost" size="icon">
                          <Link href={`/studio?piece=${encodeURIComponent(p.id)}`} aria-label="Sửa trong Studio">
                            <Pencil className="size-4" />
                          </Link>
                        </Button>
                      ) : null}
                      <Button variant="ghost" size="icon" onClick={() => exportPiece(p)} aria-label="Xuất JSON">
                        <Download className="size-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Xoá"
                        onClick={async () => {
                          await removeImported(p.id);
                          await refresh();
                          toast("Đã xoá khỏi thư viện");
                        }}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </>
                  }
                />
              ))}
            </Section>
          ) : null)}
          {[1, 2, 3, 4].map((lv) => {
            const list = BUILTIN_PIECES.filter((p) => p.level === lv && matches(p));
            return list.length ? (
              <Section key={lv} title={`Dựng sẵn · Cấp ${lv}`}>
                {list.map((p) => (
                  <PieceRow key={p.id} p={p} best={stats[p.id]?.best} />
                ))}
              </Section>
            ) : null;
          })}
        </TabsContent>

        <TabsContent value="catalog" className="space-y-4 pt-4">
          <div className="flex flex-wrap gap-2">
            <Input
              className="min-w-64 flex-1"
              placeholder="https://<user>.github.io/<repo>/library/index.json"
              value={catUrl}
              onChange={(e) => setCatUrl(e.target.value)}
            />
            <Button
              variant="secondary"
              disabled={!/^https?:\/\//.test(catUrl)}
              onClick={() => {
                setSettings({ catalogs: [...new Set([...extra, catUrl.trim()])] });
                setCatUrl("");
                toast.success("Đã thêm nguồn danh mục");
              }}
            >
              <Plus className="size-4" /> Thêm nguồn
            </Button>
          </div>
          {loadingCat ? <p className="text-sm text-muted-foreground">Đang tải danh mục…</p> : null}
          {catalogs.map((c) => (
            <section key={c.source} className="space-y-2">
              <div className="flex items-center gap-2">
                <Globe className="size-4 text-muted-foreground" />
                <h2 className="font-semibold">{c.name}</h2>
                <span className="truncate text-xs text-muted-foreground">{c.source}</span>
                {extra.includes(c.source) ? (
                  <Button size="sm" variant="ghost" onClick={() => setSettings({ catalogs: extra.filter((x) => x !== c.source) })}>
                    Gỡ nguồn
                  </Button>
                ) : null}
              </div>
              {c.error ? <p className="text-sm text-destructive">{c.error}</p> : null}
              <div className="grid gap-2">
                {c.pieces
                  .filter(matches)
                  .map((e) => (
                    <CatalogRow
                      key={e.id}
                      entry={e}
                      added={importedIds.has(`cat-${slugify(e.id)}`)}
                      onPlay={async () => {
                        setBusy(true);
                        try {
                          const p = await addFromCatalog(e, c.base);
                          await refresh();
                          router.push(`/practice?piece=${p.id}`);
                        } catch (err) {
                          toast.error(err instanceof Error ? err.message : "Lỗi tải bản nhạc");
                        } finally {
                          setBusy(false);
                        }
                      }}
                      href={entryUrl(e, c.base)}
                    />
                  ))}
                {!c.error && c.pieces.length === 0 ? <p className="text-sm text-muted-foreground">Danh mục trống.</p> : null}
              </div>
            </section>
          ))}
        </TabsContent>

        <TabsContent value="import" className="space-y-6 pt-4">
          <label
            ref={drop}
            onDragOver={(e) => {
              e.preventDefault();
              setOver(true);
            }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setOver(false);
              if (e.dataTransfer.files.length) void files(e.dataTransfer.files);
            }}
            className={`flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed p-10 text-center transition-colors ${over ? "border-primary bg-primary/5" : "hover:bg-accent/40"}`}
          >
            <FileUp className="size-8 text-muted-foreground" />
            <p className="font-medium">{busy ? "Đang xử lý…" : "Thả file vào đây hoặc chạm để chọn"}</p>
            <p className="text-sm text-muted-foreground">
              Hỗ trợ <b>.mid</b>, <b>.musicxml</b>, <b>.mxl</b>, <b>.json</b> (định dạng của ứng dụng). Có file PDF? Xem hướng dẫn bên dưới.
            </p>
            <input
              type="file"
              multiple
              accept=".mid,.midi,.kar,.musicxml,.xml,.mxl,.json,.pdf"
              className="hidden"
              onChange={(e) => e.target.files && void files(e.target.files)}
            />
          </label>

          <div className="space-y-2">
            <p className="flex items-center gap-2 text-sm font-medium">
              <Link2 className="size-4" /> Nhập từ URL
            </p>
            <div className="flex gap-2">
              <Input placeholder="https://…/bai-hat.mid" value={url} onChange={(e) => setUrl(e.target.value)} onKeyDown={(e) => e.key === "Enter" && fromUrl()} />
              <Button onClick={fromUrl} disabled={busy || !url.trim()}>
                Nhập
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Máy chủ nguồn phải cho phép CORS (GitHub raw/Pages đều được). File MIDI đơn giản hoạt động tốt nhất; bản nhạc rất phức tạp có thể được lượng tử hoá về móc kép.
            </p>
          </div>

          <div className="rounded-lg border bg-muted/40 p-4 text-sm text-muted-foreground">
            <p className="mb-1 font-medium text-foreground">Nhập bản nhạc PDF</p>
            <PdfImportGuide />
          </div>

          <div className="rounded-lg border bg-muted/40 p-4 text-sm text-muted-foreground">
            <p className="mb-1 font-medium text-foreground">Lấy nhạc ở đâu?</p>
            <ul className="list-disc space-y-1 pl-5">
              <li>MuseScore: mở bản nhạc → Tệp → Xuất → MusicXML hoặc MIDI.</li>
              <li>Các kho nhạc phạm vi công cộng (IMSLP, Mutopia) cung cấp MusicXML/MIDI.</li>
              <li>
                Muốn chia sẻ công khai? Xem <Link className="underline" href="/settings">Cài đặt</Link> và README để thêm vào <code>public/library</code>.
              </li>
            </ul>
          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={pdfs.length > 0} onOpenChange={(open) => !open && setPdfs([])}>
        <DialogContent className="max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Chuyển PDF sang .mxl</DialogTitle>
            <DialogDescription className="break-words">
              {pdfs.join(", ")}: PDF chỉ là hình ảnh, ứng dụng không đọc được nốt trong đó.
            </DialogDescription>
          </DialogHeader>
          <div className="text-sm text-muted-foreground">
            <PdfImportGuide />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">{title}</h2>
      <div className="grid grid-cols-1 gap-2 md:grid-cols-2">{children}</div>
    </section>
  );
}

function PieceRow({ p, best, actions }: { p: Piece; best?: number; actions?: React.ReactNode }) {
  const s = summarize(p);
  return (
    <div className="flex items-center gap-3 rounded-xl border bg-card p-3">
      <Button asChild size="icon" variant="secondary" className="shrink-0 rounded-full">
        <Link href={`/practice?piece=${encodeURIComponent(p.id)}`} aria-label={`Chơi ${p.title}`}>
          <Play className="size-4" />
        </Link>
      </Button>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{p.title}</p>
        <p className="truncate text-xs text-muted-foreground">
          {p.composer ? `${p.composer} · ` : ""}
          {s.measures} ô nhịp · ~{s.seconds}s · cấp {p.level}
        </p>
      </div>
      {best !== undefined ? <Badge variant={best >= 70 ? "default" : "secondary"}>{best}%</Badge> : null}
      {actions}
    </div>
  );
}

function CatalogRow({ entry, added, onPlay, href }: { entry: CatalogEntry; added: boolean; onPlay: () => void; href: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border bg-card p-3">
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{entry.title}</p>
        <p className="truncate text-xs text-muted-foreground">
          {entry.composer ? `${entry.composer} · ` : ""}cấp {entry.level} · {entry.format}
          {entry.duration ? ` · ~${entry.duration}s` : ""}
        </p>
      </div>
      {added ? <Badge variant="secondary">Đã thêm</Badge> : null}
      <Button size="sm" onClick={onPlay}>
        <Play className="size-4" /> {added ? "Chơi" : "Thêm & chơi"}
      </Button>
      <Button asChild size="icon" variant="ghost">
        <a href={href} target="_blank" rel="noreferrer" aria-label="Tải file gốc">
          <Download className="size-4" />
        </a>
      </Button>
    </div>
  );
}
