import { useState } from 'react';
import { ExternalLink, ChevronDown, ArrowRight, Layers, Briefcase } from 'lucide-react';
import {
  AGENCY_STATS,
  CLIENT_PROJECTS,
  INDUSTRIES_DATA,
  ADDITIONAL_PORTFOLIO_CATEGORIES,
  type ClientProject,
} from '../../data/agencyData';
import { AnimatedCounter } from '../AnimatedCounter';
import { trackCtaInteraction } from '../../lib/analytics';

interface OurWorksSectionProps {
  activeTab: 'projects' | 'industries' | 'projectx';
  onChangeTab: (tab: 'projects' | 'industries' | 'projectx') => void;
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
        className={`pointer-events-none sm:pointer-events-auto absolute left-1/2 -translate-x-1/2 bottom-full mb-3 w-[min(300px,85vw)] z-30 rounded-xl bg-[#141414] border border-[#292929] shadow-2xl p-4 transition-all duration-200 ease-out ${
          showPopup
            ? 'opacity-100 translate-y-0 visible'
            : 'opacity-0 translate-y-2 invisible'
        }`}
      >
        <div className="flex items-center gap-3.5">
          <div className="w-16 h-16 rounded-lg bg-white p-2 shrink-0 flex items-center justify-center border border-[#292929]/40">
            {!logoFailed ? (
              <img
                src={project.logoPath}
                alt={`${project.name} official logo`}
                className="w-full h-full object-contain"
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

      {/* Main Clickable Project Logo Card */}
      <div className="rounded-2xl bg-[#1B1B1B] border border-[#292929] group-hover:border-[#ED292E]/70 transition-colors p-5 flex flex-col justify-between h-full">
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
          <div className="h-36 w-full rounded-xl bg-white p-4 flex items-center justify-center overflow-hidden">
            {!logoFailed ? (
              <img
                src={project.logoPath}
                alt={`${project.name} official logo`}
                onError={() => setLogoFailed(true)}
                className="max-h-full max-w-full object-contain transition-transform duration-200 ease-out group-hover:scale-105"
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
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:text-[#ED292E] transition-colors"
          >
            <span>Visit Website</span>
            <ExternalLink className="w-3.5 h-3.5" />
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
      </div>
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
      className="relative py-24 lg:py-32 border-t border-[#292929] bg-[#090909]/85"
    >
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 space-y-14">
        {/* Top Row: Narrative + 153+ Clients / 175+ Projects */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#ED292E]">
              Scene 04 · Our Works &amp; Industries
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white">
              Verified client partnerships and industry specialization.
            </h2>
            <p className="text-base text-[#A0A0A0] max-w-2xl leading-relaxed">
              Explore live client brands we represent, sector-specific growth frameworks, and our
              curated ProjectX workspace.
            </p>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-4">
            {worksStats.map((stat) => (
              <div
                key={stat.label}
                className="p-5 rounded-xl bg-[#141414] border border-[#292929]"
              >
                <div className="text-3xl sm:text-4xl font-bold text-white">
                  <AnimatedCounter target={stat.value} suffix={stat.suffix} />
                </div>
                <div className="text-xs font-medium text-[#ED292E] mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Sub-Navigation Switcher: Projects | Industries | ProjectX */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[#292929] pb-4">
          <button
            type="button"
            onClick={() => onChangeTab('projects')}
            className={`px-4 py-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'projects'
                ? 'bg-[#ED292E] text-white'
                : 'bg-[#141414] text-[#A0A0A0] hover:text-white border border-[#292929]'
            }`}
          >
            Projects ({CLIENT_PROJECTS.length})
          </button>
          <button
            type="button"
            onClick={() => onChangeTab('industries')}
            className={`px-4 py-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'industries'
                ? 'bg-[#ED292E] text-white'
                : 'bg-[#141414] text-[#A0A0A0] hover:text-white border border-[#292929]'
            }`}
          >
            Industries ({INDUSTRIES_DATA.length})
          </button>
          <button
            type="button"
            onClick={() => onChangeTab('projectx')}
            className={`px-4 py-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'projectx'
                ? 'bg-[#ED292E] text-white'
                : 'bg-[#141414] text-[#A0A0A0] hover:text-white border border-[#292929]'
            }`}
          >
            ProjectX
          </button>
        </div>

        {/* TAB 1: PROJECTS */}
        {activeTab === 'projects' && (
          <div className="space-y-16">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5 pt-2">
              {CLIENT_PROJECTS.map((project) => (
                <ProjectLogoCard key={project.id} project={project} />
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
                      className="rounded-xl bg-[#141414] border border-[#292929] overflow-hidden"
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

                      {isOpen && (
                        <div className="px-5 pb-5 pt-2 border-t border-[#292929] space-y-3">
                          <p className="text-xs text-[#A0A0A0] leading-relaxed">{cat.statusNote}</p>
                          <button
                            type="button"
                            onClick={() => onEnquireTopic(cat.title)}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#ED292E] hover:text-white transition-colors cursor-pointer"
                          >
                            <span>Request {cat.title} Credentials</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: INDUSTRIES (Real Estate, Supermarket, Education, Healthcare ONLY) */}
        {activeTab === 'industries' && (
          <div className="space-y-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {INDUSTRIES_DATA.map((ind) => {
                const isSelected = ind.id === selectedIndustry.id;
                return (
                  <button
                    key={ind.id}
                    type="button"
                    onClick={() => onSelectIndustryId(ind.id)}
                    className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#1B1B1B] border-[#ED292E] text-white'
                        : 'bg-[#141414] border-[#292929] text-[#A0A0A0] hover:text-white'
                    }`}
                  >
                    <div className="font-display text-base font-bold text-white">{ind.name}</div>
                    <div className="text-xs text-[#A0A0A0] mt-1 line-clamp-2">{ind.tagline}</div>
                  </button>
                );
              })}
            </div>

            <div className="rounded-2xl bg-[#141414] border border-[#292929] overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-5 relative min-h-[260px] bg-[#090909]">
                <img
                  src={selectedIndustry.imagePath}
                  alt={`${selectedIndustry.name} marketing showcase`}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090909]/80 via-transparent to-transparent" />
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
                  <button
                    type="button"
                    onClick={() => {
                      trackCtaInteraction(
                        `Industry Enquiry: ${selectedIndustry.name}`,
                        '/works/industries'
                      );
                      onEnquireTopic(`${selectedIndustry.name} Marketing`);
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#ED292E] hover:bg-[#d12025] text-white text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <span>Discuss {selectedIndustry.name} Growth</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: PROJECTX (Dedicated Section — no invented ProjectX details) */}
        {activeTab === 'projectx' && (
          <div className="rounded-2xl bg-[#141414] border border-[#292929] p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#ED292E]">
                <Layers className="w-4 h-4" />
                <span>Our Works · ProjectX</span>
              </div>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                ProjectX Showcase
              </h3>
              <p className="text-sm sm:text-base text-[#A0A0A0] leading-relaxed">
                This dedicated section is reserved exclusively for official ProjectX creative assets,
                campaign documentation, and verified deliverables supplied by Beacher Media Works.
                No placeholder metrics or unverified case study claims are displayed.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onEnquireTopic('ProjectX Information')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#ED292E] hover:bg-[#d12025] text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <span>Request ProjectX Briefing</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onChangeTab('projects')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#1B1B1B] border border-[#292929] text-white text-xs font-semibold hover:border-[#444] transition-colors cursor-pointer"
                >
                  <Briefcase className="w-3.5 h-3.5" />
                  <span>View Active Client Projects</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-xl bg-[#090909] border border-[#292929] p-8 text-center space-y-3">
              <div className="w-12 h-12 rounded-xl bg-[#1B1B1B] border border-[#292929] mx-auto flex items-center justify-center text-[#ED292E] font-display font-bold text-lg">
                PX
              </div>
              <div className="text-sm font-semibold text-white">
                Supplied ProjectX Assets Slot
              </div>
              <p className="text-xs text-[#A0A0A0] leading-relaxed">
                Ready for official ProjectX media, creative decks, and verified project details.
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
