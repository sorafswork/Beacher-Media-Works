import { MessageSquareQuote, ExternalLink } from 'lucide-react';
import { CLIENT_PROJECTS } from '../../data/agencyData';

interface ReviewSectionProps {
  onShareExperience: () => void;
}

export function ReviewSection({ onShareExperience }: ReviewSectionProps) {
  return (
    <section
      id="review"
      data-scene="review"
      className="relative py-24 lg:py-32 border-t border-[#292929] bg-[#141414]/85"
    >
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column */}
          <div className="lg:col-span-5 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#ED292E]">
              Scene 05 · Client Trust
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white">
              Verified client relationships built over 16+ years.
            </h2>
            <p className="text-base text-[#A0A0A0] leading-relaxed">
              We publish only genuine, verified client testimonials. Verified client quotes from our
              active partners can be added to these dedicated slots as approved by each business.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={onShareExperience}
                className="px-5 py-2.5 rounded-lg bg-[#1B1B1B] hover:bg-[#242424] border border-[#292929] text-xs font-semibold text-white transition-colors cursor-pointer"
              >
                Partner With Beacher Media Works
              </button>
            </div>
          </div>

          {/* Right Column: Authentic Empty Testimonial Placeholders tied to Verified Clients */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {CLIENT_PROJECTS.slice(0, 4).map((client) => (
              <div
                key={client.id}
                className="rounded-2xl bg-[#1B1B1B] border border-[#292929] p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <MessageSquareQuote className="w-5 h-5 text-[#ED292E]" />
                    <span className="text-[11px] text-[#A0A0A0]">{client.sector}</span>
                  </div>
                  <p className="text-sm text-[#A0A0A0] italic leading-relaxed">
                    Verified client review slot reserved for {client.name}. Official quote pending
                    client publication approval.
                  </p>
                </div>

                <div className="pt-4 border-t border-[#292929] flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-white">{client.name}</div>
                    <div className="text-xs text-[#A0A0A0]">Digital Marketing &amp; Brand Partner</div>
                  </div>
                  <a
                    href={client.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Visit ${client.name}`}
                    className="p-2 rounded-lg bg-[#141414] border border-[#292929] text-[#A0A0A0] hover:text-white hover:border-[#ED292E] transition-colors"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
