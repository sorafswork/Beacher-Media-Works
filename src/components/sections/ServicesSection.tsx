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
      className="relative py-10 sm:py-14 lg:py-20 border-t border-[#292929] bg-[#141414]/45"
    >
      <div className="max-w-[1440px] mx-auto px-3.5 sm:px-6 lg:px-12 space-y-8 sm:space-y-11 lg:space-y-12">
        {/* Side-by-Side Header & Services Vector Motion Stage on Mobile AND Desktop */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-12 gap-3 sm:gap-6 lg:gap-8 items-center"
        >
          <div className="col-span-7 space-y-2.5 sm:space-y-4 min-w-0">
            <div className="space-y-1.5 sm:space-y-3">
              <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[#ED292E]">
                Scene 03 · Digital Marketing System
              </p>
              <h2 className="font-display text-lg sm:text-3xl lg:text-4xl font-bold tracking-tight text-white leading-tight">
                Ten connected capabilities working as one growth engine.
              </h2>
              <p className="text-[11px] sm:text-sm lg:text-base text-[#A0A0A0] leading-relaxed">
                Every service operates inside a unified creative and performance architecture—from brand
                design and video production to search visibility and WhatsApp conversion.
              </p>
            </div>

            <div className="flex flex-wrap gap-1.5 sm:gap-2 pt-0.5">
              {CATEGORIES.map((cat) => {
                const isActive = categoryFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`relative px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-lg text-[10px] sm:text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      isActive
                        ? 'text-white bg-[#ED292E]'
                        : 'bg-[#1B1B1B] text-[#A0A0A0] hover:text-white border border-[#292929] hover:border-[#444]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="col-span-5 min-w-0">
            <div
              data-motion-stage="services"
              aria-hidden="true"
              className="w-full h-[135px] sm:h-[205px] lg:h-[250px]"
            />
          </div>
        </motion.div>

        {/* 2-COLUMN INTERACTIVE SPLIT ON MOBILE, TABLET & DESKTOP */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.06 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-12 gap-2.5 sm:gap-5 lg:gap-7 items-start"
        >
          {/* Left Column: 10-Service Selector */}
          <div className="col-span-5 space-y-1.5 sm:space-y-2 min-w-0">
            {filteredServices.map((service) => {
              const isSelected = service.id === activeService.id;
              return (
                <button
                  key={service.id}
                  type="button"
                  onClick={() => onSelectServiceId(service.id)}
                  className={`relative w-full text-left px-2 sm:px-3.5 lg:px-4 py-2 sm:py-3 min-h-[38px] sm:min-h-[44px] rounded-lg sm:rounded-xl border transition-colors flex items-center justify-between gap-1.5 sm:gap-3 cursor-pointer overflow-hidden ${
                    isSelected
                      ? 'bg-[#1B1B1B] border-[#ED292E] text-white'
                      : 'bg-[#090909]/85 border-[#292929] text-[#A0A0A0] hover:text-white hover:border-[#ED292E]/50'
                  }`}
                >
                  <div className="flex items-start sm:items-center gap-1.5 sm:gap-3 min-w-0">
                    <span
                      className={`font-mono-tabular text-[9.5px] sm:text-xs font-semibold shrink-0 mt-0.5 sm:mt-0 ${
                        isSelected ? 'text-[#ED292E]' : 'text-[#666]'
                      }`}
                    >
                      {service.index}
                    </span>
                    <span className="text-[10.5px] sm:text-xs lg:text-sm font-semibold leading-snug sm:truncate">
                      {service.title}
                    </span>
                  </div>
                  <span className="text-[10px] text-[#A0A0A0] hidden xl:inline shrink-0">
                    {service.category}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right Column: Active Service Deep Detail */}
          <div className="col-span-7 rounded-xl sm:rounded-2xl bg-[#1B1B1B] border border-[#292929] overflow-hidden group/studio min-w-0">
            {/* Service-Specific Studio Visual Strip */}
            <div className="relative h-28 sm:h-48 lg:h-56 overflow-hidden border-b border-[#292929] bg-[#090909]">
              <AnimatePresence mode="wait">
                <motion.img
                  key={activeService.id}
                  initial={{ opacity: 0.35 }}
                  animate={{ opacity: 0.88 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.28 }}
                  src={bannerImageSrc}
                  alt={activeService.imageAlt}
                  loading="lazy"
                  decoding="async"
                  onError={() =>
                    setFailedImages((prev) => ({
                      ...prev,
                      [activeService.imagePath]: true,
                    }))
                  }
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </AnimatePresence>
              <div className="absolute inset-0 bg-gradient-to-t from-[#1B1B1B] via-[#1B1B1B]/45 to-transparent" />
              <div className="absolute bottom-2.5 left-2.5 right-2.5 sm:bottom-4 sm:left-5 sm:right-5 flex flex-wrap items-end justify-between gap-1.5 sm:gap-3">
                <div className="min-w-0">
                  <div className="text-[9px] sm:text-xs font-medium text-[#ED292E] mb-0.5">
                    {activeService.index} · {activeService.category}
                  </div>
                  <h3 className="font-display text-xs sm:text-xl lg:text-2xl font-bold text-white leading-tight">
                    {activeService.title}
                  </h3>
                </div>
                <span className="hidden sm:inline text-[11px] text-[#C8C8C8]">
                  {activeService.visualMotif}
                </span>
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeService.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="p-3 sm:p-5 lg:p-6 space-y-3.5 sm:space-y-5"
              >
                <p className="text-[11px] sm:text-sm lg:text-base text-[#A0A0A0] leading-relaxed">
                  {activeService.shortDescription}
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-5 pt-1">
                  <div className="space-y-2">
                    <h4 className="font-display text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-white">
                      Core Deliverables
                    </h4>
                    <ul className="space-y-1.5 sm:space-y-2">
                      {activeService.deliverables.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-1.5 sm:gap-2 text-[10.5px] sm:text-xs lg:text-sm text-[#A0A0A0] leading-snug"
                        >
                          <CheckCircle2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#ED292E] mt-0.5 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-display text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-white">
                      Business Benefits
                    </h4>
                    <ul className="space-y-1.5 sm:space-y-2">
                      {activeService.benefits.map((benefit) => (
                        <li
                          key={benefit}
                          className="flex items-start gap-1.5 sm:gap-2 text-[10.5px] sm:text-xs lg:text-sm text-[#A0A0A0] leading-snug"
                        >
                          <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white/70 mt-0.5 shrink-0" />
                          <span>{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#292929] flex flex-wrap items-center justify-between gap-2.5">
                  <span className="hidden sm:inline text-xs text-[#A0A0A0]">
                    Available standalone or integrated into custom monthly retainers
                  </span>
                  <MagneticButton
                    onClick={() => {
                      trackCtaInteraction(`Enquire Service: ${activeService.title}`, '/services');
                      onEnquireService(activeService.title);
                    }}
                    className="w-full sm:w-auto inline-flex items-center px-3 sm:px-5 py-2 sm:py-2.5 rounded-lg bg-[#ED292E] hover:bg-[#d12025] text-white text-[10.5px] sm:text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <span className="truncate">Enquire About {activeService.title}</span>
                    <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                  </MagneticButton>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Packages & Advertising Management Fees (2-col on mobile, 3-col on desktop) */}
        <motion.div
          id="packages"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="pt-6 sm:pt-8 border-t border-[#292929] space-y-5 sm:space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4">
            <div className="min-w-0">
              <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.2em] text-[#ED292E] mb-1">
                Packages &amp; Pricing
              </p>
              <h3 className="font-display text-lg sm:text-2xl lg:text-3xl font-bold text-white">
                Transparent retainers and campaign management.
              </h3>
            </div>
            <p className="text-[11px] sm:text-xs text-[#A0A0A0] max-w-md leading-relaxed">
              Agency management fees are strictly separate from advertising media budgets paid directly to Meta or Google.
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-5 items-stretch">
            {PACKAGES_DATA.map((pkg) => (
              <TiltCard
                key={pkg.id}
                maxTiltDeg={1.8}
                className={`rounded-xl sm:rounded-2xl p-3.5 sm:p-6 border flex flex-col justify-between h-full min-w-0 overflow-hidden transition-colors ${
                  pkg.highlighted
                    ? 'bg-[#1B1B1B] border-[#ED292E]/70 hover:border-[#ED292E]'
                    : 'bg-[#090909] border-[#292929] hover:border-[#ED292E]/50'
                }`}
              >
                <div className="flex-1 flex flex-col space-y-3 sm:space-y-4 min-w-0">
                  <div className="min-w-0">
                    <h4 className="font-display text-sm sm:text-lg lg:text-xl font-bold text-white leading-snug break-words">
                      {pkg.name}
                    </h4>
                    <div className="mt-1.5 sm:mt-2.5 flex flex-wrap items-baseline gap-1.5">
                      <span className="font-display text-lg sm:text-2xl lg:text-3xl font-bold text-white font-mono-tabular">
                        {pkg.priceDisplay}
                      </span>
                    </div>
                    <p className="text-[10px] sm:text-xs text-[#A0A0A0] mt-1 leading-snug break-words">
                      {pkg.billingNote}
                    </p>
                  </div>

                  <p className="text-[10.5px] sm:text-xs lg:text-sm text-[#A0A0A0] leading-relaxed break-words">
                    {pkg.description}
                  </p>

                  <ul className="space-y-1.5 sm:space-y-2.5 pt-2.5 sm:pt-3 border-t border-[#292929]">
                    {pkg.deliverables.map((del) => (
                      <li key={del} className="flex items-start gap-1.5 sm:gap-2 text-[10px] sm:text-xs lg:text-sm text-white/90 leading-snug min-w-0">
                        <CheckCircle2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#ED292E] mt-0.5 shrink-0" />
                        <span className="break-words">{del}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-3.5 sm:pt-5 mt-3.5 sm:mt-5 border-t border-[#292929]/60">
                  <MagneticButton
                    onClick={() => {
                      trackCtaInteraction(`Enquire Package: ${pkg.name}`, '/packages');
                      onEnquireService(pkg.name);
                    }}
                    className={`w-full py-2 sm:py-2.5 px-2.5 sm:px-4 rounded-lg text-[10px] sm:text-xs font-semibold transition-colors cursor-pointer text-center ${
                      pkg.highlighted
                        ? 'bg-[#ED292E] hover:bg-[#d12025] text-white'
                        : 'bg-[#1B1B1B] hover:bg-[#242424] border border-[#292929] hover:border-[#ED292E]/60 text-white'
                    }`}
                  >
                    <span className="truncate">Enquire Now</span>
                  </MagneticButton>
                </div>
              </TiltCard>
            ))}

            {/* Advertising Management Charges */}
            <TiltCard
              maxTiltDeg={1.8}
              className="rounded-xl sm:rounded-2xl p-3.5 sm:p-6 bg-[#090909] border border-[#292929] hover:border-[#ED292E]/50 transition-colors flex flex-col justify-between h-full min-w-0 overflow-hidden col-span-2 lg:col-span-1"
            >
              <div className="flex-1 flex flex-col space-y-3 sm:space-y-4 min-w-0">
                <div className="min-w-0">
                  <h4 className="font-display text-sm sm:text-lg lg:text-xl font-bold text-white leading-snug break-words">
                    Advertising Management Charges
                  </h4>
                  <p className="text-[10px] sm:text-xs text-[#A0A0A0] mt-1 leading-relaxed break-words">
                    Dedicated campaign fee · Media budget billed separately by ad platform
                  </p>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-1 gap-2.5 sm:gap-3.5">
                  {AD_MANAGEMENT_CHARGES.map((charge) => (
                    <div
                      key={charge.platform}
                      className="p-3 sm:p-4 rounded-xl bg-[#141414] border border-[#292929] hover:border-[#ED292E]/50 transition-colors space-y-1.5 min-w-0"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                        <span className="text-xs sm:text-sm font-semibold text-white">
                          {charge.platform}
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-[#ED292E] font-mono-tabular">
                          {charge.fee}
                        </span>
                      </div>
                      <p className="text-[10px] sm:text-xs text-[#A0A0A0] leading-relaxed break-words">
                        {charge.scope}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-3.5 sm:pt-5 mt-3.5 sm:mt-5 border-t border-[#292929]/60">
                <MagneticButton
                  onClick={() => {
                    trackCtaInteraction('Enquire Ad Management', '/packages');
                    onEnquireService('Digital Advertising');
                  }}
                  className="w-full py-2 sm:py-2.5 px-4 rounded-lg bg-[#1B1B1B] hover:bg-[#242424] border border-[#292929] hover:border-[#ED292E]/60 text-white text-[10.5px] sm:text-xs font-semibold transition-colors cursor-pointer text-center"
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
