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
 * Rich, lightweight 2D Canvas digital-work backdrop layered behind all sections
 * (including subtle ambient glows in Hero and evolving network waves across the scroll).
 * Tuned for both desktop and mobile viewports so the dark theme feels alive with depth.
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

    const nodeCount = isMobile ? 20 : 34;
    const nodes: NetworkNode[] = Array.from({ length: nodeCount }, (_, i) => ({
      bx: ((i * 37) % 100) / 100,
      by: ((i * 53 + 17) % 100) / 100,
      vx: Math.cos(i * 1.7) * 0.0002,
      vy: Math.sin(i * 1.3) * 0.0002,
      radius: i % 5 === 0 ? 2.8 : 1.8,
      isRed: i % 3 === 0,
      phase: i * 0.7,
    }));

    const packets: SignalPacket[] = Array.from({ length: isMobile ? 6 : 12 }, (_, i) => ({
      fromIdx: (i * 3) % nodeCount,
      toIdx: (i * 3 + 4) % nodeCount,
      t: (i * 0.13) % 1,
      speed: 0.004 + (i % 3) * 0.0014,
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

      // Visible yet tasteful digital depth from Hero through Footer
      const sectionIntensity = Math.min(1, Math.max(0.42, 0.42 + p * 2.8));

      ctx.clearRect(0, 0, width, height);

      // 0. Soft drifting studio light washes (prevents flat/empty black background on desktop & mobile)
      const glowX1 = width * (0.72 + Math.sin(elapsed * 0.18 + p * 3) * 0.12);
      const glowY1 = height * (0.28 + Math.cos(elapsed * 0.15 + p * 2) * 0.14);
      const rad1 = Math.max(width, height) * (isMobile ? 0.52 : 0.44);
      const grad1 = ctx.createRadialGradient(glowX1, glowY1, 0, glowX1, glowY1, rad1);
      grad1.addColorStop(0, 'rgba(237, 41, 46, 0.14)');
      grad1.addColorStop(0.45, 'rgba(237, 41, 46, 0.04)');
      grad1.addColorStop(1, 'rgba(9, 9, 9, 0)');
      ctx.fillStyle = grad1;
      ctx.fillRect(0, 0, width, height);

      const glowX2 = width * (0.22 + Math.cos(elapsed * 0.14 - p * 2.5) * 0.1);
      const glowY2 = height * (0.72 + Math.sin(elapsed * 0.16) * 0.12);
      const rad2 = Math.max(width, height) * (isMobile ? 0.48 : 0.38);
      const grad2 = ctx.createRadialGradient(glowX2, glowY2, 0, glowX2, glowY2, rad2);
      grad2.addColorStop(0, 'rgba(255, 255, 255, 0.06)');
      grad2.addColorStop(0.5, 'rgba(180, 180, 190, 0.018)');
      grad2.addColorStop(1, 'rgba(9, 9, 9, 0)');
      ctx.fillStyle = grad2;
      ctx.fillRect(0, 0, width, height);

      // 1. Subtle architectural telemetry grid drifting slightly with scroll
      const gridSize = isMobile ? 64 : 84;
      const offsetY = -((p * 240) % gridSize);
      ctx.strokeStyle = `rgba(255, 255, 255, ${0.032 * sectionIntensity})`;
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

      // 2. Flowing analytics/marketing signal waves across the canvas
      const waveAlpha = 0.07 + 0.08 * Math.sin(Math.min(1, p * 1.15) * Math.PI);
      for (let w = 0; w < 2; w++) {
        ctx.beginPath();
        ctx.strokeStyle =
          w === 0
            ? `rgba(237, 41, 46, ${waveAlpha})`
            : `rgba(255, 255, 255, ${waveAlpha * 0.5})`;
        ctx.lineWidth = w === 0 ? 1.3 : 0.9;
        const step = isMobile ? 24 : 18;
        for (let x = 0; x <= width; x += step) {
          const norm = x / width;
          const y =
            height * (0.46 + w * 0.14) +
            Math.sin(norm * 5.2 + elapsed * (0.52 + w * 0.2) + p * 6) * (34 + w * 18) +
            Math.cos(norm * 2.5 - elapsed * 0.35) * 18;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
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

      const maxDist = isMobile ? 165 : 235;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = coords[i].x - coords[j].x;
          const dy = coords[i].y - coords[j].y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.15 * sectionIntensity;
            const redEdge = nodes[i].isRed && nodes[j].isRed;
            ctx.strokeStyle = redEdge
              ? `rgba(237, 41, 46, ${alpha * 1.45})`
              : `rgba(255, 255, 255, ${alpha})`;
            ctx.lineWidth = 0.9;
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
        const pulse = prefersReducedMotion ? 1 : 0.72 + 0.28 * Math.sin(elapsed * 2 + n.phase);
        ctx.fillStyle = n.isRed
          ? `rgba(237, 41, 46, ${0.48 * sectionIntensity * pulse})`
          : `rgba(255, 255, 255, ${0.28 * sectionIntensity * pulse})`;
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
              ? `rgba(237, 41, 46, ${0.82 * sectionIntensity})`
              : `rgba(255, 255, 255, ${0.65 * sectionIntensity})`;
            ctx.beginPath();
            ctx.arc(px, py, 2.2, 0, Math.PI * 2);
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
