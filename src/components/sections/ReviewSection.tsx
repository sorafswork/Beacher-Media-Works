import { useState } from 'react';
import { motion } from 'motion/react';
import { MessageSquareQuote, ExternalLink } from 'lucide-react';
import { CLIENT_PROJECTS, type ClientProject } from '../../data/agencyData';
import { MagneticButton } from '../ui/MotionPrimitives';

interface ReviewSectionProps {
  onShareExperience: () => void;
}

function ReviewMarqueeCard({ client }: { client: ClientProject }) {
  const [logoError, setLogoError] = useState(false);

  return (
    <article
      className="w-[250px] sm:w-[340px] shrink-0 rounded-xl sm:rounded-2xl bg-[#1B1B1B] border border-[#292929] hover:border-[#ED292E]/70 transition-colors duration-200 p-4 sm:p-5 flex flex-col justify-between space-y-3.5 sm:space-y-4 group"
    >
      <div className="space-y-3">
        {/* Card Header: Company Logo + Name + Sector */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-lg sm:rounded-xl bg-white p-1 shrink-0 flex items-center justify-center border border-[#292929]/30 overflow-hidden">
            {!logoError ? (
              <img
                src={client.logoPath}
                alt={`${client.name} — ${client.sector} partner logo`}
                loading="lazy"
                decoding="async"
                onError={() => setLogoError(true)}
                className={`w-full h-full object-contain transition-transform duration-200 ${
                  client.id === 'suji-masala'
                    ? 'scale-[1.58] translate-y-[12%] group-hover:scale-[1.64]'
                    : 'group-hover:scale-105'
                }`}
                referrerPolicy="no-referrer"
              />
            ) : (
              <span className="text-[10px] font-bold text-[#090909] text-center leading-tight px-1">
                {client.name}
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-sm sm:text-base font-bold text-white truncate">
              {client.name}
            </h3>
            <p className="text-[11px] sm:text-xs text-[#A0A0A0] truncate">{client.sector}</p>
          </div>
          <MessageSquareQuote className="w-4 h-4 text-[#ED292E] shrink-0" />
        </div>

        {/* Authentic Client Review Slot (no fabricated quotes or ratings) */}
        <p className="text-xs sm:text-sm text-[#A0A0A0] leading-relaxed">
          Verified client review slot reserved for {client.name}. Official client testimonial text
          pending client publication approval.
        </p>
      </div>

      {/* Footer Metadata & External Website Link */}
      <div className="pt-3 border-t border-[#292929] flex items-center justify-between gap-2">
        <span className="text-[11px] sm:text-xs text-[#A0A0A0] truncate">{client.displayDomain}</span>
        <a
          href={client.website}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Visit ${client.name}`}
          className="group/visit inline-flex items-center gap-1 min-h-[32px] px-1 text-xs font-semibold text-white hover:text-[#ED292E] transition-colors shrink-0"
        >
          <span>Visit</span>
          <ExternalLink className="w-3 h-3 sm:w-3.5 sm:h-3.5 transition-transform duration-200 group-hover/visit:translate-x-0.5 group-hover/visit:-translate-y-0.5" />
        </a>
      </div>
    </article>
  );
}

export function ReviewSection({ onShareExperience }: ReviewSectionProps) {
  const trackClients = [...CLIENT_PROJECTS, ...CLIENT_PROJECTS];

  return (
    <section
      id="review"
      data-scene="review"
      className="relative py-10 sm:py-14 lg:py-20 border-t border-[#292929] bg-[#141414]/42 bg-studio-radial overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 mb-7 sm:mb-10">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-12 gap-3 sm:gap-6 lg:gap-8 items-center"
        >
          <div className="col-span-7 space-y-2.5 sm:space-y-4">
            <div className="max-w-2xl space-y-1.5 sm:space-y-3">
              <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[#ED292E]">
                Scene 05 · Client Trust
              </p>
              <h2 className="font-display text-lg sm:text-3xl lg:text-4xl font-bold tracking-tight text-white leading-[1.15]">
                Verified client relationships built over 16+ years.
              </h2>
              <p className="text-[11px] sm:text-sm lg:text-base text-[#A0A0A0] leading-relaxed line-clamp-3 sm:line-clamp-none">
                We publish only genuine client testimonials. Verified partner slots below showcase
                the official companies we serve, with authentic quotes added strictly upon client
                approval.
              </p>
            </div>

            <MagneticButton
              onClick={onShareExperience}
              className="px-3 sm:px-5 py-2 sm:py-3 min-h-[36px] sm:min-h-[42px] rounded-lg bg-[#1B1B1B] hover:bg-[#242424] border border-[#292929] hover:border-[#ED292E]/70 text-[11px] sm:text-xs font-semibold text-white transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>Partner With Us</span>
            </MagneticButton>
          </div>

          <div className="col-span-5">
            <div
              data-motion-stage="review"
              aria-hidden="true"
              className="w-full h-[125px] sm:h-[185px] lg:h-[220px]"
            />
          </div>
        </motion.div>
      </div>

      {/* Seamless Continuous Left-to-Right Marquee Track */}
      <div className="relative marquee-container w-full overflow-hidden py-1">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-8 sm:w-20 bg-gradient-to-r from-[#141414]/90 to-transparent z-10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-8 sm:w-20 bg-gradient-to-l from-[#141414]/90 to-transparent z-10"
        />

        <div className="animate-marquee-ltr gap-3 sm:gap-4 px-2">
          {trackClients.map((client, idx) => (
            <ReviewMarqueeCard key={`${client.id}-${idx}`} client={client} />
          ))}
        </div>
      </div>
    </section>
  );
}
