export const siteConfig = {
  companyName: 'Beacher Media Works',
  tagline: "From Your Passion to People's Hearts.",
  headline: 'WE BUILD BRANDS. WE CREATE IMPACT.',
  subheadline:
    'We combine creativity, strategy and digital innovation to help businesses build meaningful connections and strengthen their online presence.',
  positioning:
    'A creative digital marketing agency helping businesses strengthen their digital presence, build meaningful brand identities and create business growth through strategic marketing and creative digital solutions.',
  logoPath: '/assets/clients/beacher_logo_transparent.png',
  logoMarkPath: '/assets/clients/beacher_mark_transparent.png',
  studioImage: '/src/assets/images/creative_production_studio_1796637542872.jpg',
  contact: {
    phoneDisplay: '98400 13535',
    callUrl: 'tel:+919840013535',
    whatsappUrl: 'https://wa.me/919840013535',
  },
  socialLinks: {
    linkedin: 'https://www.linkedin.com/company/beacher-media-works/',
    facebook: 'https://www.facebook.com/beacherdigitech',
    instagram:
      'https://www.instagram.com/beacherdigitech?utm_source=ig_web_button_share_sheet&hvrq=ZDNlZDc0MzIxNw==',
  },
  analytics: {
    ga4MeasurementId: import.meta.env.VITE_GA4_MEASUREMENT_ID || '',
    clarityProjectId: import.meta.env.VITE_CLARITY_PROJECT_ID || '',
  },
  supabase: {
    url: import.meta.env.VITE_SUPABASE_URL || '',
    anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || '',
  },
  promoBanner: {
    enabled: true,
    kicker: 'Digital Growth Retainers',
    message: 'Explore our Basic Starter Package (₹16,000) or Meta & Google Ads management.',
    ctaLabel: 'View Packages',
    targetId: 'packages',
  },
} as const;
