"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** "Chơi tự do" đã thành Studio; giữ đường dẫn cũ cho dấu trang. */
export default function FreePlayRedirect() {
  const router = useRouter();
  useEffect(() => router.replace("/studio"), [router]);
  return (
    <p className="p-8">
      Đã chuyển sang <Link className="underline" href="/studio">Studio sáng tác</Link>.
    </p>
  );
}
