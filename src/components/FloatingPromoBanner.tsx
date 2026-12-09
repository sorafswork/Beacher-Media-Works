import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ArrowRight } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { trackCtaInteraction } from '../lib/analytics';

const PROMO_DISMISS_KEY = 'bmw_promo_dismissed_v1';

interface FloatingPromoBannerProps {
  ready: boolean;
  hidden?: boolean;
  onNavigateTarget: (targetId: string) => void;
}

export function FloatingPromoBanner({
  ready,
  hidden = false,
  onNavigateTarget,
}: FloatingPromoBannerProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!siteConfig.promoBanner.enabled || !ready) return;

    try {
      if (sessionStorage.getItem(PROMO_DISMISS_KEY)) {
        return;
      }
    } catch {
      // Ignore storage access errors
    }

    const timer = window.setTimeout(() => {
      setVisible(true);
    }, 1800);

    return () => window.clearTimeout(timer);
  }, [ready]);

  const handleDismiss = () => {
    try {
      sessionStorage.setItem(PROMO_DISMISS_KEY, '1');
    } catch {
      // Ignore
    }
    setVisible(false);
  };

  const handleCtaClick = () => {
    trackCtaInteraction('Floating Promo Banner CTA', '/promo-banner');
    onNavigateTarget(siteConfig.promoBanner.targetId);
  };

  const shouldRender = visible && !hidden && siteConfig.promoBanner.enabled;

  return (
    <AnimatePresence>
      {shouldRender && (
        <motion.aside
          key="bmw-promo-banner"
          aria-label="Agency promotion"
          initial={{ opacity: 0, y: 20, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.96 }}
          whileHover={{ y: -3 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 w-[min(312px,calc(100vw-2rem))] rounded-xl bg-[#141414] border border-[#292929] hover:border-[#ED292E]/60 hover:shadow-[0_16px_38px_-14px_rgba(237,41,46,0.3)] transition-[border-color,box-shadow] shadow-2xl overflow-hidden"
        >
          {/* Subtle Top Crimson Hairline Accent */}
          <div className="h-[2px] w-full bg-[#ED292E]" />

          <div className="p-4 pr-11 relative space-y-2.5">
            <button
              type="button"
              onClick={handleDismiss}
              aria-label="Close promotional banner"
              className="absolute top-2.5 right-2.5 min-w-[32px] min-h-[32px] inline-flex items-center justify-center p-1.5 rounded-md text-[#A0A0A0] hover:text-white hover:bg-[#1B1B1B] active:scale-95 transition-all cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>

            <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#ED292E]">
              {siteConfig.promoBanner.kicker}
            </div>

            <p className="text-xs text-[#E5E5E5] leading-relaxed">
              {siteConfig.promoBanner.message}
            </p>

            {siteConfig.promoBanner.ctaLabel && (
              <div className="pt-0.5">
                <button
                  type="button"
                  onClick={handleCtaClick}
                  className="inline-flex items-center gap-1.5 min-h-[36px] text-xs font-semibold text-white hover:text-[#ED292E] active:scale-95 transition-all group cursor-pointer"
                >
                  <span>{siteConfig.promoBanner.ctaLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#ED292E] transition-transform duration-200 group-hover:translate-x-1" />
                </button>
              </div>
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
