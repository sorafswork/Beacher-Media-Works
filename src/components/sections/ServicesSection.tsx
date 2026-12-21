import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, CheckCircle2, Sparkles } from 'lucide-react';
import {
  DEDICATED_SERVICES,
  PACKAGES_DATA,
  AD_MANAGEMENT_CHARGES,
} from '../../data/agencyData';
import { siteConfig } from '../../config/siteConfig';
import { trackCtaInteraction } from '../../lib/analytics';
import { TiltCard, MagneticButton } from '../ui/MotionPrimitives';

interface ServicesSectionProps {
  selectedServiceId: string;
  onSelectServiceId: (id: string) => void;
  onEnquireService: (serviceTitle: string) => void;
}

type CategoryFilter = 'All' | 'Digital Marketing' | 'Creative & Content' | 'Digital Solutions';

const CATEGORIES: CategoryFilter[] = [
  'All',
  'Digital Marketing',
  'Creative & Content',
  'Digital Solutions',
];

export function ServicesSection({
  selectedServiceId,
  onSelectServiceId,
  onEnquireService,
}: ServicesSectionProps) {
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('All');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const filteredServices =
    categoryFilter === 'All'
      ? DEDICATED_SERVICES
      : DEDICATED_SERVICES.filter((s) => s.category === categoryFilter);

  const activeService =
    DEDICATED_SERVICES.find((s) => s.id === selectedServiceId) || DEDICATED_SERVICES[0];

  const bannerImageSrc = failedImages[activeService.imagePath]
    ? siteConfig.studioImage
    : activeService.imagePath;

  return (
    <section
      id="services"
      data-scene="services"
      className="relative py-20 sm:py-24 lg:py-32 border-t border-[#292929] bg-[#141414]/42 bg-studio-radial"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-6 lg:px-12 space-y-14 sm:space-y-16">
        {/* Header, Category Filter & Services Vector Motion Stage */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
        >
          <div className="lg:col-span-7 space-y-5">
            <div className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#ED292E]">
                Scene 03 · Digital Marketing System
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white">
                Ten connected capabilities working as one growth engine.
              </h2>
              <p className="text-base text-[#A0A0A0] leading-relaxed">
                Every service operates inside a unified creative and performance architecture—from brand
                design and video production to search visibility and WhatsApp conversion.
              </p>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {CATEGORIES.map((cat) => {
                const isActive = categoryFilter === cat;
                return (
                  <motion.button
                    key={cat}
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setCategoryFilter(cat)}
                    className={`relative px-3.5 py-2 min-h-[38px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      isActive
                        ? 'text-white'
                        : 'bg-[#1B1B1B] text-[#A0A0A0] hover:text-white border border-[#292929] hover:border-[#444]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="services-category-active"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        className="absolute inset-0 rounded-lg bg-[#ED292E]"
                      />
                    )}
                    <span className="relative z-10">{cat}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div
              data-motion-stage="services"
              aria-hidden="true"
              className="w-full h-[195px] sm:h-[250px] lg:h-[290px]"
            />
          </div>
        </motion.div>

        {/* Interactive Split: 10-Service Selector + Active Service Detail Studio */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.65, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
        >
          {/* Left: Service Index List */}
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
            {filteredServices.map((service) => {
              const isSelected = service.id === activeService.id;
              return (
                <motion.button
                  key={service.id}
                  type="button"
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.985 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  onClick={() => onSelectServiceId(service.id)}
                  className={`relative w-full text-left px-4 py-3.5 min-h-[48px] rounded-xl border transition-colors flex items-center justify-between gap-4 cursor-pointer overflow-hidden ${
                    isSelected
                      ? 'bg-[#1B1B1B] border-[#ED292E] text-white shadow-[0_6px_22px_-10px_rgba(237,41,46,0.45)]'
                      : 'bg-[#090909]/80 border-[#292929] text-[#A0A0A0] hover:text-white hover:border-[#ED292E]/50'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span
                      className={`font-mono-tabular text-xs font-semibold transition-colors ${
                        isSelected ? 'text-[#ED292E]' : 'text-[#666]'
                      }`}
                    >
                      {service.index}
                    </span>
                    <span className="text-sm font-semibold truncate">{service.title}</span>
                  </div>
                  <span className="text-[11px] text-[#A0A0A0] hidden sm:inline shrink-0">
                    {service.category}
                  </span>
                </motion.button>
              );
            })}
          </div>

          {/* Right: Active Service Deep Detail */}
          <div className="lg:col-span-7 rounded-2xl bg-[#1B1B1B] border border-[#292929] overflow-hidden group/studio">
            {/* Service-Specific Studio Visual Strip */}
            <div className="relative h-52 sm:h-64 overflow-hidden border-b border-[#292929] bg-[#090909]">
              <AnimatePresence mode="wait">
                <motion.img
                  key={activeService.id}
                  initial={{ opacity: 0.25, scale: 1.06 }}
                  animate={{ opacity: 0.85, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.02 }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                  src={bannerImageSrc}
                  alt={activeService.imageAlt}
                  onError={() =>
                    setFailedImages((prev) => ({
                      ...prev,
                      [activeService.imagePath]: true,
                    }))
                  }
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover/studio:scale-105"
                  referrerPolicy="no-referrer"
                />
              </AnimatePresence>
              <div className="absolute inset-0 bg-gradient-to-t from-[#1B1B1B] via-[#1B1B1B]/45 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 sm:bottom-5 sm:left-6 sm:right-6 flex flex-wrap items-end justify-between gap-2 sm:gap-4">
                <div>
                  <div className="text-xs font-medium text-[#ED292E] mb-1">
                    {activeService.index} · {activeService.category}
                  </div>
                  <h3 className="font-display text-xl sm:text-3xl font-bold text-white">
                    {activeService.title}
                  </h3>
                </div>
                <span className="text-xs text-[#C8C8C8]">{activeService.visualMotif}</span>
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeService.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="p-6 sm:p-8 space-y-6"
              >
                <p className="text-base text-[#A0A0A0] leading-relaxed">
                  {activeService.shortDescription}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                  <div className="space-y-3">
                    <h4 className="font-display text-xs font-semibold uppercase tracking-wider text-white">
                      Core Deliverables
                    </h4>
                    <ul className="space-y-2.5">
                      {activeService.deliverables.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-sm text-[#A0A0A0] leading-relaxed"
                        >
                          <CheckCircle2 className="w-4 h-4 text-[#ED292E] mt-0.5 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-3">
                    <h4 className="font-display text-xs font-semibold uppercase tracking-wider text-white">
                      Business Benefits
                    </h4>
                    <ul className="space-y-2.5">
                      {activeService.benefits.map((benefit) => (
                        <li
                          key={benefit}
                          className="flex items-start gap-2.5 text-sm text-[#A0A0A0] leading-relaxed"
                        >
                          <Sparkles className="w-4 h-4 text-white/70 mt-0.5 shrink-0" />
                          <span>{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#292929] flex flex-wrap items-center justify-between gap-4">
                  <span className="text-xs text-[#A0A0A0]">
                    Available standalone or integrated into custom monthly retainers
                  </span>
                  <MagneticButton
                    onClick={() => {
                      trackCtaInteraction(`Enquire Service: ${activeService.title}`, '/services');
                      onEnquireService(activeService.title);
                    }}
                    className="inline-flex items-center px-5 py-2.5 rounded-lg bg-[#ED292E] hover:bg-[#d12025] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>Enquire About {activeService.title}</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                  </MagneticButton>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Packages & Advertising Management Fees */}
        <motion.div
          id="packages"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="pt-8 border-t border-[#292929] space-y-8"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#ED292E] mb-2">
                Packages &amp; Pricing
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                Transparent retainers and campaign management.
              </h3>
            </div>
            <p className="text-xs text-[#A0A0A0] max-w-md leading-relaxed">
              Agency management fees are strictly separate from advertising media budgets paid directly to Meta or Google.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
            {PACKAGES_DATA.map((pkg) => (
              <TiltCard
                key={pkg.id}
                maxTiltDeg={2.4}
                className={`rounded-2xl p-6 sm:p-7 border flex flex-col justify-between h-full min-w-0 overflow-hidden transition-colors ${
                  pkg.highlighted
                    ? 'bg-[#1B1B1B] border-[#ED292E]/70 hover:border-[#ED292E]'
                    : 'bg-[#090909] border-[#292929] hover:border-[#ED292E]/50'
                }`}
              >
                <div className="flex-1 flex flex-col space-y-5 min-w-0">
                  <div className="min-w-0">
                    <h4 className="font-display text-xl font-bold text-white leading-snug break-words">
                      {pkg.name}
                    </h4>
                    <div className="mt-3 flex flex-wrap items-baseline gap-2">
                      <span className="font-display text-3xl font-bold text-white font-mono-tabular">
                        {pkg.priceDisplay}
                      </span>
                    </div>
                    <p className="text-xs text-[#A0A0A0] mt-1.5 leading-relaxed break-words">
                      {pkg.billingNote}
                    </p>
                  </div>

                  <p className="text-sm text-[#A0A0A0] leading-relaxed break-words">
                    {pkg.description}
                  </p>

                  <ul className="space-y-3 pt-4 border-t border-[#292929]">
                    {pkg.deliverables.map((del) => (
                      <li key={del} className="flex items-start gap-2.5 text-sm text-white/90 leading-relaxed min-w-0">
                        <CheckCircle2 className="w-4 h-4 text-[#ED292E] mt-1 shrink-0" />
                        <span className="break-words">{del}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-6 mt-6 border-t border-[#292929]/60">
                  <MagneticButton
                    onClick={() => {
                      trackCtaInteraction(`Enquire Package: ${pkg.name}`, '/packages');
                      onEnquireService(pkg.name);
                    }}
                    className={`w-full py-3 px-4 rounded-lg text-xs font-semibold transition-colors cursor-pointer text-center ${
                      pkg.highlighted
                        ? 'bg-[#ED292E] hover:bg-[#d12025] text-white'
                        : 'bg-[#1B1B1B] hover:bg-[#242424] border border-[#292929] hover:border-[#ED292E]/60 text-white'
                    }`}
                  >
                    <span>Enquire About {pkg.name}</span>
                  </MagneticButton>
                </div>
              </TiltCard>
            ))}

            {/* Advertising Management Charges */}
            <TiltCard
              maxTiltDeg={2.4}
              className="rounded-2xl p-6 sm:p-7 bg-[#090909] border border-[#292929] hover:border-[#ED292E]/50 transition-colors flex flex-col justify-between h-full min-w-0 overflow-hidden md:col-span-2 lg:col-span-1"
            >
              <div className="flex-1 flex flex-col space-y-5 min-w-0">
                <div className="min-w-0">
                  <h4 className="font-display text-xl font-bold text-white leading-snug break-words">
                    Advertising Management Charges
                  </h4>
                  <p className="text-xs text-[#A0A0A0] mt-1.5 leading-relaxed break-words">
                    Dedicated campaign fee · Media budget billed separately by ad platform
                  </p>
                </div>

                <div className="space-y-4">
                  {AD_MANAGEMENT_CHARGES.map((charge) => (
                    <div
                      key={charge.platform}
                      className="p-4 rounded-xl bg-[#141414] border border-[#292929] hover:border-[#ED292E]/50 hover:-translate-y-0.5 transition-all duration-200 space-y-2 min-w-0"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                        <span className="text-sm font-semibold text-white">
                          {charge.platform}
                        </span>
                        <span className="text-sm font-bold text-[#ED292E] font-mono-tabular">
                          {charge.fee}
                        </span>
                      </div>
                      <p className="text-xs text-[#A0A0A0] leading-relaxed break-words">
                        {charge.scope}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-6 mt-6 border-t border-[#292929]/60">
                <MagneticButton
                  onClick={() => {
                    trackCtaInteraction('Enquire Ad Management', '/packages');
                    onEnquireService('Digital Advertising');
                  }}
                  className="w-full py-3 px-4 rounded-lg bg-[#1B1B1B] hover:bg-[#242424] border border-[#292929] hover:border-[#ED292E]/60 text-white text-xs font-semibold transition-colors cursor-pointer text-center"
                >
                  <span>Launch an Ad Campaign</span>
                </MagneticButton>
              </div>
            </TiltCard>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
