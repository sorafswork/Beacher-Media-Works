import { motion } from 'motion/react';
import { Phone, MessageCircle, ArrowUp, Lock, ArrowUpRight } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { trackCtaInteraction } from '../lib/analytics';
import { MagneticButton } from './ui/MotionPrimitives';
import { SocialLinks } from './ui/SocialLinks';

interface FooterProps {
  onNavigateSection: (sectionId: string) => void;
  onSelectService: (serviceId: string) => void;
  onOpenAdmin: () => void;
}

const QUICK_LINKS = [
  { label: 'Home', id: 'home' },
  { label: 'About', id: 'about' },
  { label: 'Services', id: 'services' },
  { label: 'Our Works', id: 'works' },
  { label: 'Review', id: 'review' },
  { label: 'FAQ', id: 'faq' },
  { label: 'Contact', id: 'contact' },
];

const FOOTER_SERVICES = [
  { label: 'Digital Marketing', serviceId: 'digital-advertising' },
  { label: 'Social Media Management', serviceId: 'social-media-management' },
  { label: 'SEO & Online Visibility', serviceId: 'seo-online-visibility' },
  { label: 'Lead Generation', serviceId: 'lead-generation' },
  { label: 'Branding & Creative Design', serviceId: 'branding-creative-design' },
  { label: 'Website Development', serviceId: 'website-development' },
  { label: 'Video Production', serviceId: 'video-production' },
];

