import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { siteConfig } from '../config/siteConfig';

interface SplashScreenProps {
  onComplete: () => void;
}

interface LogoParticle {
  // Scattered start / disperse end position
  sx: number;
  sy: number;
  ex: number;
  ey: number;
  // Assembled logo target position
  tx: number;
  ty: number;
  // Current position
  x: number;
  y: number;
  size: number;
  color: string;
  delay: number;
}

export function SplashScreen({ onComplete }: SplashScreenProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<'assembling' | 'holding' | 'dispersing' | 'done'>('assembling');
  const [logoLoaded, setLogoLoaded] = useState(false);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setProgress(100);
      setLogoLoaded(true);
      const t = window.setTimeout(() => {
        setPhase('done');
        onComplete();
      }, 450);
      return () => window.clearTimeout(t);
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let disposed = false;
    let rafId = 0;

    const width = window.innerWidth;
    const height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const particles: LogoParticle[] = [];
    const startTime = performance.now();

    // Responsive target box for the transparent logo mark + wordmark
    const targetBoxSize = Math.min(width * 0.52, height * 0.44, 300);
    const centerX = width / 2;
    const centerY = height / 2 - 14;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = siteConfig.logoPath;

    const buildParticlesFromImage = (loadedImg: HTMLImageElement) => {
      const sampleSize = 140;
      const offscreen = document.createElement('canvas');
      offscreen.width = sampleSize;
      offscreen.height = sampleSize;
      const octx = offscreen.getContext('2d');
      if (!octx) return;

      const aspect = loadedImg.naturalWidth / Math.max(loadedImg.naturalHeight, 1);
      let drawW = sampleSize;
      let drawH = sampleSize;
      if (aspect > 1) {
        drawH = sampleSize / aspect;
      } else {
        drawW = sampleSize * aspect;
      }
      const ox = (sampleSize - drawW) / 2;
      const oy = (sampleSize - drawH) / 2;
      octx.drawImage(loadedImg, ox, oy, drawW, drawH);

      const imgData = octx.getImageData(0, 0, sampleSize, sampleSize).data;
      const step = width < 768 ? 3 : 2;
      const scale = targetBoxSize / sampleSize;

      for (let py = 0; py < sampleSize; py += step) {
        for (let px = 0; px < sampleSize; px += step) {
          const idx = (py * sampleSize + px) * 4;
          const r = imgData[idx];
          const g = imgData[idx + 1];
          const b = imgData[idx + 2];
          const a = imgData[idx + 3];
          if (a < 95) continue;

          const tx = centerX + (px - sampleSize / 2) * scale;
          const ty = centerY + (py - sampleSize / 2) * scale;

          const angle = Math.atan2(ty - centerY, tx - centerX) + (Math.random() - 0.5) * 0.8;
          const dist = Math.max(width, height) * (0.35 + Math.random() * 0.45);
          const sx = centerX + Math.cos(angle) * dist;
          const sy = centerY + Math.sin(angle) * dist;

          const outAngle = Math.atan2(ty - centerY, tx - centerX) + (Math.random() - 0.5) * 0.45;
          const outDist = Math.max(width, height) * (0.45 + Math.random() * 0.55);
          const ex = centerX + Math.cos(outAngle) * outDist;
          const ey = centerY + Math.sin(outAngle) * outDist;

          // Keep original Beacher Red (#ED292E) or crisp White particles matching sampled pixel hue
          const isBrandRed = r > g + 45 && r > b + 45;
          particles.push({
            sx,
            sy,
            ex,
            ey,
            tx,
            ty,
            x: sx,
            y: sy,
            size: width < 768 ? 1.85 : 1.7,
            color: isBrandRed ? '#ED292E' : '#FFFFFF',
            delay: Math.random() * 0.25,
          });
        }
      }
    };

    const ASSEMBLE_MS = 1050;
    const HOLD_MS = 520;
    const DISPERSE_MS = 620;

    let currentPhase: 'assembling' | 'holding' | 'dispersing' = 'assembling';

    const animate = (now: number) => {
      if (disposed) return;
      const elapsed = now - startTime;

      ctx.clearRect(0, 0, width, height);

      if (elapsed < ASSEMBLE_MS) {
        const rawP = Math.min(elapsed / ASSEMBLE_MS, 1);
        setProgress(Math.round(rawP * 85));

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const localP = Math.max(0, Math.min(1, (rawP - p.delay * 0.5) / (1 - p.delay * 0.5)));
          const eased = 1 - Math.pow(1 - localP, 3);
          p.x = p.sx + (p.tx - p.sx) * eased;
          p.y = p.sy + (p.ty - p.sy) * eased;

          ctx.globalAlpha = Math.min(1, localP * 1.4);
          ctx.fillStyle = p.color;
          ctx.fillRect(p.x, p.y, p.size, p.size);
        }
      } else if (elapsed < ASSEMBLE_MS + HOLD_MS) {
        if (currentPhase !== 'holding') {
          currentPhase = 'holding';
          setPhase('holding');
        }
        const holdP = (elapsed - ASSEMBLE_MS) / HOLD_MS;
        setProgress(85 + Math.round(holdP * 15));

        // Fade canvas particles slightly as razor-sharp transparent asset settles in
        const particleAlpha = Math.max(0.25, 1 - holdP * 0.75);
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          ctx.globalAlpha = particleAlpha;
          ctx.fillStyle = p.color;
          ctx.fillRect(p.x, p.y, p.size, p.size);
        }
      } else if (elapsed < ASSEMBLE_MS + HOLD_MS + DISPERSE_MS) {
        if (currentPhase !== 'dispersing') {
          currentPhase = 'dispersing';
          setPhase('dispersing');
          setProgress(100);
        }
        const dispP = Math.min((elapsed - ASSEMBLE_MS - HOLD_MS) / DISPERSE_MS, 1);
        const eased = Math.pow(dispP, 2.2);

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.x = p.tx + (p.ex - p.tx) * eased;
          p.y = p.ty + (p.ey - p.ty) * eased;
          ctx.globalAlpha = Math.max(0, 1 - dispP);
          ctx.fillStyle = p.color;
          ctx.fillRect(p.x, p.y, p.size * (1 + dispP * 0.4), p.size * (1 + dispP * 0.4));
        }
      } else {
        setPhase('done');
        onComplete();
        return;
      }

      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(animate);
    };

    img.onload = () => {
      if (disposed) return;
      setLogoLoaded(true);
      buildParticlesFromImage(img);
      rafId = requestAnimationFrame(animate);
    };

    img.onerror = () => {
      if (disposed) return;
      setLogoLoaded(true);
      // Fallback orbital particles if image failed to load
      for (let i = 0; i < 160; i++) {
        const a = (i / 160) * Math.PI * 2;
        const r = 64 + (i % 5) * 10;
        particles.push({
          sx: centerX + Math.cos(a) * 420,
          sy: centerY + Math.sin(a) * 420,
          ex: centerX + Math.cos(a) * 520,
          ey: centerY + Math.sin(a) * 520,
          tx: centerX + Math.cos(a) * r,
          ty: centerY + Math.sin(a) * r,
          x: centerX,
          y: centerY,
          size: 2,
          color: i % 3 === 0 ? '#ED292E' : '#FFFFFF',
          delay: (i % 10) * 0.02,
        });
      }
      rafId = requestAnimationFrame(animate);
    };

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
    };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {phase !== 'done' && (
        <motion.div
          key="bmw-splash"
          initial={{ opacity: 1 }}
          animate={{ opacity: phase === 'dispersing' ? 0 : 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[100] bg-[#090909] flex flex-col items-center justify-center overflow-hidden select-none"
          aria-label="Loading Beacher Media Works"
        >
          {/* Particle Assembly / Dispersion Canvas */}
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
          />

          {/* Crisp Original Transparent Logo Asset appearing at peak assembly */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{
              opacity: logoLoaded && phase === 'holding' ? 1 : 0,
              scale: phase === 'holding' ? 1 : phase === 'dispersing' ? 1.06 : 0.94,
            }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex items-center justify-center pointer-events-none -translate-y-3.5"
            style={{ width: 'min(52vw, 44vh, 300px)', height: 'min(52vw, 44vh, 300px)' }}
          >
            <img
              src={siteConfig.logoPath}
              alt="Beacher Media Works"
              className="w-full h-full object-contain"
              referrerPolicy="no-referrer"
            />
          </motion.div>

          {/* Subtle Hairline Loading Indicator */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: phase === 'dispersing' ? 0 : 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="absolute bottom-12 left-1/2 -translate-x-1/2 w-52 sm:w-64 flex flex-col items-center gap-2.5 z-10"
          >
            <div className="w-full h-[2px] bg-[#292929] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#ED292E] transition-[width] duration-100 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="w-full flex items-center justify-between text-[11px] text-[#A0A0A0] font-mono-tabular tracking-wider">
              <span>{siteConfig.companyName}</span>
              <span>{progress}%</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
