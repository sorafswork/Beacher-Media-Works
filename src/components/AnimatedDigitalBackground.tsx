import { useEffect, useRef, type MutableRefObject } from 'react';

interface AnimatedDigitalBackgroundProps {
  scrollProgressRef: MutableRefObject<number>;
}

interface NetworkNode {
  bx: number;
  by: number;
  vx: number;
  vy: number;
  radius: number;
  isRed: boolean;
  phase: number;
}

/**
 * Lightweight ambient digital network backdrop capped at ~28fps and paused when hidden.
 * Heavy radial glow washes are offloaded to pure CSS gradients so scrolling stays silky-smooth.
 */
export function AnimatedDigitalBackground({
  scrollProgressRef,
}: AnimatedDigitalBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let isMobile = width < 768;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      isMobile = width < 768;
      // Lower backing DPR on background ambient lines for instant compositing speed
      const dpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.25);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const nodeCount = isMobile ? 12 : 20;
    const nodes: NetworkNode[] = Array.from({ length: nodeCount }, (_, i) => ({
      bx: ((i * 37) % 100) / 100,
      by: ((i * 53 + 17) % 100) / 100,
      vx: Math.cos(i * 1.7) * 0.00014,
      vy: Math.sin(i * 1.3) * 0.00014,
      radius: i % 4 === 0 ? 2.2 : 1.5,
      isRed: i % 3 === 0,
      phase: i * 0.7,
    }));

    const xs = new Float32Array(nodeCount);
    const ys = new Float32Array(nodeCount);

    let rafId = 0;
    let lastDraw = 0;
    const FRAME_INTERVAL = 36; // ~28fps ambient drift — smooth and super lightweight
    const startTime = performance.now();

    const drawFrame = (now: number) => {
      if (document.hidden) {
        rafId = requestAnimationFrame(drawFrame);
        return;
      }
      if (!prefersReducedMotion && lastDraw > 0 && now - lastDraw < FRAME_INTERVAL) {
        rafId = requestAnimationFrame(drawFrame);
        return;
      }

      const dt = Math.min(now - (lastDraw || now), 60);
      lastDraw = now;
      const elapsed = (now - startTime) * 0.001;
      const p = scrollProgressRef.current;

      ctx.clearRect(0, 0, width, height);

      // 1. Subtle architectural grid shifting cleanly with scroll
      const gridSize = isMobile ? 68 : 92;
      const offsetY = -((p * 180) % gridSize);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.025)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = 0; x < width; x += gridSize) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = offsetY; y < height; y += gridSize) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      // 2. Single calm signal wave for motion depth
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(237, 41, 46, 0.08)';
      ctx.lineWidth = 1.1;
      const step = isMobile ? 36 : 28;
      for (let x = 0; x <= width; x += step) {
        const norm = x / width;
        const y =
          height * 0.52 +
          Math.sin(norm * 4.6 + elapsed * 0.35 + p * 4) * 26;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // 3. Connected digital nodes (zero per-frame array allocations)
      for (let i = 0; i < nodeCount; i++) {
        const n = nodes[i];
        if (!prefersReducedMotion) {
          n.bx = (n.bx + n.vx * dt + 1) % 1;
          n.by = (n.by + n.vy * dt + 1) % 1;
        }
        xs[i] = n.bx * width;
        ys[i] = (((n.by - p * 0.25) % 1) + 1) % 1 * height;
      }

      const maxDist = isMobile ? 145 : 210;
      const maxDistSq = maxDist * maxDist;

      // Batch white edges in one stroke call
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
      ctx.lineWidth = 0.8;
      for (let i = 0; i < nodeCount; i++) {
        for (let j = i + 1; j < nodeCount; j++) {
          if (nodes[i].isRed && nodes[j].isRed) continue;
          const dx = xs[i] - xs[j];
          const dy = ys[i] - ys[j];
          if (dx * dx + dy * dy < maxDistSq) {
            ctx.moveTo(xs[i], ys[i]);
            ctx.lineTo(xs[j], ys[j]);
          }
        }
      }
      ctx.stroke();

      // Batch red edges in one stroke call
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(237, 41, 46, 0.11)';
      for (let i = 0; i < nodeCount; i++) {
        if (!nodes[i].isRed) continue;
        for (let j = i + 1; j < nodeCount; j++) {
          if (!nodes[j].isRed) continue;
          const dx = xs[i] - xs[j];
          const dy = ys[i] - ys[j];
          if (dx * dx + dy * dy < maxDistSq) {
            ctx.moveTo(xs[i], ys[i]);
            ctx.lineTo(xs[j], ys[j]);
          }
        }
      }
      ctx.stroke();

      // Nodes batched by color
      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.beginPath();
      for (let i = 0; i < nodeCount; i++) {
        if (nodes[i].isRed) continue;
        ctx.moveTo(xs[i] + nodes[i].radius, ys[i]);
        ctx.arc(xs[i], ys[i], nodes[i].radius, 0, Math.PI * 2);
      }
      ctx.fill();

      ctx.fillStyle = 'rgba(237, 41, 46, 0.34)';
      ctx.beginPath();
      for (let i = 0; i < nodeCount; i++) {
        if (!nodes[i].isRed) continue;
        ctx.moveTo(xs[i] + nodes[i].radius, ys[i]);
        ctx.arc(xs[i], ys[i], nodes[i].radius, 0, Math.PI * 2);
      }
      ctx.fill();

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    if (prefersReducedMotion) {
      drawFrame(performance.now());
    } else {
      rafId = requestAnimationFrame(drawFrame);
    }

    window.addEventListener('resize', resize, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [scrollProgressRef]);

  return (
    <>
      {/* Zero-cost GPU-cached CSS studio washes replacing per-frame canvas radial gradients */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(ellipse 55% 45% at 78% 24%, rgba(237,41,46,0.11), transparent 72%), radial-gradient(ellipse 50% 42% at 18% 76%, rgba(255,255,255,0.04), transparent 72%)',
        }}
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="fixed inset-0 z-[1] pointer-events-none"
      />
    </>
  );
}
