import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ExternalLink, ChevronDown, ArrowRight } from 'lucide-react';
import {
  AGENCY_STATS,
  CLIENT_PROJECTS,
  INDUSTRIES_DATA,
  ADDITIONAL_PORTFOLIO_CATEGORIES,
  type ClientProject,
} from '../../data/agencyData';
import { AnimatedCounter } from '../AnimatedCounter';
import { trackCtaInteraction } from '../../lib/analytics';
import { TiltCard, MagneticButton } from '../ui/MotionPrimitives';

interface OurWorksSectionProps {
  activeTab: 'projects' | 'industries';
  onChangeTab: (tab: 'projects' | 'industries') => void;
  selectedIndustryId: string;
  onSelectIndustryId: (id: string) => void;
  onEnquireTopic: (topic: string) => void;
}

function ProjectLogoCard({ project }: { project: ClientProject }) {
  const [hovered, setHovered] = useState(false);
  const [tappedOpen, setTappedOpen] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);

  const showPopup = hovered || tappedOpen;

  return (
    <div
      className="relative group"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Aligned Hover / Tap Preview Card */}
      <div
        role="region"
        aria-label={`${project.name} preview`}
        className={`pointer-events-none sm:pointer-events-auto absolute left-1/2 -translate-x-1/2 bottom-full mb-3 w-[min(296px,calc(100vw-2rem))] z-30 rounded-xl bg-[#141414] border border-[#292929] shadow-2xl p-3.5 transition-all duration-200 ease-out ${
          showPopup
            ? 'opacity-100 translate-y-0 visible'
            : 'opacity-0 translate-y-2 invisible'
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="w-16 h-16 rounded-lg bg-white p-1.5 shrink-0 flex items-center justify-center border border-[#292929]/40 overflow-hidden">
            {!logoFailed ? (
              <img
                src={project.logoPath}
                alt={`${project.name} — ${project.sector} client logo`}
                loading="lazy"
                decoding="async"
                className={`w-full h-full object-contain ${
                  project.id === 'suji-masala' ? 'scale-[1.55] translate-y-[12%]' : ''
                }`}
                referrerPolicy="no-referrer"
              />
            ) : (
              <span className="text-[10px] font-bold text-[#090909] text-center leading-tight">
                {project.name}
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold text-white leading-snug">
              {project.name}
            </div>
            <div className="text-xs text-[#A0A0A0] truncate mt-0.5">
              {project.displayDomain}
            </div>
            <a
              href={project.website}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackCtaInteraction(`Visit Client: ${project.name}`, '/works')}
              className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#ED292E] hover:text-white transition-colors pointer-events-auto"
            >
              <span>Visit Website</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>

      {/* Main Clickable Project Logo Card */}
      <TiltCard
        maxTiltDeg={2}
        className="rounded-xl sm:rounded-2xl bg-[#1B1B1B] border border-[#292929] group-hover:border-[#ED292E]/70 transition-colors p-2.5 sm:p-4 flex flex-col justify-between h-full"
      >
        <a
          href={project.website}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => {
            if (window.matchMedia('(hover: none)').matches && !tappedOpen) {
              e.preventDefault();
              setTappedOpen(true);
              return;
            }
            trackCtaInteraction(`Project Card Click: ${project.name}`, '/works');
          }}
          className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ED292E] rounded-lg"
        >
          {/* Original Logo Display Preserving Proportions & Colours */}
          <div
            className={`h-28 sm:h-40 lg:h-44 w-full rounded-lg sm:rounded-xl bg-white flex items-center justify-center overflow-hidden ${
              project.id === 'suji-masala' ? 'p-1' : 'p-1.5 sm:p-2'
            }`}
          >
            {!logoFailed ? (
              <img
                src={project.logoPath}
                alt={`${project.name} — ${project.sector} client logo`}
                loading="lazy"
                decoding="async"
                onError={() => setLogoFailed(true)}
                className={`h-full w-full object-contain transition-transform duration-200 ease-out ${
                  project.id === 'suji-masala'
                    ? 'scale-[1.68] translate-y-[14%] group-hover:scale-[1.74]'
                    : 'scale-[1.03] group-hover:scale-[1.06]'
                }`}
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="text-center px-2">
                <div className="text-xs sm:text-sm font-bold text-[#090909]">{project.name}</div>
                <div className="text-[10px] sm:text-[11px] text-neutral-500 mt-1">
                  {project.displayDomain}
                </div>
              </div>
            )}
          </div>

          <div className="mt-2.5 sm:mt-3.5 space-y-1">
            <div className="text-[10px] sm:text-[11px] font-medium text-[#A0A0A0] truncate">
              {project.sector}
            </div>
            <h3 className="font-display text-xs sm:text-base font-bold text-white group-hover:text-[#ED292E] transition-colors leading-snug">
              {project.name}
            </h3>
            <p className="text-[10px] sm:text-xs text-[#A0A0A0] leading-relaxed line-clamp-2 sm:line-clamp-3">
              {project.summary}
            </p>
          </div>
        </a>

        {/* Always-accessible External Website Link */}
        <div className="mt-2.5 sm:mt-4 pt-2 sm:pt-3 border-t border-[#292929] flex items-center justify-between gap-1.5">
          <a
            href={project.website}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackCtaInteraction(`Visit Website Link: ${project.name}`, '/works')}
            className="inline-flex items-center gap-1 text-[10px] sm:text-xs font-semibold text-white hover:text-[#ED292E] transition-colors group/visit whitespace-nowrap"
          >
            <span>Visit Site</span>
            <ExternalLink className="w-3 h-3 sm:w-3.5 sm:h-3.5 transition-transform duration-200 group-hover/visit:translate-x-0.5 group-hover/visit:-translate-y-0.5" />
          </a>

          {tappedOpen && (
            <button
              type="button"
              onClick={() => setTappedOpen(false)}
              className="text-[10px] text-[#A0A0A0] hover:text-white lg:hidden cursor-pointer"
            >
              Close
            </button>
          )}
        </div>
      </TiltCard>
    </div>
  );
}

export function OurWorksSection({
  activeTab,
  onChangeTab,
  selectedIndustryId,
  onSelectIndustryId,
  onEnquireTopic,
}: OurWorksSectionProps) {
  const [expandedCategory, setExpandedCategory] = useState<string | null>(
    ADDITIONAL_PORTFOLIO_CATEGORIES[0].id
  );

  const selectedIndustry =
    INDUSTRIES_DATA.find((i) => i.id === selectedIndustryId) || INDUSTRIES_DATA[0];

  const worksStats = AGENCY_STATS.slice(2, 4); // 153+ Clients, 175+ Projects Completed

  return (
    <section
      id="works"
      data-scene="works"
      className="relative py-10 sm:py-14 lg:py-20 border-t border-[#292929] bg-[#090909]/35 bg-studio-radial-alt"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-7 sm:space-y-10">
        {/* Top Row: Side-by-side Narrative + Morph Stage on Mobile & Desktop */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-12 gap-3 sm:gap-6 lg:gap-8 items-center"
        >
          <div className="col-span-7 space-y-2.5 sm:space-y-4">
            <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[#ED292E]">
              Scene 04 · Our Works
            </p>
            <h2 className="font-display text-lg sm:text-3xl lg:text-4xl font-bold tracking-tight text-white leading-[1.15]">
              Verified client partnerships and industry specialization.
            </h2>
            <p className="text-[11px] sm:text-sm lg:text-base text-[#A0A0A0] max-w-2xl leading-relaxed line-clamp-3 sm:line-clamp-none">
              Explore live client brands we represent and sector-specific digital growth frameworks
              engineered for measurable business impact.
            </p>

            <div className="hidden sm:grid grid-cols-2 gap-3 max-w-sm pt-1">
              {worksStats.map((stat) => (
                <div
                  key={stat.label}
                  className="p-3.5 rounded-xl bg-[#141414] border border-[#292929] hover:border-[#ED292E]/50 transition-colors"
                >
                  <div className="text-2xl font-bold text-white leading-none">
                    <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                  </div>
                  <div className="text-[11px] font-medium text-[#ED292E] mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="col-span-5">
            <div
              data-motion-stage="works"
              aria-hidden="true"
              className="w-full h-[135px] sm:h-[205px] lg:h-[250px]"
            />
          </div>

          {/* Mobile compact side-by-side stat strip */}
          <div className="col-span-12 sm:hidden grid grid-cols-2 gap-2.5 pt-1">
            {worksStats.map((stat) => (
              <div
                key={stat.label}
                className="px-3 py-2.5 rounded-lg bg-[#141414] border border-[#292929] flex items-baseline justify-between gap-2"
              >
                <span className="text-base font-bold text-white leading-none">
                  <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                </span>
                <span className="text-[10px] font-medium text-[#ED292E] truncate">
                  {stat.label}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Sub-Navigation Switcher: Projects | Industries */}
        <div className="flex items-center gap-2 border-b border-[#292929] pb-3">
          <button
            type="button"
            onClick={() => onChangeTab('projects')}
            className={`relative px-3.5 sm:px-4 py-2 min-h-[38px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'projects'
                ? 'text-white'
                : 'bg-[#141414] text-[#A0A0A0] hover:text-white border border-[#292929] hover:border-[#444]'
            }`}
          >
            {activeTab === 'projects' && (
              <motion.span
                layoutId="works-subnav-active"
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                className="absolute inset-0 rounded-lg bg-[#ED292E]"
              />
            )}
            <span className="relative z-10">Projects ({CLIENT_PROJECTS.length})</span>
          </button>
          <button
            type="button"
            onClick={() => onChangeTab('industries')}
            className={`relative px-3.5 sm:px-4 py-2 min-h-[38px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'industries'
                ? 'text-white'
                : 'bg-[#141414] text-[#A0A0A0] hover:text-white border border-[#292929] hover:border-[#444]'
            }`}
          >
            {activeTab === 'industries' && (
              <motion.span
                layoutId="works-subnav-active"
                transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                className="absolute inset-0 rounded-lg bg-[#ED292E]"
              />
            )}
            <span className="relative z-10">Industries ({INDUSTRIES_DATA.length})</span>
          </button>
        </div>

        {/* TAB 1 vs TAB 2 */}
        <AnimatePresence mode="wait">
          {activeTab === 'projects' ? (
            <motion.div
              key="tab-projects"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-8 sm:space-y-10"
            >
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-4 pt-1">
                {CLIENT_PROJECTS.map((project, idx) => (
                  <motion.div
                    key={project.id}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.08 }}
                    transition={{ duration: 0.3, delay: idx * 0.03, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <ProjectLogoCard project={project} />
                  </motion.div>
                ))}
              </div>

              {/* Additional Portfolio Categories */}
              <div className="pt-6 border-t border-[#292929] space-y-4">
                <div>
                  <h3 className="font-display text-base sm:text-xl font-bold text-white">
                    Creative &amp; Campaign Portfolio Categories
                  </h3>
                  <p className="text-[11px] sm:text-sm text-[#A0A0A0] mt-0.5">
                    Inspect our core creative disciplines. Full agency reel and client deck assets
                    are presented live during discovery consultations.
                  </p>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-3.5">
                  {ADDITIONAL_PORTFOLIO_CATEGORIES.map((cat) => {
                    const isOpen = expandedCategory === cat.id;
                    return (
                      <div
                        key={cat.id}
                        className="rounded-xl bg-[#141414] border border-[#292929] hover:border-[#ED292E]/50 transition-colors overflow-hidden"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedCategory((prev) => (prev === cat.id ? null : cat.id))
                          }
                          className="w-full p-3 sm:p-4 text-left flex items-center justify-between gap-2 cursor-pointer hover:bg-[#1B1B1B] transition-colors"
                        >
                          <div className="min-w-0">
                            <div className="text-xs sm:text-sm font-semibold text-white leading-snug">
                              {cat.title}
                            </div>
                            <div className="text-[10px] sm:text-xs text-[#A0A0A0] mt-0.5 truncate">
                              {cat.subtitle}
                            </div>
                          </div>
                          <ChevronDown
                            className={`w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#A0A0A0] shrink-0 transition-transform duration-200 ${
                              isOpen ? 'rotate-180 text-[#ED292E]' : ''
                            }`}
                          />
                        </button>

                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                              className="overflow-hidden"
                            >
                              <div className="px-3 sm:px-4 pb-3 sm:pb-4 pt-2 border-t border-[#292929] space-y-2">
                                <p className="text-[10px] sm:text-xs text-[#A0A0A0] leading-relaxed">
                                  {cat.statusNote}
                                </p>
                                <button
                                  type="button"
                                  onClick={() => onEnquireTopic(cat.title)}
                                  className="inline-flex items-center gap-1 text-[10px] sm:text-xs font-semibold text-[#ED292E] hover:text-white transition-colors cursor-pointer group"
                                >
                                  <span>Request Credentials</span>
                                  <ArrowRight className="w-3 h-3 transition-transform duration-200 group-hover:translate-x-0.5" />
                                </button>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="tab-industries"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-5 sm:space-y-6"
            >
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
                {INDUSTRIES_DATA.map((ind) => {
                  const isSelected = ind.id === selectedIndustry.id;
                  return (
                    <button
                      key={ind.id}
                      type="button"
                      onClick={() => onSelectIndustryId(ind.id)}
                      className={`p-3 sm:p-4 min-h-[60px] rounded-xl border text-left transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#1B1B1B] border-[#ED292E] text-white'
                          : 'bg-[#141414] border-[#292929] text-[#A0A0A0] hover:text-white hover:border-[#ED292E]/50'
                      }`}
                    >
                      <div className="font-display text-xs sm:text-base font-bold text-white">
                        {ind.name}
                      </div>
                      <div className="text-[10px] sm:text-xs text-[#A0A0A0] mt-0.5 line-clamp-2">
                        {ind.tagline}
                      </div>
                    </button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedIndustry.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="rounded-xl sm:rounded-2xl bg-[#141414] border border-[#292929] overflow-hidden grid grid-cols-12 items-stretch group/ind"
                >
                  <div className="col-span-4 sm:col-span-5 relative min-h-[160px] sm:min-h-[240px] bg-[#090909] overflow-hidden">
                    <img
                      key={selectedIndustry.imagePath}
                      src={selectedIndustry.imagePath}
                      alt={`${selectedIndustry.name} digital marketing services by Beacher Media Works`}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover/ind:scale-105"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#090909]/85 via-transparent to-transparent" />
                    <div className="absolute bottom-2.5 left-2.5 right-2.5 sm:bottom-4 sm:left-4 sm:right-4">
                      <div className="text-[9px] sm:text-xs font-semibold text-[#ED292E] uppercase tracking-wider">
                        Industry
                      </div>
                      <div className="font-display text-sm sm:text-2xl font-bold text-white leading-tight mt-0.5">
                        {selectedIndustry.name}
                      </div>
                    </div>
                  </div>

                  <div className="col-span-8 sm:col-span-7 p-3.5 sm:p-6 space-y-3 sm:space-y-4 flex flex-col justify-between">
                    <div className="space-y-3">
                      <p className="text-[11px] sm:text-sm lg:text-base text-[#A0A0A0] leading-relaxed">
                        {selectedIndustry.introduction}
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-5 pt-1">
                        <div>
                          <h4 className="font-display text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-white mb-1.5">
                            Marketing Requirements
                          </h4>
                          <ul className="space-y-1 text-[10px] sm:text-xs text-[#A0A0A0]">
                            {selectedIndustry.requirements.map((req) => (
                              <li key={req} className="leading-relaxed">
                                · {req}
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <h4 className="font-display text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-white mb-1.5">
                            Business Opportunities
                          </h4>
                          <ul className="space-y-1 text-[10px] sm:text-xs text-[#A0A0A0]">
                            {selectedIndustry.opportunities.map((opp) => (
                              <li key={opp} className="leading-relaxed">
                                · {opp}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <div className="hidden sm:block pt-3 border-t border-[#292929]">
                        <div className="text-xs font-semibold uppercase tracking-wider text-white mb-1.5">
                          Relevant Services
                        </div>
                        <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-[#A0A0A0]">
                          {selectedIndustry.relevantServices.map((srv, idx) => (
                            <span key={srv}>
                              {idx > 0 && <span className="mr-3 text-[#292929]">/</span>}
                              {srv}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="pt-2.5 sm:pt-3 border-t border-[#292929] flex flex-wrap items-center justify-between gap-2">
                      <span className="hidden sm:inline text-xs text-[#A0A0A0]">
                        Tailored campaigns for {selectedIndustry.name} businesses
                      </span>
                      <MagneticButton
                        onClick={() => {
                          trackCtaInteraction(
                            `Industry Enquiry: ${selectedIndustry.name}`,
                            '/works/industries'
                          );
                          onEnquireTopic(`${selectedIndustry.name} Marketing`);
                        }}
                        className="inline-flex items-center px-3 sm:px-4 py-2 rounded-lg bg-[#ED292E] hover:bg-[#d12025] text-white text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <span>Discuss {selectedIndustry.name}</span>
                        <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                      </MagneticButton>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
