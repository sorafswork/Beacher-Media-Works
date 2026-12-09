import { useEffect, useRef } from 'react';

interface AnimatedDigitalBackgroundProps {
  scrollProgress: number;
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

interface SignalPacket {
  fromIdx: number;
  toIdx: number;
  t: number;
  speed: number;
  isRed: boolean;
}

/**
 * Lightweight 2D Canvas digital-work backdrop layered behind sections.
 * Evolves naturally with scrollProgress across About, Services, Works, Review, FAQ, and Contact,
 * portraying network nodes, data flow lines, marketing telemetry grids, and signal pulses.
 */
export function AnimatedDigitalBackground({ scrollProgress }: AnimatedDigitalBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressRef = useRef(scrollProgress);

  useEffect(() => {
    progressRef.current = scrollProgress;
  }, [scrollProgress]);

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
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.25 : 1.75);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const nodeCount = isMobile ? 16 : 30;
    const nodes: NetworkNode[] = Array.from({ length: nodeCount }, (_, i) => ({
      bx: ((i * 37) % 100) / 100,
      by: ((i * 53 + 17) % 100) / 100,
      vx: Math.cos(i * 1.7) * 0.00018,
      vy: Math.sin(i * 1.3) * 0.00018,
      radius: i % 5 === 0 ? 2.6 : 1.7,
      isRed: i % 4 === 0,
      phase: i * 0.7,
    }));

    const packets: SignalPacket[] = Array.from({ length: isMobile ? 5 : 10 }, (_, i) => ({
      fromIdx: (i * 3) % nodeCount,
      toIdx: (i * 3 + 4) % nodeCount,
      t: (i * 0.13) % 1,
      speed: 0.0035 + (i % 3) * 0.0012,
      isRed: i % 2 === 0,
    }));

    let rafId = 0;
    let lastDraw = 0;
    const startTime = performance.now();

    const drawFrame = (now: number) => {
      const dt = Math.min(now - (lastDraw || now), 50);
      lastDraw = now;
      const elapsed = (now - startTime) * 0.001;
      const p = progressRef.current;

      // Keep Hero (scrollProgress < 0.05) ultra-clean, fade digital network in smoothly as user scrolls into sections
      const sectionIntensity = Math.min(1, Math.max(0.22, p * 4.2));

      ctx.clearRect(0, 0, width, height);

      // 1. Subtle architectural telemetry grid drifting slightly with scroll
      const gridSize = isMobile ? 72 : 88;
      const offsetY = -((p * 240) % gridSize);
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.025 * sectionIntensity})`;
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

      // 2. Subtle flowing analytics/marketing signal waves in middle sections
      const waveAlpha = Math.max(0, 0.11 * Math.sin(Math.min(1, p * 1.15) * Math.PI));
      if (waveAlpha > 0.01) {
        for (let w = 0; w < 2; w++) {
          ctx.beginPath();
          ctx.strokeStyle =
            w === 0
              ? `rgba(237, 41, 46, ${waveAlpha})`
              : `rgba(255, 255, 255, ${waveAlpha * 0.55})`;
          ctx.lineWidth = w === 0 ? 1.25 : 0.9;
          const step = isMobile ? 28 : 20;
          for (let x = 0; x <= width; x += step) {
            const norm = x / width;
            const y =
              height * (0.48 + w * 0.12) +
              Math.sin(norm * 5.2 + elapsed * (0.5 + w * 0.2) + p * 6) * (36 + w * 18) +
              Math.cos(norm * 2.5 - elapsed * 0.35) * 18;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      }

      // 3. Connected digital nodes & signal edges
      const coords: Array<{ x: number; y: number }> = [];
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (!prefersReducedMotion) {
          n.bx = (n.bx + n.vx * dt + 1) % 1;
          n.by = (n.by + n.vy * dt + 1) % 1;
        }
        const driftY = ((n.by - p * 0.35) % 1 + 1) % 1;
        const x = n.bx * width;
        const y = driftY * height;
        coords.push({ x, y });
      }

      const maxDist = isMobile ? 160 : 230;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = coords[i].x - coords[j].x;
          const dy = coords[i].y - coords[j].y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.12 * sectionIntensity;
            const redEdge = nodes[i].isRed && nodes[j].isRed;
            ctx.strokeStyle = redEdge
              ? `rgba(237, 41, 46, ${alpha * 1.4})`
              : `rgba(255, 255, 255, ${alpha})`;
            ctx.lineWidth = 0.85;
            ctx.beginPath();
            ctx.moveTo(coords[i].x, coords[i].y);
            ctx.lineTo(coords[j].x, coords[j].y);
            ctx.stroke();
          }
        }
      }

      // Draw network nodes
      for (let i = 0; i < nodes.length; i++) {
        const { x, y } = coords[i];
        const n = nodes[i];
        const pulse = prefersReducedMotion ? 1 : 0.75 + 0.25 * Math.sin(elapsed * 2 + n.phase);
        ctx.fillStyle = n.isRed
          ? `rgba(237, 41, 46, ${0.42 * sectionIntensity * pulse})`
          : `rgba(255, 255, 255, ${0.22 * sectionIntensity * pulse})`;
        ctx.beginPath();
        ctx.arc(x, y, n.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Travelling data packets along connected nodes
      if (!prefersReducedMotion) {
        for (let i = 0; i < packets.length; i++) {
          const pkt = packets[i];
          pkt.t += pkt.speed * (dt / 16);
          if (pkt.t >= 1) {
            pkt.t = 0;
            pkt.fromIdx = pkt.toIdx;
            pkt.toIdx = (pkt.toIdx + 3 + (i % 4)) % nodes.length;
          }
          const a = coords[pkt.fromIdx];
          const b = coords[pkt.toIdx];
          if (Math.hypot(a.x - b.x, a.y - b.y) < maxDist * 1.45) {
            const px = a.x + (b.x - a.x) * pkt.t;
            const py = a.y + (b.y - a.y) * pkt.t;
            ctx.fillStyle = pkt.isRed
              ? `rgba(237, 41, 46, ${0.75 * sectionIntensity})`
              : `rgba(255, 255, 255, ${0.55 * sectionIntensity})`;
            ctx.beginPath();
            ctx.arc(px, py, 2.1, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    if (prefersReducedMotion) {
      drawFrame(performance.now());
    } else {
      rafId = requestAnimationFrame(drawFrame);
    }

    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-[1] pointer-events-none"
    />
  );
}
