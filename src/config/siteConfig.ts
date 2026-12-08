export const siteConfig = {
  companyName: 'Beacher Media Works',
  tagline: "From Your Passion to People's Hearts.",
  headline: 'WE BUILD BRANDS. WE CREATE IMPACT.',
  subheadline:
    'We combine creativity, strategy and digital innovation to help businesses build meaningful connections and strengthen their online presence.',
  logoPath: '/assets/aistudio/Beacher_Media_Works_Logo_8d2f009e.png',
  studioImage: '/src/assets/images/creative_production_studio_1796637542872.jpg',
  contact: {
    phoneDisplay: '98400 13535',
    callUrl: 'tel:+919840013535',
    whatsappUrl: 'https://wa.me/919840013535',
  },
  analytics: {
    ga4MeasurementId: import.meta.env.VITE_GA4_MEASUREMENT_ID || '',
    clarityProjectId: import.meta.env.VITE_CLARITY_PROJECT_ID || '',
  },
  supabase: {
    url: import.meta.env.VITE_SUPABASE_URL || '',
    anonKey: import.meta.env.VITE_SUPABASE_ANON_KEY || '',
  },
} as const;
