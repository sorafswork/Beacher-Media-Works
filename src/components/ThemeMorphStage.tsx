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

export function ThemeMorphStage({
  ready,
  hidden = false,
  worksTab,
  selectedIndustryId,
  selectedServiceId,
}: ThemeMorphStageProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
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

  // Trigger a crisp local particle dissolve -> reassemble whenever user switches Works/Industries/Service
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
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let disposed = false;

    const isMobileInit = window.innerWidth < 768;
    const particleCount = isMobileInit ? 720 : 1200;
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
      seedRadius[i] = 0.28 + ((i * 53) % 100) / 100 * 0.95;
      seedPhase[i] = ((i * 29) % 100) / 100 * Math.PI * 2;
      seedSize[i] = 1.4 + ((i * 17) % 100) / 100 * 2.1;
      seedDrift[i] = (((i * 41) % 100) / 100 - 0.5) * 2;
    }

    let width = 0;
    let height = 0;
    let dpr = 1;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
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

    window.addEventListener('resize', resize);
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

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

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

      // Compute anchor framing around upper-middle viewport focus
      const viewCenter = height * 0.46;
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

      // Stay crisp when dwelling near a section; dissolve, fly, and reassemble cleanly in between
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
        const travel = (rawT - 0.2) / 0.6; // 0..1
        morphT = smoothstep(travel);
        scrollBurst = Math.sin(travel * Math.PI); // 0 -> 1 -> 0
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

      // Smooth flying trajectory between Stage A and Stage B rects
      const arcOffset = Math.sin(morphT * Math.PI) * (width < 768 ? 28 : 95) * (idxA % 2 === 0 ? -1 : 1);
      const curCx = lerp(stageA.cx, stageB.cx, morphT) + arcOffset;
      const curCy = lerp(stageA.cy, stageB.cy, morphT);
      const curW = lerp(stageA.drawW, stageB.drawW, morphT);
      const curH = lerp(stageA.drawH, stageB.drawH, morphT);

      const bobY = prefersReducedMotion ? 0 : Math.sin(now * 0.0018) * 4.5;
      const tiltX = prefersReducedMotion ? 0 : st.smoothPx * 7;
      const tiltY = prefersReducedMotion ? 0 : st.smoothPy * 5;

      // Clip gracefully below fixed 64px top navbar so particles never clash with header text
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 66, width, Math.max(0, height - 66));
      ctx.clip();

      // Subtle studio spotlight under the current focal stage
      const glowRadius = Math.max(curW, curH) * 0.56;
      const bgGlow = ctx.createRadialGradient(
        curCx + tiltX * 0.6,
        curCy + bobY + tiltY * 0.6,
        glowRadius * 0.08,
        curCx,
        curCy + bobY,
        glowRadius
      );
      bgGlow.addColorStop(0, `rgba(237, 41, 46, ${0.14 - totalBurst * 0.04})`);
      bgGlow.addColorStop(0.55, 'rgba(255, 255, 255, 0.035)');
      bgGlow.addColorStop(1, 'rgba(9, 9, 9, 0)');
      ctx.fillStyle = bgGlow;
      ctx.beginPath();
      ctx.arc(curCx, curCy + bobY, glowRadius, 0, Math.PI * 2);
      ctx.fill();

      const assetA = lib[stageA.sceneId];
      const assetB = lib[stageB.sceneId];

      // 1. Render Morphing Particle Stream (visible during assembly, scroll breaking, and transition)
      const particleOpacity = prefersReducedMotion
        ? 0
        : Math.max(0.22, Math.min(1, 0.25 + totalBurst * 0.85));

      if (particleOpacity > 0.02 && assetA.points.length > 0 && assetB.points.length > 0) {
        const spreadMax = Math.min(width, height) * (width < 768 ? 0.26 : 0.24);
        const swirlT = now * 0.0032;

        for (let i = 0; i < particleCount; i++) {
          const pA = assetA.points[i % assetA.points.length];
          const pB = assetB.points[i % assetB.points.length];

          const nx = lerp(pA.nx, pB.nx, morphT);
          const ny = lerp(pA.ny, pB.ny, morphT);

          // Swirl curl dispersion when breaking apart between sections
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

          // Particles subtly fade back behind crisp settled illustration, brighten during mid-flight morph
          const alpha =
            particleOpacity *
            Math.max(0.18, 1 - imgAlpha * 0.76) *
            (0.65 + 0.35 * Math.sin(seedPhase[i] + now * 0.004));

          const sz = seedSize[i] * (0.85 + totalBurst * 0.55);

          ctx.fillStyle = `rgba(${r},${g},${b},${alpha.toFixed(3)})`;
          ctx.fillRect(px - sz * 0.5, py - sz * 0.5, sz, sz);
        }
      }

      // 2. Crisp Settled Vector / Logo Artwork (fades in seamlessly once particles merge)
      if (imgAlpha > 0.01) {
        const settledStage = activeVisual === 'A' ? stageA : stageB;
        const settledAsset = lib[settledStage.sceneId];
        const drawScaleX = 1 - Math.abs(st.smoothPx) * 0.025;

        ctx.save();
        ctx.globalAlpha = imgAlpha;
        ctx.translate(curCx + tiltX * 0.5, curCy + bobY + tiltY * 0.5);
        ctx.scale(drawScaleX, 1);
        ctx.drawImage(settledAsset.canvas, -curW / 2, -curH / 2, curW, curH);
        ctx.restore();
      }

      ctx.restore();
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('touchmove', onTouchMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-20 pointer-events-none"
    />
  );
}
