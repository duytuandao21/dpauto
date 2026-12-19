"use client";
import { useEffect, useRef } from "react";
import { useSite } from "@/components/site/site-content";

// Seasonal theme picked in admin "Trang trí website".
const useTheme = () => useSite().settings.decoration;

/** Garland along the header's bottom edge: it sticks with the header and the header keeps its height. */
export function SeasonalGarland() {
  if (useTheme() !== "christmas") return null;
  return <div className="season-garland" aria-hidden="true" />;
}

/** Falling snow over the whole page. */
export function SeasonalSnow() {
  return useTheme() === "christmas" ? <Snowfall /> : null;
}

function Snowfall() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current,
      ctx = canvas?.getContext("2d");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    if (!canvas || !ctx) return;
    let frame = 0,
      w = 0,
      h = 0,
      flakes: { x: number; y: number; r: number; v: number; o: number; p: number }[] = [];
    // One pre-drawn flake (with its soft edge) copied each frame: far cheaper than a canvas shadow per flake.
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 16;
    const sc = sprite.getContext("2d");
    if (!sc) return;
    sc.shadowColor = "rgba(31,41,55,.35)";
    sc.shadowBlur = 3;
    sc.fillStyle = "#fff";
    sc.arc(8, 8, 5, 0, Math.PI * 2);
    sc.fill();
    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2),
        widthChanged = innerWidth !== w;
      w = innerWidth;
      h = innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Phones fire resize as the address bar hides on scroll: keep the flakes then.
      if (!widthChanged) return;
      // Fewer flakes on phones keeps it light.
      const count = Math.round(Math.min(90, w / 16));
      flakes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1 + Math.random() * 2.4,
        v: 0.3 + Math.random() * 0.8,
        o: 0.45 + Math.random() * 0.5,
        p: Math.random() * Math.PI * 2,
      }));
    };
    const tick = () => {
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.y += f.v;
        f.p += 0.01;
        f.x += Math.sin(f.p) * 0.35;
        if (f.y > h + 4) {
          f.y = -4;
          f.x = Math.random() * w;
        }
        const d = f.r * 3.2; // sprite is 16px for a 5px flake
        ctx.globalAlpha = f.o;
        ctx.drawImage(sprite, f.x - d / 2, f.y - d / 2, d, d);
      }
      frame = requestAnimationFrame(tick);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      ctx.clearRect(0, 0, w, h);
      if (!motion.matches && !document.hidden) frame = requestAnimationFrame(tick);
    };
    size();
    start();
    addEventListener("resize", size);
    motion.addEventListener("change", start);
    document.addEventListener("visibilitychange", start);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("resize", size);
      motion.removeEventListener("change", start);
      document.removeEventListener("visibilitychange", start);
    };
  }, []);
  return <canvas ref={ref} className="season-snow" aria-hidden="true" />;
}
