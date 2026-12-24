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

interface CachedStageRect {
  anchor: AnchorKey;
  left: number;
  docTop: number;
  width: number;
  height: number;
  cx: number;
  docCy: number;
  drawW: number;
  drawH: number;
}

function smoothstep(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * High-performance Dual-Layer Morph Stage:
 * - Zero getBoundingClientRect() calls during scroll! Stage positions are cached
 *   in document coordinates and updated only on resize / layout change.
 * - Restrained particle count & batched color rendering keep scroll butter-smooth
 *   on both desktop and mobile viewports.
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
    layoutDirty: true,
  });

  stateRef.current.ready = ready;
  stateRef.current.hidden = hidden;
  stateRef.current.worksTab = worksTab;
  stateRef.current.selectedIndustryId = selectedIndustryId;
  stateRef.current.selectedServiceId = selectedServiceId;

  // Trigger a calm particle morph pulse when switching tabs/services
  useEffect(() => {
    const key = `${worksTab}:${selectedIndustryId}:${selectedServiceId ?? ''}`;
    if (stateRef.current.prevTargetKey && stateRef.current.prevTargetKey !== key) {
      stateRef.current.localBurstStart = performance.now();
      stateRef.current.layoutDirty = true;
    }
    stateRef.current.prevTargetKey = key;
  }, [worksTab, selectedIndustryId, selectedServiceId]);

  useEffect(() => {
    if (ready) {
      stateRef.current.introProgress = 0;
      stateRef.current.layoutDirty = true;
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
    // Balanced, fast particle count for silky-smooth scrolling
    const particleCount = isMobileInit ? 200 : 380;
    const prefersReducedMotion =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const seedAngle = new Float32Array(particleCount);
    const seedRadius = new Float32Array(particleCount);
    const seedPhase = new Float32Array(particleCount);
    const seedSize = new Float32Array(particleCount);
    const seedDrift = new Float32Array(particleCount);

    for (let i = 0; i < particleCount; i++) {
      seedAngle[i] = ((i * 137.508) % 360) * (Math.PI / 180);
      seedRadius[i] = 0.25 + ((i * 53) % 100) / 100 * 0.85;
      seedPhase[i] = ((i * 29) % 100) / 100 * Math.PI * 2;
      seedSize[i] = isMobileInit
        ? 1.3 + ((i * 17) % 100) / 100 * 1.4
        : 1.5 + ((i * 17) % 100) / 100 * 1.7;
      seedDrift[i] = (((i * 41) % 100) / 100 - 0.5) * 2;
    }

    let width = 0;
    let height = 0;
    let dpr = 1;
    let cachedStages: CachedStageRect[] = [];

    const measureStages = () => {
      const sy = window.scrollY;
      const next: CachedStageRect[] = [];
      const aspect = 520 / 400;

      for (const anchor of ANCHOR_ORDER) {
        const el = document.querySelector<HTMLElement>(`[data-motion-stage="${anchor}"]`);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.width < 36 || rect.height < 36) continue;

        let drawW = Math.min(rect.width * 0.94, rect.height * aspect * 0.94);
        let drawH = drawW / aspect;
        if (drawH > rect.height * 0.94) {
          drawH = rect.height * 0.94;
          drawW = drawH * aspect;
        }

        next.push({
          anchor,
          left: rect.left,
          docTop: rect.top + sy,
          width: rect.width,
          height: rect.height,
          cx: rect.left + rect.width / 2,
          docCy: rect.top + sy + rect.height / 2,
          drawW,
          drawH,
        });
      }
      cachedStages = next;
      stateRef.current.layoutDirty = false;
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const isMobile = width < 768;
      dpr = isMobile ? Math.min(window.devicePixelRatio || 1, 1.25) : Math.min(window.devicePixelRatio || 1, 1.5);
      for (const canvas of [bgCanvas, fgCanvas]) {
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
      }
      stateRef.current.layoutDirty = true;
    };
    resize();

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      stateRef.current.pointerX = (e.clientX / Math.max(1, width)) * 2 - 1;
      stateRef.current.pointerY = (e.clientY / Math.max(1, height)) * 2 - 1;
    };

    const markDirty = () => {
      stateRef.current.layoutDirty = true;
    };

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(markDirty) : null;
    const mainEl = document.querySelector('main');
    if (ro && mainEl) ro.observe(mainEl);

    const visualViewport = window.visualViewport;
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('orientationchange', resize, { passive: true });
    visualViewport?.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    createMorphTargetLibrary(particleCount).then((lib) => {
      if (!disposed) {
        libraryRef.current = lib;
        stateRef.current.layoutDirty = true;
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
    // Re-measure safely if fonts/images finish loading after mount
    const remeasureTimer = window.setTimeout(measureStages, 900);

    const tick = (now: number) => {
      if (disposed) return;
      if (document.hidden) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const lib = libraryRef.current;
      const st = stateRef.current;

      bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      bgCtx.clearRect(0, 0, width, height);

      fgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fgCtx.clearRect(0, 0, width, height);

      if (!lib || st.hidden || !st.ready) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      if (st.layoutDirty || cachedStages.length === 0) {
        measureStages();
      }
      if (cachedStages.length === 0) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      if (st.introProgress < 1) {
        st.introProgress = Math.min(1, st.introProgress + dt * 1.4);
      }

      st.smoothPx = lerp(st.smoothPx, st.pointerX, Math.min(1, dt * 6));
      st.smoothPy = lerp(st.smoothPy, st.pointerY, Math.min(1, dt * 6));

      const sy = window.scrollY;
      const isMobile = width < 768;
      const viewCenter = isMobile ? height * 0.42 : height * 0.46;
      const headerClipTop = width < 640 ? 56 : 64;

      let idxA = 0;
      let idxB = 0;
      let rawT = 0;

      const firstCy = cachedStages[0].docCy - sy;
      const lastCy = cachedStages[cachedStages.length - 1].docCy - sy;

      if (sy <= 24 || viewCenter <= firstCy) {
        idxA = 0;
        idxB = 0;
        rawT = 0;
      } else if (viewCenter >= lastCy) {
        idxA = cachedStages.length - 1;
        idxB = cachedStages.length - 1;
        rawT = 0;
      } else {
        for (let i = 0; i < cachedStages.length - 1; i++) {
          const cyA = cachedStages[i].docCy - sy;
          const cyB = cachedStages[i + 1].docCy - sy;
          if (viewCenter >= cyA && viewCenter <= cyB) {
            idxA = i;
            idxB = i + 1;
            const span = Math.max(1, cyB - cyA);
            rawT = (viewCenter - cyA) / span;
            break;
          }
        }
      }

      const stA = cachedStages[idxA];
      const stB = cachedStages[idxB];
      const cyA = stA.docCy - sy;
      const cyB = stB.docCy - sy;
      const sceneA = resolveSceneId(stA.anchor);
      const sceneB = resolveSceneId(stB.anchor);

      let morphT = 0;
      let scrollBurst = 0;
      let imgAlpha = 1;
      let activeVisual: 'A' | 'B' = 'A';

      if (idxA === idxB || rawT <= 0.24) {
        morphT = 0;
        scrollBurst = 0;
        imgAlpha = 1;
        activeVisual = 'A';
      } else if (rawT >= 0.76) {
        morphT = 1;
        scrollBurst = 0;
        imgAlpha = 1;
        activeVisual = 'B';
      } else {
        const travel = (rawT - 0.24) / 0.52;
        morphT = smoothstep(travel);
        scrollBurst = Math.sin(travel * Math.PI) * 0.72;
        if (travel < 0.28) {
          imgAlpha = 1 - travel / 0.28;
          activeVisual = 'A';
        } else if (travel > 0.72) {
          imgAlpha = (travel - 0.72) / 0.28;
          activeVisual = 'B';
        } else {
          imgAlpha = 0;
        }
      }

      // Gentle local switch pulse
      let localBurst = 0;
      if (st.localBurstStart > 0 && !prefersReducedMotion) {
        const age = (now - st.localBurstStart) / 520;
        if (age < 1) {
          localBurst = Math.sin(age * Math.PI) * 0.55;
          imgAlpha *= Math.max(0.25, 1 - localBurst);
        } else {
          st.localBurstStart = 0;
        }
      }

      // Calm entrance assembly
      const introEase = prefersReducedMotion ? 1 : smoothstep(st.introProgress);
      const introScatter = 1 - introEase;
      const totalBurst = prefersReducedMotion
        ? 0
        : Math.min(0.85, scrollBurst + localBurst + introScatter * 0.65);
      imgAlpha *= smoothstep((introEase - 0.32) / 0.68);

      const arcOffset =
        Math.sin(morphT * Math.PI) *
        (isMobile ? 10 : 48) *
        (idxA % 2 === 0 ? -1 : 1);
      const curCx = lerp(stA.cx, stB.cx, morphT) + arcOffset;
      const curCy = lerp(cyA, cyB, morphT);
      const curW = lerp(stA.drawW, stB.drawW, morphT);
      const curH = lerp(stA.drawH, stB.drawH, morphT);

      const bobY = prefersReducedMotion ? 0 : Math.sin(now * 0.0014) * 2.5;
      const tiltX = prefersReducedMotion || isMobile ? 0 : st.smoothPx * 4;
      const tiltY = prefersReducedMotion || isMobile ? 0 : st.smoothPy * 2.5;

      // =========================================================================
      // LAYER 1 (BACKGROUND z-[2]): Batched Calm Breakdown Particles
      // Two color batches (crimson + crisp white) = near-zero GC & fast 60fps
      // =========================================================================
      const particleOpacity = prefersReducedMotion
        ? 0
        : Math.min(0.68, 0.03 + totalBurst * 0.62);

      const assetA = lib[sceneA];
      const assetB = lib[sceneB];

      if (
        particleOpacity > 0.05 &&
        assetA.points.length > 0 &&
        assetB.points.length > 0
      ) {
        const spreadMax = Math.min(width, height) * (isMobile ? 0.14 : 0.18);
        const swirlT = now * 0.0022;

        bgCtx.save();
        bgCtx.beginPath();
        bgCtx.rect(0, headerClipTop, width, Math.max(0, height - headerClipTop));
        bgCtx.clip();

        // Batch 1: Crimson particles
        bgCtx.fillStyle = `rgba(237,41,46,${particleOpacity.toFixed(2)})`;
        bgCtx.beginPath();
        for (let i = 0; i < particleCount; i++) {
          const pA = assetA.points[i % assetA.points.length];
          const pB = assetB.points[i % assetB.points.length];
          const isCrimson =
            lerp(pA.r, pB.r, morphT) - lerp(pA.g, pB.g, morphT) > 45;
          if (!isCrimson) continue;

          const nx = lerp(pA.nx, pB.nx, morphT);
          const ny = lerp(pA.ny, pB.ny, morphT);
          const ang = seedAngle[i] + swirlT * (0.35 + seedDrift[i] * 0.25);
          const scatterR = spreadMax * seedRadius[i] * totalBurst;
          const px = curCx + nx * curW + Math.cos(ang + seedPhase[i]) * scatterR + tiltX * 0.4;
          const py =
            curCy +
            bobY +
            ny * curH +
            Math.sin(ang + seedPhase[i]) * scatterR * 0.68 +
            tiltY * 0.4;
          if (py < headerClipTop || py > height + 20) continue;
          const sz = seedSize[i] * (0.9 + totalBurst * 0.35);
          bgCtx.rect(px - sz * 0.5, py - sz * 0.5, sz, sz);
        }
        bgCtx.fill();

        // Batch 2: White / silver particles
        bgCtx.fillStyle = `rgba(235,235,240,${(particleOpacity * 0.85).toFixed(2)})`;
        bgCtx.beginPath();
        for (let i = 0; i < particleCount; i++) {
          const pA = assetA.points[i % assetA.points.length];
          const pB = assetB.points[i % assetB.points.length];
          const isCrimson =
            lerp(pA.r, pB.r, morphT) - lerp(pA.g, pB.g, morphT) > 45;
          if (isCrimson) continue;

          const nx = lerp(pA.nx, pB.nx, morphT);
          const ny = lerp(pA.ny, pB.ny, morphT);
          const ang = seedAngle[i] + swirlT * (0.35 + seedDrift[i] * 0.25);
          const scatterR = spreadMax * seedRadius[i] * totalBurst;
          const px = curCx + nx * curW + Math.cos(ang + seedPhase[i]) * scatterR + tiltX * 0.4;
          const py =
            curCy +
            bobY +
            ny * curH +
            Math.sin(ang + seedPhase[i]) * scatterR * 0.68 +
            tiltY * 0.4;
          if (py < headerClipTop || py > height + 20) continue;
          const sz = seedSize[i] * (0.85 + totalBurst * 0.3);
          bgCtx.rect(px - sz * 0.5, py - sz * 0.5, sz, sz);
        }
        bgCtx.fill();
        bgCtx.restore();
      }

      // =========================================================================
      // LAYER 2 (FOREGROUND STAGE z-[12]): Crisp Settled Vector Image / Logo
      // =========================================================================
      if (imgAlpha > 0.01) {
        const sStage = activeVisual === 'A' ? stA : stB;
        const sSceneId = activeVisual === 'A' ? sceneA : sceneB;
        const settledAsset = lib[sSceneId];
        const stageTop = sStage.docTop - sy;
        const stageCy = sStage.docCy - sy;
        const clipTop = Math.max(headerClipTop, stageTop - 6);
        const clipBottom = stageTop + sStage.height + 6;

        if (clipBottom > clipTop && clipTop < height && clipBottom > 0) {
          const settleScale = lerp(0.95, 1, imgAlpha);

          fgCtx.save();
          fgCtx.beginPath();
          fgCtx.rect(
            sStage.left - 8,
            clipTop,
            sStage.width + 16,
            clipBottom - clipTop
          );
          fgCtx.clip();

          fgCtx.globalAlpha = imgAlpha;
          fgCtx.translate(sStage.cx + tiltX * 0.4, stageCy + bobY + tiltY * 0.4);
          fgCtx.scale(settleScale, settleScale);
          fgCtx.drawImage(
            settledAsset.canvas,
            -sStage.drawW / 2,
            -sStage.drawH / 2,
            sStage.drawW,
            sStage.drawH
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
      window.clearTimeout(remeasureTimer);
      ro?.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('orientationchange', resize);
      visualViewport?.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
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