export function Footer({ onNavigateSection, onSelectService, onOpenAdmin }: FooterProps) {
  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleServiceLink = (serviceId: string) => {
    onSelectService(serviceId);
    onNavigateSection('services');
  };

  return (
    <footer className="relative z-10 bg-[#090909]/90 bg-studio-radial-alt border-t border-[#292929] overflow-hidden">
      {/* Subtle animated red connecting accent line */}
      <div className="relative h-px w-full bg-[#292929] overflow-hidden">
        <div className="animate-line-sweep h-full w-1/3 bg-gradient-to-r from-transparent via-[#ED292E] to-transparent" />
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-12 lg:py-14">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.08 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-2 lg:grid-cols-12 gap-6 sm:gap-8"
        >
          {/* Column 1 — Brand Identity */}
          <div className="col-span-2 lg:col-span-4 space-y-3.5 sm:space-y-4">
            <button
              type="button"
              onClick={() => onNavigateSection('home')}
              className="inline-flex items-center gap-3 text-left cursor-pointer group focus:outline-none"
            >
              <img
                src={siteConfig.logoMarkPath}
                alt="Beacher Media Works logo mark"
                loading="lazy"
                decoding="async"
                className="w-9 h-9 sm:w-10 sm:h-10 object-contain shrink-0 transition-transform duration-200 group-hover:scale-105"
                referrerPolicy="no-referrer"
              />
              <div>
                <div className="font-display text-base sm:text-lg font-bold text-white group-hover:text-[#ED292E] transition-colors">
                  {siteConfig.companyName}
                </div>
                <div className="text-[11px] sm:text-xs font-medium text-[#ED292E]">
                  {siteConfig.tagline}
                </div>
              </div>
            </button>

            <p className="text-xs sm:text-sm text-[#A0A0A0] leading-relaxed max-w-sm">
              {siteConfig.positioning}
            </p>

            <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] sm:text-xs text-[#A0A0A0] font-mono-tabular">
              <span>50+ Employees</span>
              <span aria-hidden="true">·</span>
              <span>16+ Years</span>
              <span aria-hidden="true">·</span>
              <span>153+ Clients</span>
              <span aria-hidden="true">·</span>
              <span>175+ Projects</span>
            </div>

            <div className="pt-1 space-y-1.5">
              <div className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.16em] text-[#A0A0A0]">
                Follow Us
              </div>
              <SocialLinks source="/footer" size="sm" />
            </div>
          </div>

          {/* Column 2 — Quick Links */}
          <div className="col-span-1 lg:col-span-2 space-y-2.5 sm:space-y-3">
            <h3 className="font-display text-[11px] sm:text-xs font-semibold uppercase tracking-[0.16em] text-white">
              Quick Links
            </h3>
            <ul className="space-y-0.5 sm:space-y-1">
              {QUICK_LINKS.map((link) => (
                <li key={link.id}>
                  <button
                    type="button"
                    onClick={() => onNavigateSection(link.id)}
                    className="group relative inline-flex items-center min-h-[30px] sm:min-h-[34px] text-xs sm:text-sm text-[#A0A0A0] hover:text-white transition-colors cursor-pointer"
                  >
                    <span
                      aria-hidden="true"
                      className="w-0 group-hover:w-2 h-px bg-[#ED292E] mr-0 group-hover:mr-1.5 transition-all duration-200"
                    />
                    <span>{link.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3 — Our Services */}
          <div className="col-span-1 lg:col-span-3 space-y-2.5 sm:space-y-3">
            <h3 className="font-display text-[11px] sm:text-xs font-semibold uppercase tracking-[0.16em] text-white">
              Our Services
            </h3>
            <ul className="space-y-0.5 sm:space-y-1">
              {FOOTER_SERVICES.map((srv) => (
                <li key={srv.label}>
                  <button
                    type="button"
                    onClick={() => handleServiceLink(srv.serviceId)}
                    className="group relative inline-flex items-center min-h-[30px] sm:min-h-[34px] text-xs sm:text-sm text-[#A0A0A0] hover:text-white transition-colors text-left cursor-pointer"
                  >
                    <span
                      aria-hidden="true"
                      className="w-0 group-hover:w-2 h-px bg-[#ED292E] mr-0 group-hover:mr-1.5 transition-all duration-200 shrink-0"
                    />
                    <span>{srv.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4 — Verified Contact */}
          <div className="col-span-2 lg:col-span-3 space-y-2.5 sm:space-y-3">
            <h3 className="font-display text-[11px] sm:text-xs font-semibold uppercase tracking-[0.16em] text-white">
              Contact
            </h3>

            <div className="grid grid-cols-2 lg:grid-cols-1 gap-2.5">
              <a
                href={siteConfig.contact.callUrl}
                onClick={() => trackCtaInteraction('Footer Call Click', '/footer')}
                className="flex items-center gap-2.5 p-3 min-h-[50px] rounded-xl bg-[#141414] border border-[#292929] hover:border-[#ED292E] transition-colors group"
              >
                <Phone className="w-4 h-4 text-[#ED292E] shrink-0" />
                <div className="min-w-0">
                  <div className="text-[10px] text-[#A0A0A0]">Phone</div>
                  <div className="text-xs sm:text-sm font-semibold font-mono-tabular text-white group-hover:text-[#ED292E] transition-colors truncate">
                    {siteConfig.contact.phoneDisplay}
                  </div>
                </div>
              </a>

              <a
                href={siteConfig.contact.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackCtaInteraction('Footer WhatsApp Click', '/footer')}
                className="flex items-center justify-between gap-2 p-3 min-h-[50px] rounded-xl bg-[#141414] border border-[#292929] hover:border-[#ED292E] transition-colors group"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <MessageCircle className="w-4 h-4 text-[#ED292E] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-[10px] text-[#A0A0A0]">WhatsApp</div>
                    <div className="text-xs sm:text-sm font-semibold text-white group-hover:text-[#ED292E] transition-colors truncate">
                      Chat Now
                    </div>
                  </div>
                </div>
                <ArrowUpRight className="hidden sm:block w-4 h-4 text-[#A0A0A0] group-hover:text-white shrink-0" />
              </a>
            </div>

            <div className="pt-0.5 flex items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigateSection('contact')}
                className="group min-h-[34px] text-xs font-semibold text-[#ED292E] hover:text-white transition-colors inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>Start a Project Enquiry</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </motion.div>

        {/* Bottom Copyright, Admin Portal & Back to Top */}
        <div className="mt-8 sm:mt-10 pt-5 border-t border-[#292929] flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] sm:text-xs text-[#A0A0A0]">
          <span>
            © {new Date().getFullYear()} {siteConfig.companyName}. All rights reserved.
          </span>

          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-1 text-[#A0A0A0] hover:text-white transition-colors cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Admin Portal</span>
            </button>

            <MagneticButton
              onClick={handleBackToTop}
              aria-label="Back to top"
              className="inline-flex items-center min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#141414] border border-[#292929] hover:border-[#ED292E] text-white transition-colors cursor-pointer"
            >
              <span>Back to Top</span>
              <ArrowUp className="w-3.5 h-3.5 text-[#ED292E]" />
            </MagneticButton>
          </div>
        </div>
      </div>
    </footer>
  );
}
