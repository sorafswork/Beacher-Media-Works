import { useEffect, useRef, useState } from 'react';
import { StorySceneManager } from '../three/StorySceneManager';
import { siteConfig } from '../config/siteConfig';

interface Continuous3DCanvasProps {
  scrollProgress: number;
}

export function Continuous3DCanvas({ scrollProgress }: Continuous3DCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const managerRef = useRef<StorySceneManager | null>(null);
  const [fallbackActive, setFallbackActive] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    try {
      const testCanvas = document.createElement('canvas');
      const hasWebGL = Boolean(
        testCanvas.getContext('webgl2') || testCanvas.getContext('webgl')
      );
      if (!hasWebGL) {
        setFallbackActive(true);
        return;
      }

      const manager = new StorySceneManager(container, {
        reducedMotion: prefersReducedMotion,
        onContextLost: () => setFallbackActive(true),
      });
      managerRef.current = manager;

      return () => {
        manager.dispose();
        managerRef.current = null;
      };
    } catch {
      setFallbackActive(true);
    }
  }, []);

  useEffect(() => {
    managerRef.current?.setScrollProgress(scrollProgress);
  }, [scrollProgress]);

  if (fallbackActive) {
    return (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none flex items-center justify-center overflow-hidden bg-[#090909]"
      >
        <div className="relative flex items-center justify-center opacity-20">
          <div className="w-72 h-72 rounded-full border border-[#ED292E]/40 flex items-center justify-center">
            <img
              src={siteConfig.logoPath}
              alt=""
              className="w-40 h-40 object-contain rounded-2xl bg-white p-3"
              referrerPolicy="no-referrer"
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none"
    />
  );
}
