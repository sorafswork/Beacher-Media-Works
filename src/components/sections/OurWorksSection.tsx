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
        className={`pointer-events-none sm:pointer-events-auto absolute left-1/2 -translate-x-1/2 bottom-full mb-3 w-[min(308px,calc(100vw-2.5rem))] z-30 rounded-xl bg-[#141414] border border-[#292929] shadow-2xl p-4 transition-all duration-200 ease-out ${
          showPopup
            ? 'opacity-100 translate-y-0 visible'
            : 'opacity-0 translate-y-2 invisible'
        }`}
      >
        <div className="flex items-center gap-3.5">
          <div className="w-20 h-20 rounded-lg bg-white p-1.5 shrink-0 flex items-center justify-center border border-[#292929]/40 overflow-hidden">
            {!logoFailed ? (
              <img
                src={project.logoPath}
                alt={`${project.name} official logo`}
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
              className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#ED292E] hover:text-white transition-colors pointer-events-auto"
            >
              <span>Visit Website</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>

      {/* Main Clickable Project Logo Card with Subtle 3D Tilt */}
      <TiltCard
        maxTiltDeg={3}
        className="rounded-2xl bg-[#1B1B1B] border border-[#292929] group-hover:border-[#ED292E]/70 transition-colors p-5 flex flex-col justify-between h-full"
      >
        <a
          href={project.website}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => {
            // On touch-first mobile viewports, first tap reveals preview if not already open; second tap or explicit button visits site
            if (window.matchMedia('(hover: none)').matches && !tappedOpen) {
              e.preventDefault();
              setTappedOpen(true);
              return;
            }
            trackCtaInteraction(`Project Card Click: ${project.name}`, '/works');
          }}
          className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ED292E] rounded-xl"
        >
          {/* Original Logo Display Preserving Proportions & Colours */}
          <div
            className={`h-44 w-full rounded-xl bg-white flex items-center justify-center overflow-hidden ${
              project.id === 'suji-masala' ? 'p-1' : 'p-2'
            }`}
          >
            {!logoFailed ? (
              <img
                src={project.logoPath}
                alt={`${project.name} official logo`}
                onError={() => setLogoFailed(true)}
                className={`h-full w-full object-contain transition-transform duration-200 ease-out ${
                  project.id === 'suji-masala'
                    ? 'scale-[1.68] translate-y-[14%] group-hover:scale-[1.75]'
                    : 'scale-[1.03] group-hover:scale-[1.08]'
                }`}
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="text-center px-3">
                <div className="text-sm font-bold text-[#090909]">{project.name}</div>
                <div className="text-[11px] text-neutral-500 mt-1">
                  Official logo placeholder ({project.displayDomain})
                </div>
              </div>
            )}
          </div>

          <div className="mt-4 space-y-1.5">
            <div className="text-[11px] font-medium text-[#A0A0A0]">{project.sector}</div>
            <h3 className="font-display text-lg font-bold text-white group-hover:text-[#ED292E] transition-colors">
              {project.name}
            </h3>
            <p className="text-xs text-[#A0A0A0] leading-relaxed">{project.summary}</p>
          </div>
        </a>

        {/* Always-accessible External Website Link (essential for mobile & keyboard users) */}
        <div className="mt-5 pt-4 border-t border-[#292929] flex items-center justify-between gap-2">
          <a
            href={project.website}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackCtaInteraction(`Visit Website Link: ${project.name}`, '/works')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:text-[#ED292E] transition-colors group/visit"
          >
            <span>Visit Website</span>
            <ExternalLink className="w-3.5 h-3.5 transition-transform duration-200 group-hover/visit:translate-x-0.5 group-hover/visit:-translate-y-0.5" />
          </a>

          {tappedOpen && (
            <button
              type="button"
              onClick={() => setTappedOpen(false)}
              className="text-[11px] text-[#A0A0A0] hover:text-white lg:hidden cursor-pointer"
            >
              Close Preview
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
      className="relative py-20 sm:py-24 lg:py-32 border-t border-[#292929] bg-[#090909]/35 bg-studio-radial-alt"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-6 lg:px-12 space-y-14">
        {/* Top Row: Narrative + Stats on Left, Morphing Portfolio/Industry Visual Stage on Right */}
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
                Scene 04 · Our Works &amp; Industries
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white">
                Verified client partnerships and industry specialization.
              </h2>
              <p className="text-base text-[#A0A0A0] max-w-2xl leading-relaxed">
                Explore live client brands we represent and sector-specific digital growth frameworks
                engineered for measurable business impact.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 max-w-md pt-1">
              {worksStats.map((stat) => (
                <TiltCard
                  key={stat.label}
                  maxTiltDeg={2.5}
                  className="p-4 sm:p-5 rounded-xl bg-[#141414] border border-[#292929] hover:border-[#ED292E]/50 transition-colors"
                >
                  <div className="text-2xl sm:text-3xl font-bold text-white">
                    <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                  </div>
                  <div className="text-xs font-medium text-[#ED292E] mt-1">{stat.label}</div>
                </TiltCard>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div
              data-motion-stage="works"
              aria-hidden="true"
              className="w-full h-[195px] sm:h-[250px] lg:h-[310px]"
            />
          </div>
        </motion.div>

        {/* Sub-Navigation Switcher: Projects | Industries */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#292929] pb-4">
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => onChangeTab('projects')}
            className={`relative px-4 py-2.5 min-h-[40px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'projects'
                ? 'text-white'
                : 'bg-[#141414] text-[#A0A0A0] hover:text-white border border-[#292929] hover:border-[#444]'
            }`}
          >
            {activeTab === 'projects' && (
              <motion.span
                layoutId="works-subnav-active"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                className="absolute inset-0 rounded-lg bg-[#ED292E]"
              />
            )}
            <span className="relative z-10">Projects ({CLIENT_PROJECTS.length})</span>
          </motion.button>
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => onChangeTab('industries')}
            className={`relative px-4 py-2.5 min-h-[40px] rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'industries'
                ? 'text-white'
                : 'bg-[#141414] text-[#A0A0A0] hover:text-white border border-[#292929] hover:border-[#444]'
            }`}
          >
            {activeTab === 'industries' && (
              <motion.span
                layoutId="works-subnav-active"
                transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                className="absolute inset-0 rounded-lg bg-[#ED292E]"
              />
            )}
            <span className="relative z-10">Industries ({INDUSTRIES_DATA.length})</span>
          </motion.button>
        </div>

        {/* TAB 1 vs TAB 2 with Smooth Cinematic Transitions */}
        <AnimatePresence mode="wait">
          {activeTab === 'projects' ? (
            <motion.div
              key="tab-projects"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-16"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5 pt-2">
                {CLIENT_PROJECTS.map((project, idx) => (
                  <motion.div
                    key={project.id}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: 0.45, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <ProjectLogoCard project={project} />
                  </motion.div>
                ))}
              </div>

            {/* Additional Portfolio Categories (Expandable Previews without fabricated case studies) */}
            <div className="pt-8 border-t border-[#292929] space-y-6">
              <div>
                <h3 className="font-display text-2xl font-bold text-white">
                  Creative &amp; Campaign Portfolio Categories
                </h3>
                <p className="text-sm text-[#A0A0A0] mt-1">
                  Inspect our core creative disciplines. Full agency reel and client deck assets are
                  presented live during discovery consultations.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {ADDITIONAL_PORTFOLIO_CATEGORIES.map((cat) => {
                  const isOpen = expandedCategory === cat.id;
                  return (
                    <div
                      key={cat.id}
                      className="rounded-xl bg-[#141414] border border-[#292929] hover:border-[#ED292E]/50 hover:-translate-y-0.5 transition-all duration-200 overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedCategory((prev) => (prev === cat.id ? null : cat.id))
                        }
                        className="w-full p-5 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-[#1B1B1B] transition-colors"
                      >
                        <div>
                          <div className="text-sm font-semibold text-white">{cat.title}</div>
                          <div className="text-xs text-[#A0A0A0] mt-0.5">{cat.subtitle}</div>
                        </div>
                        <ChevronDown
                          className={`w-4 h-4 text-[#A0A0A0] shrink-0 transition-transform duration-200 ${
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
                            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                            className="overflow-hidden"
                          >
                            <div className="px-5 pb-5 pt-2 border-t border-[#292929] space-y-3">
                              <p className="text-xs text-[#A0A0A0] leading-relaxed">{cat.statusNote}</p>
                              <button
                                type="button"
                                onClick={() => onEnquireTopic(cat.title)}
                                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#ED292E] hover:text-white transition-colors cursor-pointer group"
                              >
                                <span>Request {cat.title} Credentials</span>
                                <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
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
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-8"
          >
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {INDUSTRIES_DATA.map((ind) => {
                const isSelected = ind.id === selectedIndustry.id;
                return (
                  <motion.button
                    key={ind.id}
                    type="button"
                    whileHover={{ y: -3 }}
                    whileTap={{ scale: 0.97 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    onClick={() => onSelectIndustryId(ind.id)}
                    className={`p-4 min-h-[76px] rounded-xl border text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#1B1B1B] border-[#ED292E] text-white shadow-[0_8px_24px_-12px_rgba(237,41,46,0.45)]'
                        : 'bg-[#141414] border-[#292929] text-[#A0A0A0] hover:text-white hover:border-[#ED292E]/50'
                    }`}
                  >
                    <div className="font-display text-base font-bold text-white">{ind.name}</div>
                    <div className="text-xs text-[#A0A0A0] mt-1 line-clamp-2">{ind.tagline}</div>
                  </motion.button>
                );
              })}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={selectedIndustry.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-2xl bg-[#141414] border border-[#292929] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch group/ind"
              >
                <div className="lg:col-span-5 relative min-h-[260px] bg-[#090909] overflow-hidden">
                  <motion.img
                    key={selectedIndustry.imagePath}
                    initial={{ scale: 1.07, opacity: 0.5 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                    src={selectedIndustry.imagePath}
                    alt={`${selectedIndustry.name} marketing showcase`}
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover/ind:scale-105"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#090909]/85 via-transparent to-transparent" />
                  <div className="absolute bottom-5 left-5 right-5">
                    <div className="text-xs font-semibold text-[#ED292E] uppercase tracking-wider">
                      Industry Practice
                    </div>
                    <div className="font-display text-2xl font-bold text-white mt-0.5">
                      {selectedIndustry.name}
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-7 p-6 sm:p-8 space-y-6 flex flex-col justify-between">
                  <div className="space-y-5">
                    <p className="text-base text-[#A0A0A0] leading-relaxed">
                      {selectedIndustry.introduction}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
                      <div>
                        <h4 className="font-display text-xs font-semibold uppercase tracking-wider text-white mb-2.5">
                          Marketing Requirements
                        </h4>
                        <ul className="space-y-2 text-xs text-[#A0A0A0]">
                          {selectedIndustry.requirements.map((req) => (
                            <li key={req} className="leading-relaxed">
                              · {req}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h4 className="font-display text-xs font-semibold uppercase tracking-wider text-white mb-2.5">
                          Business Opportunities
                        </h4>
                        <ul className="space-y-2 text-xs text-[#A0A0A0]">
                          {selectedIndustry.opportunities.map((opp) => (
                            <li key={opp} className="leading-relaxed">
                              · {opp}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#292929]">
                      <div className="text-xs font-semibold uppercase tracking-wider text-white mb-2">
                        Relevant Services
                      </div>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#A0A0A0]">
                        {selectedIndustry.relevantServices.map((srv, idx) => (
                          <span key={srv}>
                            {idx > 0 && <span className="mr-4 text-[#292929]">/</span>}
                            {srv}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#292929] flex flex-wrap items-center justify-between gap-4">
                    <span className="text-xs text-[#A0A0A0]">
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
                      className="inline-flex items-center px-5 py-2.5 rounded-lg bg-[#ED292E] hover:bg-[#d12025] text-white text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <span>Discuss {selectedIndustry.name} Growth</span>
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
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
