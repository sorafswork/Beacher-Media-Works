import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '../../data/agencyData';

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="faq"
      data-scene="faq"
      className="relative py-20 lg:py-32 border-t border-[#292929] bg-[#090909]/55 bg-studio-radial-alt"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-6 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column leaves clean space for the 3D Clarity Monolith */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-4 space-y-4"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#ED292E]">
              Scene 06 · Clarity
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Frequently Asked Questions
            </h2>
            <p className="text-sm sm:text-base text-[#A0A0A0] leading-relaxed">
              Clear answers on our services, customized packages, advertising management, and how we
              launch your next campaign.
            </p>
            <div
              data-motion-stage="faq"
              aria-hidden="true"
              className="w-full h-[200px] sm:h-[230px] lg:h-[260px] pt-2"
            />
          </motion.div>

          {/* Right Column: Interactive Accordion */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-8 space-y-3"
          >
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <motion.div
                  key={item.question}
                  whileHover={{ x: 3 }}
                  whileTap={{ scale: 0.99 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className={`rounded-xl border transition-[border-color,background-color,box-shadow] duration-200 ${
                    isOpen
                      ? 'bg-[#1B1B1B] border-[#ED292E]/65 shadow-[0_10px_28px_-14px_rgba(237,41,46,0.3)]'
                      : 'bg-[#141414]/95 border-[#292929] hover:border-[#ED292E]/45 hover:bg-[#191919]'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex((prev) => (prev === idx ? null : idx))}
                    className="w-full min-h-[56px] px-5 sm:px-6 py-4 sm:py-5 text-left flex items-center justify-between gap-4 cursor-pointer group"
                  >
                    <span className="font-display text-base sm:text-lg font-semibold text-white group-hover:text-[#FFFFFF] transition-colors">
                      {item.question}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 shrink-0 transition-transform duration-300 ease-out ${
                        isOpen
                          ? 'rotate-180 text-[#ED292E]'
                          : 'text-[#A0A0A0] group-hover:text-[#ED292E]'
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="answer"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="px-5 sm:px-6 pb-5 pt-2.5 text-sm text-[#A0A0A0] leading-relaxed border-t border-[#292929]/60">
                          {item.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
