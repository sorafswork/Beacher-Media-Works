import { motion } from 'motion/react';
import { siteConfig } from '../../config/siteConfig';
import { trackCtaInteraction } from '../../lib/analytics';

interface SocialLinksProps {
  source: string;
  size?: 'sm' | 'md';
  showLabels?: boolean;
  className?: string;
}

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
    </svg>
  );
}

const SOCIAL_ITEMS = [
  {
    id: 'linkedin',
    label: 'LinkedIn',
    url: siteConfig.socialLinks.linkedin,
    Icon: LinkedInIcon,
  },
  {
    id: 'facebook',
    label: 'Facebook',
    url: siteConfig.socialLinks.facebook,
    Icon: FacebookIcon,
  },
  {
    id: 'instagram',
    label: 'Instagram',
    url: siteConfig.socialLinks.instagram,
    Icon: InstagramIcon,
  },
] as const;

export function SocialLinks({
  source,
  size = 'md',
  showLabels = false,
  className = '',
}: SocialLinksProps) {
  const iconClass = size === 'sm' ? 'w-4 h-4' : 'w-[18px] h-[18px]';
  const boxClass = showLabels
    ? 'px-3.5 py-2.5 min-h-[42px] gap-2'
    : size === 'sm'
    ? 'w-10 h-10 min-w-[40px] min-h-[40px]'
    : 'w-11 h-11 min-w-[44px] min-h-[44px]';

  return (
    <div className={`flex flex-wrap items-center gap-2.5 ${className}`}>
      {SOCIAL_ITEMS.map(({ id, label, url, Icon }) => (
        <motion.a
          key={id}
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Follow Beacher Media Works on ${label}`}
          title={`Beacher Media Works on ${label}`}
          onClick={() => trackCtaInteraction(`Social Click: ${label}`, source)}
          whileHover={{ y: -2, scale: 1.04 }}
          whileTap={{ scale: 0.94 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className={`inline-flex items-center justify-center rounded-xl bg-[#141414] border border-[#292929] text-[#E0E0E0] hover:text-white hover:bg-[#ED292E] hover:border-[#ED292E] hover:shadow-[0_10px_24px_-10px_rgba(237,41,46,0.6)] transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#ED292E] ${boxClass}`}
        >
          <Icon className={`${iconClass} shrink-0`} />
          {showLabels && <span className="text-xs font-semibold whitespace-nowrap">{label}</span>}
        </motion.a>
      ))}
    </div>
  );
}
