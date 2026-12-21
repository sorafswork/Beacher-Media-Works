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
    <motion.article
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.985 }}
      transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
      className="w-[290px] sm:w-[370px] shrink-0 rounded-2xl bg-[#1B1B1B] border border-[#292929] hover:border-[#ED292E]/70 hover:shadow-[0_12px_32px_-12px_rgba(237,41,46,0.28)] transition-[border-color,box-shadow] duration-200 p-5 sm:p-6 flex flex-col justify-between space-y-5 group"
    >
      <div className="space-y-4">
        {/* Card Header: Company Logo + Name + Sector */}
        <div className="flex items-center gap-3.5">
          <div className="w-14 h-14 rounded-xl bg-white p-1 shrink-0 flex items-center justify-center border border-[#292929]/30 overflow-hidden">
            {!logoError ? (
              <img
                src={client.logoPath}
                alt={`${client.name} logo`}
                onError={() => setLogoError(true)}
                className={`w-full h-full object-contain transition-transform duration-300 ${
                  client.id === 'suji-masala'
                    ? 'scale-[1.58] translate-y-[12%] group-hover:scale-[1.65]'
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
            <h3 className="font-display text-base font-bold text-white truncate">
              {client.name}
            </h3>
            <p className="text-xs text-[#A0A0A0] truncate">{client.sector}</p>
          </div>
          <MessageSquareQuote className="w-4 h-4 text-[#ED292E] shrink-0 transition-transform duration-200 group-hover:scale-110" />
        </div>

        {/* Authentic Client Review Slot (no fabricated quotes or ratings) */}
        <p className="text-sm text-[#A0A0A0] leading-relaxed">
          Verified client review slot reserved for {client.name}. Official client testimonial text
          pending client publication approval.
        </p>
      </div>

      {/* Footer Metadata & External Website Link */}
      <div className="pt-4 border-t border-[#292929] flex items-center justify-between gap-3">
        <span className="text-xs text-[#A0A0A0] truncate">{client.displayDomain}</span>
        <a
          href={client.website}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Visit ${client.name}`}
          className="group/visit inline-flex items-center gap-1.5 min-h-[36px] px-1 text-xs font-semibold text-white hover:text-[#ED292E] transition-colors shrink-0"
        >
          <span>Visit</span>
          <ExternalLink className="w-3.5 h-3.5 transition-transform duration-200 group-hover/visit:translate-x-0.5 group-hover/visit:-translate-y-0.5" />
        </a>
      </div>
    </motion.article>
  );
}

export function ReviewSection({ onShareExperience }: ReviewSectionProps) {
  // Duplicate track seamlessly for continuous left-to-right marquee without jumps or gaps
  const trackClients = [...CLIENT_PROJECTS, ...CLIENT_PROJECTS];

  return (
    <section
      id="review"
      data-scene="review"
      className="relative py-20 lg:py-32 border-t border-[#292929] bg-[#141414]/42 bg-studio-radial overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-6 lg:px-12 mb-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
        >
          <div className="lg:col-span-7 space-y-5">
            <div className="max-w-2xl space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#ED292E]">
                Scene 05 · Client Trust
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white">
                Verified client relationships built over 16+ years.
              </h2>
              <p className="text-base text-[#A0A0A0] leading-relaxed">
                We publish only genuine client testimonials. Verified partner slots below showcase the
                official companies we serve, with authentic quotes added strictly upon client approval.
              </p>
            </div>

            <MagneticButton
              onClick={onShareExperience}
              className="w-full sm:w-auto px-5 py-3.5 min-h-[44px] rounded-lg bg-[#1B1B1B] hover:bg-[#242424] border border-[#292929] hover:border-[#ED292E]/70 text-xs font-semibold text-white transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>Partner With Beacher Media Works</span>
            </MagneticButton>
          </div>

          <div className="lg:col-span-5">
            <div
              data-motion-stage="review"
              aria-hidden="true"
              className="w-full h-[200px] sm:h-[230px] lg:h-[250px]"
            />
          </div>
        </motion.div>
      </div>

      {/* Seamless Continuous Left-to-Right Marquee Track */}
      <div className="relative marquee-container w-full overflow-hidden py-2">
        {/* Subtle left/right edge fades */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-10 sm:w-24 bg-gradient-to-r from-[#141414]/90 to-transparent z-10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-10 sm:w-24 bg-gradient-to-l from-[#141414]/90 to-transparent z-10"
        />

        <div className="animate-marquee-ltr gap-4 sm:gap-5 px-2.5">
          {trackClients.map((client, idx) => (
            <ReviewMarqueeCard key={`${client.id}-${idx}`} client={client} />
          ))}
        </div>
      </div>
    </section>
  );
}
