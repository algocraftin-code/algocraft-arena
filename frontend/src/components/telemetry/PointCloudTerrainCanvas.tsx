"use client";

import { useEffect, useRef } from "react";

interface PointCloudTerrainCanvasProps {
  activeClassId?: string | null;
  className?: string;
  compact?: boolean;
}

/**
 * Scroll-reactive 3D topographic point-cloud terrain inspired by LiDAR survey consoles.
 * Adapts particle density for mobile, pauses when offscreen, and provides a crisp static fallback under reduced motion.
 */
export default function PointCloudTerrainCanvas({
  activeClassId = null,
  className = "",
  compact = false,
}: PointCloudTerrainCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reducedMotion = mq.matches;
    let rafId = 0;
    let isVisible = true;
    let pointerX = 0;
    let pointerY = 0;
    let scrollProgress = 0;

    const cols = compact ? 36 : window.innerWidth < 768 ? 32 : 62;
    const rows = compact ? 22 : window.innerWidth < 768 ? 22 : 34;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 }
    );
    observer.observe(canvas);

    const onScroll = () => {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollProgress = window.scrollY / maxScroll;
    };

    const onPointer = (e: PointerEvent) => {
      pointerX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      pointerY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };

    const onMotionChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
      cancelAnimationFrame(rafId);
      drawFrame(performance.now());
    };

    resize();
    onScroll();
    mq.addEventListener("change", onMotionChange);
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });

    const drawFrame = (now: number) => {
      if (isVisible) {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        ctx.clearRect(0, 0, w, h);

        const time = reducedMotion ? 0.8 : now * 0.0007;
        const driftZ = scrollProgress * 3.2;
        const yaw = pointerX * 0.14;
        const pitch = 0.42 + pointerY * 0.05 + scrollProgress * 0.08;
        const fov = Math.min(w, h) * (compact ? 0.95 : 1.05);

        const sweepPos = ((time * 0.35 + scrollProgress * 1.4) % 1.4) - 0.2;

        for (let r = 0; r < rows; r += 1) {
          const vz = (r / (rows - 1)) * 11.5 + 1.4;
          const rowNorm = r / (rows - 1);

          for (let c = 0; c < cols; c += 1) {
            const colNorm = c / (cols - 1) - 0.5;
            const wx = colNorm * 16.5;

            // Layered algorithmic ridge topology
            const zSample = vz + driftZ;
            const elev =
              Math.sin(wx * 0.48 + time * 0.65) * 0.85 +
              Math.cos(zSample * 0.52 - time * 0.4) * 0.72 +
              Math.sin((wx + zSample) * 0.32) * 0.55;

            const wy = elev * (0.65 + Math.abs(colNorm) * 0.85) - 1.35;

            // Camera rotation & perspective projection
            const rx = wx * Math.cos(yaw) - vz * Math.sin(yaw);
            const rzRaw = wx * Math.sin(yaw) + vz * Math.cos(yaw);
            const ry = wy * Math.cos(pitch) - rzRaw * Math.sin(pitch);
            const rz = wy * Math.sin(pitch) + rzRaw * Math.cos(pitch) + 4.4;

            if (rz <= 0.5) continue;

            const scale = fov / rz;
            const sx = w * 0.52 + rx * scale;
            const sy = h * 0.58 - ry * scale;

            if (sx < -8 || sx > w + 8 || sy < -8 || sy > h + 8) continue;

            const distToSweep = Math.abs(rowNorm - sweepPos);
            const onScanWave = distToSweep < 0.06;

            // Assign elevation class color matching active filter or telemetry tiers
            let fill = "rgba(56, 189, 248, 0.32)";
            let radius = Math.max(0.8, Math.min(2.2, scale * 0.011));

            if (onScanWave) {
              fill = "rgba(249, 115, 22, 0.82)";
              radius *= 1.45;
            } else if (activeClassId === "STRIVER_TOP" && elev > 0.7) {
              fill = "rgba(249, 115, 22, 0.78)";
            } else if (activeClassId === "BLIND_75" && elev > 0.05 && elev <= 0.7) {
              fill = "rgba(52, 211, 153, 0.72)";
            } else if (activeClassId === "ALGOCRAFT_CORE" && elev <= 0.05) {
              fill = "rgba(34, 211, 238, 0.68)";
            } else if (activeClassId === "AI_REVIEW" && Math.abs(colNorm) < 0.2) {
              fill = "rgba(251, 191, 36, 0.75)";
            } else if (elev > 0.95) {
              fill = "rgba(34, 211, 238, 0.62)";
            } else if (elev > 0.2) {
              fill = "rgba(45, 212, 191, 0.38)";
            } else {
              fill = "rgba(100, 116, 139, 0.25)";
            }

            ctx.fillStyle = fill;
            ctx.beginPath();
            ctx.arc(sx, sy, radius, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    drawFrame(performance.now());

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      mq.removeEventListener("change", onMotionChange);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
    };
  }, [activeClassId, compact]);

  return (
    <canvas
      ref={canvasRef}
      aria-label="Interactive 3D telemetry point-cloud terrain"
      className={`pointer-events-none block h-full w-full ${className}`}
    />
  );
}
