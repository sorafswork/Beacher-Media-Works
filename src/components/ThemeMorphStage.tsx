import { useEffect, useRef } from 'react';
import {
  createMorphTargetLibrary,
  type MorphSceneId,
  type MorphTargetAsset,
} from '../three/morphTargets';

interface ThemeMorphStageProps {
  ready: boolean;
  hidden?: boolean;
  worksTab: 'projects' | 'industries';
  selectedIndustryId: string;
  selectedServiceId?: string;
}

type AnchorKey = 'home' | 'about' | 'services' | 'works' | 'review' | 'faq' | 'contact';

const ANCHOR_ORDER: AnchorKey[] = [
  'home',
  'about',
  'services',
  'works',
  'review',
  'faq',
  'contact',
];

function smoothstep(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Dual-layer Morph Stage:
 * 1) Background Particle Layer (z-[2], behind <main className="z-10">):
 *    All breaking-down, flying, and reassembling particles render strictly in the
 *    background so they NEVER cover or disturb website words, cards, or crisp vector images.
 * 2) Foreground Vector Stage Layer (z-[12], clipped strictly inside [data-motion-stage] rects):
 *    Displays the crisp assembled Beacher Logo, Laptop System, Services Vectors,
 *    Industry Artwork, Review Shield, FAQ Prism, and Contact Relay unobstructed.
 */
