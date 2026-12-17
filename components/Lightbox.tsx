"use client";

import { useEffect, useState, useCallback } from "react";

/**
 * Lightbox — binds a click/tap on any <img data-lightbox="..."> within the
 * document to open a full-screen overlay showing that image larger.
 * Close: tap backdrop, press Esc, click the × button, or swipe down.
 * Zero dependencies, single mounted provider.
 */
export default function Lightbox() {
  const [open, setOpen] = useState<{ src: string; alt: string } | null>(null);

  const close = useCallback(() => setOpen(null), []);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = (e.target as Element | null)?.closest?.("img[data-lightbox]") as
        | HTMLImageElement
        | null;
      if (!target) return;
      e.preventDefault();
      setOpen({ src: target.currentSrc || target.src, alt: target.alt || "" });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.documentElement.style.overflow = "";
    };
  }, [open, close]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={open.alt || "ছবি বড় করে দেখুন"}
      onClick={close}
      style={{
        position: "fixed", inset: 0, zIndex: 200,
        background: "rgba(14,3,8,.92)",
        display: "grid", placeItems: "center",
        padding: "max(16px, env(safe-area-inset-top)) max(16px, env(safe-area-inset-right))" +
                 " max(16px, env(safe-area-inset-bottom)) max(16px, env(safe-area-inset-left))",
        animation: "lb-in 220ms ease-out",
        cursor: "zoom-out",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={open.src}
        alt={open.alt}
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: "min(94vw, 1100px)",
          maxHeight: "92vh",
          borderRadius: "12px",
          boxShadow: "0 40px 80px -20px rgba(0,0,0,.85), 0 0 0 4px rgba(243,213,143,.35)",
          cursor: "auto",
        }}
      />
      <button
        type="button"
        onClick={close}
        aria-label="বন্ধ করুন"
        style={{
          position: "fixed",
          top: "max(18px, env(safe-area-inset-top))",
          right: "max(18px, env(safe-area-inset-right))",
          width: 44, height: 44, borderRadius: "50%",
          border: "1.5px solid rgba(243,213,143,.6)",
          background: "rgba(78,9,18,.75)",
          color: "#f3d58f",
          fontSize: 22, lineHeight: 1,
          cursor: "pointer",
        }}
      >
        ×
      </button>
      <style jsx>{`
        @keyframes lb-in { from { opacity: 0 } to { opacity: 1 } }
      `}</style>
    </div>
  );
}
