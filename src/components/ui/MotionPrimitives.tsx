import { useRef, useState, useEffect, type ReactNode, type MouseEvent } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type HTMLMotionProps,
} from 'motion/react';

function useMotionEnvironment() {
  const [env, setEnv] = useState({ canHover: false, reducedMotion: false });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    setEnv({ canHover: !reduced && finePointer, reducedMotion: reduced });
  }, []);

  return env;
}

interface MagneticButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  children: ReactNode;
  strength?: number;
  ambientSheen?: boolean;
}

/**
 * Animated CTA button with magnetic cursor pull + glow on desktop,
 * periodic ambient sheen sweep + crisp spring tap feedback on both desktop & mobile.
 */
export function MagneticButton({
  children,
  className = '',
  strength = 0.22,
  ambientSheen = true,
  type = 'button',
  ...props
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement | null>(null);
  const { canHover, reducedMotion } = useMotionEnvironment();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 280, damping: 18, mass: 0.35 });
  const y = useSpring(rawY, { stiffness: 280, damping: 18, mass: 0.35 });

  const handleMouseMove = (e: MouseEvent<HTMLButtonElement>) => {
    if (!canHover || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    rawX.set(Math.max(-8, Math.min(8, dx * strength)));
    rawY.set(Math.max(-6, Math.min(6, dy * strength)));
    props.onMouseMove?.(e);
  };

  const handleMouseLeave = (e: MouseEvent<HTMLButtonElement>) => {
    rawX.set(0);
    rawY.set(0);
    props.onMouseLeave?.(e);
  };

  return (
    <motion.button
      ref={ref}
      type={type}
      style={canHover ? { x, y } : undefined}
      whileHover={
        canHover
          ? {
              y: -2,
              scale: 1.02,
              boxShadow: '0 10px 28px -8px rgba(237, 41, 46, 0.45)',
            }
          : undefined
      }
      whileTap={reducedMotion ? undefined : { scale: 0.96 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`group relative overflow-hidden ${className}`}
      {...props}
    >
      {/* Animated hover diagonal sweep */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 ease-out bg-gradient-to-r from-transparent via-white/22 to-transparent"
      />
      {/* Periodic subtle ambient sheen so CTAs remain visibly kinetic on mobile touchscreens */}
      {ambientSheen && !reducedMotion && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-1/2 animate-cta-sheen bg-gradient-to-r from-transparent via-white/12 to-transparent"
        />
      )}
      <span className="relative z-10 inline-flex items-center justify-center gap-2.5 w-full">
        {children}
      </span>
    </motion.button>
  );
}

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  maxTiltDeg?: number;
}

/**
 * 3D perspective tilt card with dynamic cursor spotlight on desktop
 * and crisp tactile tap feedback + crimson border depth on mobile.
 */
export function TiltCard({
  children,
  className = '',
  maxTiltDeg = 3.8,
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { canHover, reducedMotion } = useMotionEnvironment();
  const [spot, setSpot] = useState<{ x: number; y: number; active: boolean }>({
    x: 50,
    y: 50,
    active: false,
  });

  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);

  const rotateX = useSpring(useTransform(py, [0, 1], [maxTiltDeg, -maxTiltDeg]), {
    stiffness: 240,
    damping: 20,
  });
  const rotateY = useSpring(useTransform(px, [0, 1], [-maxTiltDeg, maxTiltDeg]), {
    stiffness: 240,
    damping: 20,
  });

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!canHover || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / Math.max(rect.width, 1);
    const ny = (e.clientY - rect.top) / Math.max(rect.height, 1);
    px.set(nx);
    py.set(ny);
    setSpot({ x: nx * 100, y: ny * 100, active: true });
  };

  const handleMouseLeave = () => {
    px.set(0.5);
    py.set(0.5);
    setSpot((prev) => ({ ...prev, active: false }));
  };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={
        canHover
          ? {
              rotateX,
              rotateY,
              transformPerspective: 900,
              transformStyle: 'preserve-3d',
            }
          : undefined
      }
      whileHover={
        canHover
          ? {
              y: -4,
              boxShadow: '0 14px 36px -14px rgba(237, 41, 46, 0.25)',
            }
          : undefined
      }
      whileTap={reducedMotion ? undefined : { scale: 0.99 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className={`relative ${className}`}
    >
      {/* Subtle interactive surface spotlight on pointer hover */}
      {canHover && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] transition-opacity duration-300"
          style={{
            opacity: spot.active ? 1 : 0,
            background: `radial-gradient(280px circle at ${spot.x}% ${spot.y}%, rgba(237, 41, 46, 0.1), transparent 70%)`,
          }}
        />
      )}
      {children}
    </motion.div>
  );
}
