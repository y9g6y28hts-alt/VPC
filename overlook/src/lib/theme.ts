"use client";

import { useSyncExternalStore } from "react";

export type Mode = "light" | "dark";
const KEY = "ovk-mode";
const EVENT = "ovk-mode";

export function getMode(): Mode {
  if (typeof document === "undefined") return "light";
  return document.documentElement.dataset.mode === "dark" ? "dark" : "light";
}

/** Cambia el modo con una transición breve de color (sin animar layout). */
export function setMode(mode: Mode) {
  const html = document.documentElement;
  html.classList.add("mode-switching");
  html.dataset.mode = mode;
  try {
    localStorage.setItem(KEY, mode);
  } catch {}
  const meta = document.querySelector('meta[name="theme-color"]');
  meta?.setAttribute("content", mode === "dark" ? "#0a0a0b" : "#f3f2ee");
  window.dispatchEvent(new CustomEvent(EVENT, { detail: mode }));
  window.setTimeout(() => html.classList.remove("mode-switching"), 700);
}

export function onModeChange(callback: (mode: Mode) => void) {
  const handler = (event: Event) => callback((event as CustomEvent<Mode>).detail);
  window.addEventListener(EVENT, handler);
  return () => window.removeEventListener(EVENT, handler);
}

export function useMode(): Mode {
  return useSyncExternalStore(
    (notify) => onModeChange(() => notify()),
    getMode,
    () => "light",
  );
}
