import { Phone, MessageCircle, Lock } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';

interface FooterProps {
  onNavigateSection: (sectionId: string) => void;
  onOpenAdmin: () => void;
}

export function Footer({ onNavigateSection, onOpenAdmin }: FooterProps) {
  return (
    <footer className="relative z-10 border-t border-[#292929] bg-[#090909] py-12 px-6 lg:px-12">
      <div className="max-w-[1440px] mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div className="flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-lg bg-white p-1.5 flex items-center justify-center shrink-0">
            <img
              src={siteConfig.logoPath}
              alt="Beacher Media Works"
              className="w-full h-full object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
          <div>
            <div className="font-display text-sm font-bold text-white">
              {siteConfig.companyName}
            </div>
            <div className="text-xs text-[#A0A0A0]">{siteConfig.tagline}</div>
          </div>
        </div>

        <nav className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#A0A0A0]">
          {['home', 'about', 'services', 'works', 'review', 'faq', 'contact'].map((sec) => (
            <button
              key={sec}
              type="button"
              onClick={() => onNavigateSection(sec)}
              className="uppercase tracking-wider hover:text-white transition-colors cursor-pointer"
            >
              {sec === 'works' ? 'Our Works' : sec}
            </button>
          ))}
        </nav>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <a
            href={siteConfig.contact.callUrl}
            className="inline-flex items-center gap-1.5 text-white hover:text-[#ED292E] transition-colors font-mono-tabular"
          >
            <Phone className="w-3.5 h-3.5 text-[#ED292E]" />
            <span>{siteConfig.contact.phoneDisplay}</span>
          </a>
          <a
            href={siteConfig.contact.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[#A0A0A0] hover:text-white transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5 text-[#ED292E]" />
            <span>WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex items-center gap-1.5 text-[#A0A0A0] hover:text-white transition-colors cursor-pointer"
          >
            <Lock className="w-3 h-3" />
            <span>Admin Portal</span>
          </button>
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto mt-8 pt-6 border-t border-[#292929]/70 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#666]">
        <span>© {new Date().getFullYear()} Beacher Media Works. All rights reserved.</span>
        <span>50+ Employees · 16+ Years of Experience · 153+ Clients · 175+ Projects Completed</span>
      </div>
    </footer>
  );
}