export function ThemeMorphStage({
  ready,
  hidden = false,
  worksTab,
  selectedIndustryId,
  selectedServiceId,
}: ThemeMorphStageProps) {
  const bgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fgCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const libraryRef = useRef<Record<MorphSceneId, MorphTargetAsset> | null>(null);

  const stateRef = useRef({
    ready,
    hidden,
    worksTab,
    selectedIndustryId,
    selectedServiceId,
    introProgress: 0,
    localBurstStart: 0,
    prevTargetKey: '' as string,
    pointerX: 0,
    pointerY: 0,
    smoothPx: 0,
    smoothPy: 0,
  });

  stateRef.current.ready = ready;
  stateRef.current.hidden = hidden;
  stateRef.current.worksTab = worksTab;
  stateRef.current.selectedIndustryId = selectedIndustryId;
  stateRef.current.selectedServiceId = selectedServiceId;

  // Trigger a clean background particle morph burst when switching Works/Industries/Service
  useEffect(() => {
    const key = `${worksTab}:${selectedIndustryId}:${selectedServiceId ?? ''}`;
    if (stateRef.current.prevTargetKey && stateRef.current.prevTargetKey !== key) {
      stateRef.current.localBurstStart = performance.now();
    }
    stateRef.current.prevTargetKey = key;
  }, [worksTab, selectedIndustryId, selectedServiceId]);

  useEffect(() => {
    if (ready) {
      stateRef.current.introProgress = 0;
    }
  }, [ready]);

  useEffect(() => {
    const bgCanvas = bgCanvasRef.current;
    const fgCanvas = fgCanvasRef.current;
    if (!bgCanvas || !fgCanvas) return;
    const bgCtx = bgCanvas.getContext('2d');
    const fgCtx = fgCanvas.getContext('2d');
    if (!bgCtx || !fgCtx) return;

    let rafId = 0;
    let disposed = false;

    const isMobileInit = window.innerWidth < 768;
    const particleCount = isMobileInit ? 760 : 1280;
    const prefersReducedMotion =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Pre-allocated particle chaos seeds for zero-GC animation loop
    const seedAngle = new Float32Array(particleCount);
    const seedRadius = new Float32Array(particleCount);
    const seedPhase = new Float32Array(particleCount);
    const seedSize = new Float32Array(particleCount);
    const seedDrift = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      seedAngle[i] = ((i * 137.508) % 360) * (Math.PI / 180);
      seedRadius[i] = 0.28 + ((i * 53) % 100) / 100 * 0.98;
      seedPhase[i] = ((i * 29) % 100) / 100 * Math.PI * 2;
      seedSize[i] = 1.5 + ((i * 17) % 100) / 100 * 2.2;
      seedDrift[i] = (((i * 41) % 100) / 100 - 0.5) * 2;
    }

    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      for (const canvas of [bgCanvas, fgCanvas]) {
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
      }
    };
    resize();

    const onPointerMove = (e: PointerEvent) => {
      stateRef.current.pointerX = (e.clientX / Math.max(1, width)) * 2 - 1;
      stateRef.current.pointerY = (e.clientY / Math.max(1, height)) * 2 - 1;
    };
    const onTouchMove = (e: TouchEvent) => {
      const touch = e.touches[0];
      if (!touch) return;
      stateRef.current.pointerX = (touch.clientX / Math.max(1, width)) * 2 - 1;
      stateRef.current.pointerY = (touch.clientY / Math.max(1, height)) * 2 - 1;
    };

    const visualViewport = window.visualViewport;
    window.addEventListener('resize', resize);
    window.addEventListener('orientationchange', resize);
    visualViewport?.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });

    createMorphTargetLibrary(particleCount).then((lib) => {
      if (!disposed) {
        libraryRef.current = lib;
      }
    });

    const resolveSceneId = (anchor: AnchorKey): MorphSceneId => {
      if (anchor === 'works') {
        if (stateRef.current.worksTab === 'industries') {
          const id = stateRef.current.selectedIndustryId;
          if (id === 'real-estate') return 'industry-real-estate';
          if (id === 'supermarket') return 'industry-supermarket';
          if (id === 'education') return 'industry-education';
          if (id === 'healthcare') return 'industry-healthcare';
        }
        return 'works-projects';
      }
      return anchor;
    };

    let lastTime = performance.now();

    const tick = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bgCtx.clearRect(0, 0, width, height);

      fgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fgCtx.clearRect(0, 0, width, height);

      const lib = libraryRef.current;
      const st = stateRef.current;

      if (!lib || st.hidden || !st.ready) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      if (st.introProgress < 1) {
        st.introProgress = Math.min(1, st.introProgress + dt * 1.1);
      }

      st.smoothPx = lerp(st.smoothPx, st.pointerX, Math.min(1, dt * 6));
      st.smoothPy = lerp(st.smoothPy, st.pointerY, Math.min(1, dt * 6));

      // Collect live DOM stage rectangles in order
      const stages: Array<{
        anchor: AnchorKey;
        sceneId: MorphSceneId;
        left: number;
        top: number;
        width: number;
        height: number;
        cx: number;
        cy: number;
        drawW: number;
        drawH: number;
      }> = [];

      for (const anchor of ANCHOR_ORDER) {
        const el = document.querySelector<HTMLElement>(`[data-motion-stage="${anchor}"]`);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.width < 40 || rect.height < 40) continue;

        const aspect = 520 / 400;
        let drawW = Math.min(rect.width * 0.96, rect.height * aspect * 0.96);
        let drawH = drawW / aspect;
        if (drawH > rect.height * 0.96) {
          drawH = rect.height * 0.96;
          drawW = drawH * aspect;
        }

        stages.push({
          anchor,
          sceneId: resolveSceneId(anchor),
          left: rect.left,
          top: rect.top,
          width: rect.width,
          height: rect.height,
          cx: rect.left + rect.width / 2,
          cy: rect.top + rect.height / 2,
          drawW,
          drawH,
        });
      }

      if (stages.length === 0) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      const isMobile = width < 768;
      const viewCenter = isMobile ? height * 0.43 : height * 0.46;
      let idxA = 0;
      let idxB = 0;
      let rawT = 0;

      if (window.scrollY <= 36 || viewCenter <= stages[0].cy) {
        idxA = 0;
        idxB = 0;
        rawT = 0;
      } else if (viewCenter >= stages[stages.length - 1].cy) {
        idxA = stages.length - 1;
        idxB = stages.length - 1;
        rawT = 0;
      } else {
        for (let i = 0; i < stages.length - 1; i++) {
          if (viewCenter >= stages[i].cy && viewCenter <= stages[i + 1].cy) {
            idxA = i;
            idxB = i + 1;
            const span = Math.max(1, stages[i + 1].cy - stages[i].cy);
            rawT = (viewCenter - stages[i].cy) / span;
            break;
          }
        }
      }

      const stageA = stages[idxA];
      const stageB = stages[idxB];

      let morphT = 0;
      let scrollBurst = 0;
      let imgAlpha = 1;
      let activeVisual: 'A' | 'B' = 'A';

      if (idxA === idxB || rawT <= 0.2) {
        morphT = 0;
        scrollBurst = 0;
        imgAlpha = 1;
        activeVisual = 'A';
      } else if (rawT >= 0.8) {
        morphT = 1;
        scrollBurst = 0;
        imgAlpha = 1;
        activeVisual = 'B';
      } else {
        const travel = (rawT - 0.2) / 0.6;
        morphT = smoothstep(travel);
        scrollBurst = Math.sin(travel * Math.PI);
        if (travel < 0.24) {
          imgAlpha = 1 - travel / 0.24;
          activeVisual = 'A';
        } else if (travel > 0.76) {
          imgAlpha = (travel - 0.76) / 0.24;
          activeVisual = 'B';
        } else {
          imgAlpha = 0;
        }
      }

      // Interactive switch burst (tabs, industry selector, service switch)
      let localBurst = 0;
      if (st.localBurstStart > 0 && !prefersReducedMotion) {
        const age = (now - st.localBurstStart) / 680;
        if (age < 1) {
          localBurst = Math.sin(age * Math.PI);
          imgAlpha *= Math.max(0, 1 - localBurst * 1.35);
        } else {
          st.localBurstStart = 0;
        }
      }

      // Initial entrance particle assembly on Hero logo
      const introEase = prefersReducedMotion ? 1 : smoothstep(st.introProgress);
      const introScatter = 1 - introEase;
      const totalBurst = prefersReducedMotion
        ? 0
        : Math.min(1.15, scrollBurst + localBurst * 0.65 + introScatter * 0.9);
      imgAlpha *= smoothstep((introEase - 0.48) / 0.52);

      // Trajectory coordinates across the viewport
      const arcOffset =
        Math.sin(morphT * Math.PI) *
        (isMobile ? 16 : 95) *
        (idxA % 2 === 0 ? -1 : 1);
      const curCx = lerp(stageA.cx, stageB.cx, morphT) + arcOffset;
      const curCy = lerp(stageA.cy, stageB.cy, morphT);
      const curW = lerp(stageA.drawW, stageB.drawW, morphT);
      const curH = lerp(stageA.drawH, stageB.drawH, morphT);

      const bobY = prefersReducedMotion ? 0 : Math.sin(now * 0.0018) * 4.5;
      const tiltX = prefersReducedMotion ? 0 : st.smoothPx * 7;
      const tiltY = prefersReducedMotion ? 0 : st.smoothPy * 5;

      // =========================================================================
      // LAYER 1 (BACKGROUND z-[2]): Breakdown & Flight Particles
      // Strictly behind <main className="z-10"> — never overlaps words or content
      // =========================================================================
      const headerClipTop = isMobile ? 64 : 66;
      bgCtx.save();
      bgCtx.beginPath();
      bgCtx.rect(0, headerClipTop, width, Math.max(0, height - headerClipTop));
      bgCtx.clip();

      // Subtle atmospheric spotlight behind current focus
      const glowRadius = Math.max(curW, curH) * 0.62;
      const bgGlow = bgCtx.createRadialGradient(
        curCx + tiltX * 0.6,
        curCy + bobY + tiltY * 0.6,
        glowRadius * 0.08,
        curCx,
        curCy + bobY,
        glowRadius
      );
      bgGlow.addColorStop(0, `rgba(237, 41, 46, ${0.14 - totalBurst * 0.03})`);
      bgGlow.addColorStop(0.55, 'rgba(255, 255, 255, 0.035)');
      bgGlow.addColorStop(1, 'rgba(9, 9, 9, 0)');
      bgCtx.fillStyle = bgGlow;
      bgCtx.beginPath();
      bgCtx.arc(curCx, curCy + bobY, glowRadius, 0, Math.PI * 2);
      bgCtx.fill();

      const assetA = lib[stageA.sceneId];
      const assetB = lib[stageB.sceneId];

      // Background particles shine vividly during breakdown/flight and stay quiet when settled
      const particleOpacity = prefersReducedMotion
        ? 0
        : Math.min(0.95, 0.08 + totalBurst * 0.88);

      if (particleOpacity > 0.02 && assetA.points.length > 0 && assetB.points.length > 0) {
        const spreadMax = Math.min(width, height) * (isMobile ? 0.24 : 0.25);
        const swirlT = now * 0.0032;

        for (let i = 0; i < particleCount; i++) {
          const pA = assetA.points[i % assetA.points.length];
          const pB = assetB.points[i % assetB.points.length];

          const nx = lerp(pA.nx, pB.nx, morphT);
          const ny = lerp(pA.ny, pB.ny, morphT);

          const ang = seedAngle[i] + swirlT * (0.45 + seedDrift[i] * 0.35);
          const scatterR = spreadMax * seedRadius[i] * totalBurst;
          const ox = Math.cos(ang + seedPhase[i]) * scatterR;
          const oy =
            Math.sin(ang + seedPhase[i]) * scatterR * 0.72 +
            seedDrift[i] * scatterR * 0.28;

          const px = curCx + nx * curW + ox + tiltX * (0.55 + ny * 0.4);
          const py = curCy + bobY + ny * curH + oy + tiltY * (0.55 + nx * 0.4);

          if (py < 60 || py > height + 30) continue;

          const r = Math.round(lerp(pA.r, pB.r, morphT));
          const g = Math.round(lerp(pA.g, pB.g, morphT));
          const b = Math.round(lerp(pA.b, pB.b, morphT));

          const alpha =
            particleOpacity *
            (0.68 + 0.32 * Math.sin(seedPhase[i] + now * 0.004));
          const sz = seedSize[i] * (0.85 + totalBurst * 0.55);

          bgCtx.fillStyle = `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
          bgCtx.fillRect(px - sz * 0.5, py - sz * 0.5, sz, sz);
        }
      }
      bgCtx.restore();

      // =========================================================================
      // LAYER 2 (FOREGROUND STAGE z-[12]): Crisp Settled Vector Image / Logo
      // Clipped strictly inside its dedicated [data-motion-stage] box with zero stray dots
      // =========================================================================
      if (imgAlpha > 0.01) {
        const settledStage = activeVisual === 'A' ? stageA : stageB;
        const settledAsset = lib[settledStage.sceneId];
        const clipTop = Math.max(headerClipTop, settledStage.top - 8);
        const clipBottom = settledStage.top + settledStage.height + 8;

        if (clipBottom > clipTop) {
          const drawScaleX = 1 - Math.abs(st.smoothPx) * 0.025;
          const settleScale = lerp(0.92, 1, imgAlpha);

          fgCtx.save();
          fgCtx.beginPath();
          fgCtx.rect(
            settledStage.left - 12,
            clipTop,
            settledStage.width + 24,
            clipBottom - clipTop
          );
          fgCtx.clip();

          fgCtx.globalAlpha = imgAlpha;
          fgCtx.translate(
            settledStage.cx + tiltX * 0.5,
            settledStage.cy + bobY + tiltY * 0.5
          );
          fgCtx.scale(drawScaleX * settleScale, settleScale);
          fgCtx.drawImage(
            settledAsset.canvas,
            -settledStage.drawW / 2,
            -settledStage.drawH / 2,
            settledStage.drawW,
            settledStage.drawH
          );
          fgCtx.restore();
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('orientationchange', resize);
      visualViewport?.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('touchmove', onTouchMove);
    };
  }, []);

  return (
    <>
      <canvas
        ref={bgCanvasRef}
        aria-hidden="true"
        className="fixed inset-0 z-[2] pointer-events-none"
      />
      <canvas
        ref={fgCanvasRef}
        aria-hidden="true"
        className="fixed inset-0 z-[12] pointer-events-none"
      />
    </>
  );
}
