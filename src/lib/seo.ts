export type SeoRouteKey =
  | 'home'
  | 'about'
  | 'services'
  | 'packages'
  | 'works'
  | 'review'
  | 'faq'
  | 'contact'
  | 'admin';

interface SeoMetaEntry {
  title: string;
  description: string;
  canonicalPath: string;
  robots: string;
}

const DEFAULT_ROBOTS =
  'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

export const SEO_METADATA: Record<SeoRouteKey, SeoMetaEntry> = {
  home: {
    title: 'Beacher Media Works | Digital Marketing Agency in Chennai',
    description:
      'Creative digital marketing agency in Chennai offering SEO, social media marketing, Google & Meta Ads, branding, and website development. Call 98400 13535.',
    canonicalPath: '/',
    robots: DEFAULT_ROBOTS,
  },
  about: {
    title: 'About Beacher Media Works | 16+ Years Digital Agency',
    description:
      'Meet Beacher Media Works: 50+ specialists with 16+ years of experience serving 153+ clients across 175+ completed creative and digital marketing projects.',
    canonicalPath: '/',
    robots: DEFAULT_ROBOTS,
  },
  services: {
    title: 'SEO, Social Media & Ads Services | Beacher Media Works',
    description:
      'Explore 10 digital marketing services in Chennai: social media management, SEO, Google & Meta Ads, lead generation, branding, video production, and web dev.',
    canonicalPath: '/',
    robots: DEFAULT_ROBOTS,
  },
  packages: {
    title: 'Digital Marketing Packages & Pricing | Beacher Media Works',
    description:
      'Transparent agency pricing: Basic Starter Package at ₹16,000, Meta & Google Ads management at ₹8,000 per campaign, and tailored Premium growth retainers.',
    canonicalPath: '/',
    robots: DEFAULT_ROBOTS,
  },
  works: {
    title: 'Our Works & Industries Served | Beacher Media Works',
    description:
      'View verified client brands and industry marketing frameworks for Real Estate, Supermarket, Education, and Healthcare businesses served by our team.',
    canonicalPath: '/',
    robots: DEFAULT_ROBOTS,
  },
  review: {
    title: 'Client Partnerships & Trust | Beacher Media Works',
    description:
      'Discover verified client businesses partnered with Beacher Media Works across organic foods, healthcare, industrial fabrication, cleaning, and FMCG sectors.',
    canonicalPath: '/',
    robots: DEFAULT_ROBOTS,
  },
  faq: {
    title: 'Digital Marketing FAQs | Beacher Media Works Chennai',
    description:
      'Get clear answers on our digital marketing services, SEO, website development, ₹8,000 Google & Meta Ads management, packages, and project onboarding.',
    canonicalPath: '/',
    robots: DEFAULT_ROBOTS,
  },
  contact: {
    title: 'Contact Beacher Media Works | Call 98400 13535',
    description:
      'Start your digital marketing, SEO, branding, or website development project. Call 98400 13535, chat on WhatsApp, or submit an enquiry with our team.',
    canonicalPath: '/',
    robots: DEFAULT_ROBOTS,
  },
  admin: {
    title: 'Admin Portal | Beacher Media Works',
    description: 'Restricted internal portal for Beacher Media Works.',
    canonicalPath: '/admin',
    robots: 'noindex, nofollow, noarchive',
  },
};

function upsertMetaTag(
  attr: 'name' | 'property',
  key: string,
  content: string
): void {
  if (typeof document === 'undefined') return;
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attr, key);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function upsertCanonicalLink(href: string): void {
  if (typeof document === 'undefined') return;
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function applyRouteSeo(routeKey: SeoRouteKey): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const meta = SEO_METADATA[routeKey] || SEO_METADATA.home;
  const origin = window.location.origin;
  const canonicalUrl = `${origin}${meta.canonicalPath}`;
  const ogImageUrl = `${origin}/og-image.jpg`;

  document.title = meta.title;
  upsertMetaTag('name', 'description', meta.description);
  upsertMetaTag('name', 'robots', meta.robots);

  upsertMetaTag('property', 'og:title', meta.title);
  upsertMetaTag('property', 'og:description', meta.description);
  upsertMetaTag('property', 'og:url', canonicalUrl);
  upsertMetaTag('property', 'og:image', ogImageUrl);

  upsertMetaTag('name', 'twitter:title', meta.title);
  upsertMetaTag('name', 'twitter:description', meta.description);
  upsertMetaTag('name', 'twitter:image', ogImageUrl);

  upsertCanonicalLink(canonicalUrl);
}
