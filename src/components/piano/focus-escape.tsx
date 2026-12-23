"use client";

import { useEffect } from "react";
import { useFocus } from "@/lib/store/focus";

/** Esc (hoặc thoát toàn màn hình của trình duyệt) thì rời chế độ tập trung. */
export function FocusEscape() {
  useEffect(() => {
    const off = () => useFocus.getState().set("off");
    // Esc đóng cửa sổ, hộp thoại trước (chúng đã preventDefault)
    const key = (e: KeyboardEvent) => e.key === "Escape" && !e.defaultPrevented && off();
    const screen = () => !document.fullscreenElement && off();
    window.addEventListener("keydown", key);
    document.addEventListener("fullscreenchange", screen);
    return () => {
      window.removeEventListener("keydown", key);
      document.removeEventListener("fullscreenchange", screen);
    };
  }, []);
  return null;
}
