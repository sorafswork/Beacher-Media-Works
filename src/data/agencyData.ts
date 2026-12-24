export interface AgencyStat {
  value: number;
  suffix: string;
  label: string;
  context: string;
}

export interface MegaMenuServiceItem {
  title: string;
  description: string;
  serviceId: string;
  iconName: string;
}

export interface MegaMenuCategory {
  category: string;
  items: MegaMenuServiceItem[];
}

export interface ServiceDetail {
  id: string;
  index: string;
  title: string;
  category: 'Digital Marketing' | 'Creative & Content' | 'Digital Solutions';
  shortDescription: string;
  deliverables: string[];
  benefits: string[];
  visualMotif: string;
  imagePath: string;
  imageAlt: string;
}

export interface ClientProject {
  id: string;
  name: string;
  website: string;
  displayDomain: string;
  logoPath: string;
  sector: string;
  summary: string;
}

export interface IndustrySector {
  id: string;
  name: 'Real Estate' | 'Supermarket' | 'Education' | 'Healthcare';
  tagline: string;
  introduction: string;
  requirements: string[];
  relevantServices: string[];
  opportunities: string[];
  imagePath: string;
}

export interface PackageTier {
  id: string;
  name: string;
  priceDisplay: string;
  billingNote: string;
  description: string;
  deliverables: string[];
  highlighted?: boolean;
}

export interface AdManagementCharge {
  platform: string;
  fee: string;
  scope: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface PortfolioCategoryItem {
  id: string;
  title: string;
  subtitle: string;
  statusNote: string;
}

export const AGENCY_STATS: AgencyStat[] = [
  {
    value: 50,
    suffix: '+',
    label: 'Employees',
    context: 'Dedicated strategists, designers, video editors, and performance specialists.',
  },
  {
    value: 16,
    suffix: '+',
    label: 'Years of Experience',
    context: 'Proven track record guiding regional and international brands through digital change.',
  },
  {
    value: 153,
    suffix: '+',
    label: 'Clients',
    context: 'Businesses across retail, healthcare, education, manufacturing, and services.',
  },
  {
    value: 175,
    suffix: '+',
    label: 'Projects Completed',
    context: 'Integrated brand, content, web, and advertising campaigns delivered end-to-end.',
  },
];

export const ABOUT_PILLARS = {
  whoWeAre:
    'Beacher Media Works is a creative digital marketing agency built by a multidisciplinary team of 50+ professionals with over 16 years of experience helping businesses turn passion into lasting audience connection.',
  aboutAgency:
    'We partner with ambitious brands—from emerging local ventures to established multi-location enterprises—to build coherent brand identities, produce persuasive media, and run disciplined digital growth campaigns.',
  mission:
    'To connect businesses with the right audiences through thoughtful creative storytelling, structured strategy, and transparent performance execution.',
  vision:
    'To be the most trusted creative and digital growth partner for businesses seeking meaningful brand presence and sustainable commercial impact.',
  approach:
    'Every engagement begins with brand clarity, translates strategy into cohesive visual and written assets, and scales reach through targeted digital channels and continuous campaign refinement.',
  whyChooseUs: [
    '16+ years of cross-industry creative and digital execution experience.',
    '50+ in-house specialists covering design, video, content, web, and paid media.',
    '153+ clients served and 175+ projects completed with dedicated account clarity.',
    'Transparent distinction between agency management fees and platform ad budgets.',
  ],
};

export const SERVICES_MEGA_MENU: MegaMenuCategory[] = [
  {
    category: 'Digital Marketing',
    items: [
      {
        title: 'Social Media Management',
        description: 'Consistent editorial calendars, community engagement, and channel growth.',
        serviceId: 'social-media-management',
        iconName: 'Share2',
      },
      {
        title: 'Digital Advertising',
        description: 'Targeted multi-channel campaigns built for reach and brand recall.',
        serviceId: 'digital-advertising',
        iconName: 'Megaphone',
      },
      {
        title: 'Paid Advertising',
        description: 'Structured Meta and Google ad campaigns with disciplined budget pacing.',
        serviceId: 'digital-advertising',
        iconName: 'Target',
      },
      {
        title: 'Lead Generation',
        description: 'Conversion funnels engineered to capture qualified business enquiries.',
        serviceId: 'lead-generation',
        iconName: 'Users',
      },
      {
        title: 'Performance Marketing',
        description: 'Data-backed optimization focused on measurable return on ad spend.',
        serviceId: 'performance-marketing',
        iconName: 'TrendingUp',
      },
      {
        title: 'SEO & Online Visibility',
        description: 'Technical and content search optimization to capture organic demand.',
        serviceId: 'seo-online-visibility',
        iconName: 'Search',
      },
    ],
  },
  {
    category: 'Creative & Content',
    items: [
      {
        title: 'Content Creation',
        description: 'Campaign visuals, reels, and storytelling assets tailored to your audience.',
        serviceId: 'content-creation',
        iconName: 'Layers',
      },
      {
        title: 'Branding & Creative Design',
        description: 'Visual identity systems, brand guidelines, and marketing collateral.',
        serviceId: 'branding-creative-design',
        iconName: 'PenTool',
      },
      {
        title: 'Content Writing',
        description: 'Clear brand messaging, ad copy, web copy, and editorial articles.',
        serviceId: 'content-creation',
        iconName: 'FileText',
      },
      {
        title: 'Video Production & Editing',
        description: 'Commercial shoots, motion graphics, and narrative post-production.',
        serviceId: 'video-production',
        iconName: 'Film',
      },
      {
        title: 'AI Video Creation',
        description: 'Rapid, high-craft AI-assisted promotional and explainer video production.',
        serviceId: 'video-production',
        iconName: 'Clapperboard',
      },
    ],
  },
  {
    category: 'Digital Solutions',
    items: [
      {
        title: 'Website Development',
        description: 'Responsive, high-speed corporate and conversion-focused websites.',
        serviceId: 'website-development',
        iconName: 'Globe',
      },
      {
        title: 'Website SEO',
        description: 'On-page structure, schema markup, and search-ready site architecture.',
        serviceId: 'seo-online-visibility',
        iconName: 'Code2',
      },
      {
        title: 'WhatsApp Marketing',
        description: 'Direct customer outreach, broadcast campaigns, and automated enquiry flows.',
        serviceId: 'whatsapp-marketing',
        iconName: 'MessageCircle',
      },
    ],
  },
];

export const DEDICATED_SERVICES: ServiceDetail[] = [
  {
    id: 'social-media-management',
    index: '01',
    title: 'Social Media Management',
    category: 'Digital Marketing',
    shortDescription:
      'End-to-end social channel stewardship that keeps your brand active, cohesive, and culturally relevant.',
    deliverables: [
      'Monthly content calendar and campaign planning',
      'Platform-native post design, reels, and copywriting',
      'Publishing schedule management and profile optimization',
      'Monthly engagement and audience growth reporting',
    ],
    benefits: [
      'Sustained brand presence across Instagram, Facebook, and LinkedIn',
      'Stronger audience trust through consistent visual storytelling',
    ],
    visualMotif: 'Synchronized multi-channel publishing cadence',
    imagePath: '/src/assets/images/service_social_media_1797830734666.jpg',
    imageAlt: 'Social media management studio desk with mobile visual feed grid',
  },
  {
    id: 'content-creation',
    index: '02',
    title: 'Content Creation & Marketing',
    category: 'Creative & Content',
    shortDescription:
      'Strategic visual and written content engineered to educate buyers, differentiate your brand, and inspire action.',
    deliverables: [
      'Campaign photography, static creatives, and carousel stories',
      'Brand copywriting, website copy, and editorial articles',
      'Short-form narrative scripts and hooks',
      'Content distribution strategy across owned channels',
    ],
    benefits: [
      'Clearer brand voice that turns attention into customer preference',
      'Reusable creative library built for organic and paid channels',
    ],
    visualMotif: 'Editorial storytelling matrix',
    imagePath: '/src/assets/images/creative_production_studio_1796637542872.jpg',
    imageAlt: 'Creative content production studio for digital campaigns',
  },
  {
    id: 'digital-advertising',
    index: '03',
    title: 'Digital Advertising',
    category: 'Digital Marketing',
    shortDescription:
      'Precision-targeted paid advertising across Meta and Google networks designed to reach high-intent prospects.',
    deliverables: [
      'Meta Ads and Google Ads campaign architecture',
      'Audience segmentation, geo-targeting, and retargeting setups',
      'Ad creative variants and persuasive headline testing',
      'Campaign monitoring and cost-per-result optimization',
    ],
    benefits: [
      'Immediate visibility among active local and regional buyers',
      'Transparent separation between management fees and media spend',
    ],
    visualMotif: 'Targeted acquisition reach ring',
    imagePath: '/src/assets/images/service_digital_ads_1797830734683.jpg',
    imageAlt: 'Digital advertising command display with glowing crimson signal arcs',
  },
  {
    id: 'seo-online-visibility',
    index: '04',
    title: 'SEO & Online Visibility',
    category: 'Digital Marketing',
    shortDescription:
      'Technical, on-page, and local search optimization that positions your business where customers actively search.',
    deliverables: [
      'Website SEO audit, keyword mapping, and metadata optimization',
      'Technical performance, indexing, and mobile usability fixes',
      'Local search profile alignment and structured data setup',
      'Organic ranking and search visibility progress tracking',
    ],
    benefits: [
      'Compounding organic traffic without paying for every click',
      'Higher search credibility for commercial and brand queries',
    ],
    visualMotif: 'Search authority index hierarchy',
    imagePath: '/src/assets/images/service_seo_visibility_1797830735577.jpg',
    imageAlt: 'Precision optical lenses representing SEO focus and search visibility',
  },
  {
    id: 'branding-creative-design',
    index: '05',
    title: 'Branding & Creative Design',
    category: 'Creative & Content',
    shortDescription:
      'Cohesive visual identity systems and communication design that make your business unmistakable at first glance.',
    deliverables: [
      'Brand identity systems, typography, and colour architecture',
      'Marketing brochures, pitch decks, and packaging collateral',
      'Digital campaign templates and social identity kits',
      'Consistent brand usage guidelines across touchpoints',
    ],
    benefits: [
      'Immediate visual authority across print, web, and social media',
      'Unified customer perception from first impression to purchase',
    ],
    visualMotif: 'Geometric brand emblem precision',
    imagePath: '/src/assets/images/service_branding_design_1797830737336.jpg',
    imageAlt: 'Brand identity design desk with embossed stationery, compass, and crimson swatches',
  },
  {
    id: 'video-production',
    index: '06',
    title: 'Video Production & Editing',
    category: 'Creative & Content',
    shortDescription:
      'High-impact commercial video production, editing, and AI video creation crafted for modern digital attention spans.',
    deliverables: [
      'Brand films, product showcases, and promotional reels',
      'Post-production editing, colour grading, and sound design',
      'Motion graphics and animated explainer sequences',
      'AI-assisted video creation for rapid campaign iteration',
    ],
    benefits: [
      'Higher viewer retention across social feeds and landing pages',
      'Polished motion storytelling that communicates value in seconds',
    ],
    visualMotif: 'Timeline frame & motion sequence',
    imagePath: '/src/assets/images/service_video_production_1797830736383.jpg',
    imageAlt: 'Commercial cinema camera on dolly track inside a dark film soundstage',
  },
  {
    id: 'website-development',
    index: '07',
    title: 'Website Development',
    category: 'Digital Solutions',
    shortDescription:
      'Fast, responsive, conversion-engineered websites built to represent your brand and turn visitors into enquiries.',
    deliverables: [
      'Custom UI/UX design tailored to brand identity',
      'Responsive desktop, tablet, and mobile engineering',
      'On-page Website SEO foundation and analytics integration',
      'Lead capture forms, WhatsApp integration, and call actions',
    ],
    benefits: [
      'Credible 24/7 digital flagship for clients and partners',
      'Smooth visitor journeys that convert traffic into direct leads',
    ],
    visualMotif: 'Modular responsive grid architecture',
    imagePath: '/src/assets/images/service_web_whatsapp_1797830738125.jpg',
    imageAlt: 'Matte-black laptop and smartphone displaying sleek digital product geometry',
  },
  {
    id: 'lead-generation',
    index: '08',
    title: 'Lead Generation & Strategy',
    category: 'Digital Marketing',
    shortDescription:
      'Full-funnel demand capture strategies combining compelling offers, landing experiences, and targeted traffic.',
    deliverables: [
      'Customer journey mapping and offer positioning',
      'High-converting enquiry forms and lead magnet funnels',
      'Targeted Meta and Google lead-form campaign execution',
      'Lead quality review and funnel conversion refinements',
    ],
    benefits: [
      'Predictable pipeline of qualified customer enquiries',
      'Clear alignment between marketing spend and sales conversations',
    ],
    visualMotif: 'Funnel convergence telemetry',
    imagePath: '/src/assets/images/service_digital_ads_1797830734683.jpg',
    imageAlt: 'Lead generation funnel and performance campaign visualization display',
  },
  {
    id: 'performance-marketing',
    index: '09',
    title: 'Performance Marketing',
    category: 'Digital Marketing',
    shortDescription:
      'Accountable, data-driven media buying focused on lowering acquisition costs and scaling profitable campaigns.',
    deliverables: [
      'Conversion tracking and analytics event instrumentation',
      'Structured A/B testing of creatives, audiences, and hooks',
      'Budget reallocation toward top-performing ad sets',
      'Actionable campaign performance summaries',
    ],
    benefits: [
      'Eliminates guesswork in digital advertising spend',
      'Continuous improvement in click-through and conversion efficiency',
    ],
    visualMotif: 'Attribution signal vector',
    imagePath: '/src/assets/images/service_digital_ads_1797830734683.jpg',
    imageAlt: 'Performance marketing analytics arcs and optimization display',
  },
  {
    id: 'whatsapp-marketing',
    index: '10',
    title: 'WhatsApp Marketing',
    category: 'Digital Solutions',
    shortDescription:
      'Direct, conversational customer engagement using structured WhatsApp broadcasts, updates, and rapid enquiry routing.',
    deliverables: [
      'Promotional campaign templates and product showcase messaging',
      'Direct click-to-WhatsApp ad and website integration',
      'Customer follow-up sequences and broadcast coordination',
      'Response flow optimization for faster sales closure',
    ],
    benefits: [
      'High open and response rates directly on customer phones',
      'Zero friction between ad discovery and live sales chat',
    ],
    visualMotif: 'Direct conversation relay node',
    imagePath: '/src/assets/images/service_web_whatsapp_1797830738125.jpg',
    imageAlt: 'Mobile-first WhatsApp marketing communication setup alongside laptop',
  },
];

export const CLIENT_PROJECTS: ClientProject[] = [
  {
    id: 's2-organic',
    name: 'S2 Organic',
    website: 'https://s2organicfoods.com/',
    displayDomain: 's2organicfoods.com',
    logoPath: '/assets/aistudio/image_401eec92.png',
    sector: 'Organic Foods & Retail',
    summary: 'Digital presence and brand storytelling for Shree Srinivasa Foods (S2 Organic).',
  },
  {
    id: 'maran-steels',
    name: 'Maran Steels & UPVC Fabrication',
    website: 'https://maransteelsupvcfabrications.nowfloats.com',
    displayDomain: 'maransteelsupvcfabrications.nowfloats.com',
    logoPath: '/assets/aistudio/image_d1c6832d.png',
    sector: 'Industrial & Fabrication',
    summary: 'Digital visibility and business presence for precision steel and UPVC fabrication.',
  },
  {
    id: 'phoenix-healthcare',
    name: 'Phoenix Healthcare Services',
    website: 'https://www.phoenixhealthcares.com/',
    displayDomain: 'phoenixhealthcares.com',
    logoPath: '/assets/aistudio/image_a33f1bc4.png',
    sector: 'Healthcare Services',
    summary: 'Healthcare brand communication and digital service outreach.',
  },
  {
    id: 'masterkey-cleaning',
    name: 'Masterkey Cleaning Service',
    website: 'https://masterkeyservices.in/',
    displayDomain: 'masterkeyservices.in',
    logoPath: '/assets/clients/masterkey_logo.jpeg',
    sector: 'Home & Facility Services',
    summary: 'Digital marketing and customer lead visibility for mechanized cleaning services.',
  },
  {
    id: 'suji-masala',
    name: 'Suji Masala',
    website: 'https://sujimasala.com/index.php',
    displayDomain: 'sujimasala.com',
    logoPath: '/assets/clients/sujimasala_logo.png',
    sector: 'FMCG & Spices',
    summary: 'Brand communication and digital market reach for Suji Masala.',
  },
];

export const ADDITIONAL_PORTFOLIO_CATEGORIES: PortfolioCategoryItem[] = [
  {
    id: 'social-media-creatives',
    title: 'Social Media Creatives',
    subtitle: 'Campaign carousels, festive brand visuals, and product grids',
    statusNote: 'Company creative archive — curated campaign assets ready for client review on consultation.',
  },
  {
    id: 'branding-identity',
    title: 'Branding & Identity',
    subtitle: 'Logomarks, packaging systems, and corporate stationery',
    statusNote: 'Brand identity portfolio showcased alongside verified client partners above.',
  },
  {
    id: 'promotional-videos',
    title: 'Promotional Videos',
    subtitle: 'Short-form reels, product explainers, and motion edits',
    statusNote: 'In-house production & AI video showcase curated during discovery calls.',
  },
  {
    id: 'advertising-campaigns',
    title: 'Advertising Campaigns',
    subtitle: 'Meta and Google performance creatives built for lead capture',
    statusNote: 'Campaign creative systems paired with ₹8,000/campaign ad management.',
  },
  {
    id: 'website-projects',
    title: 'Website Projects',
    subtitle: 'Responsive corporate sites, product catalogues, and landing pages',
    statusNote: 'Live client websites accessible directly from the Projects showcase.',
  },
  {
    id: 'creative-content',
    title: 'Creative Content',
    subtitle: 'Editorial copywriting, brand narratives, and digital campaigns',
    statusNote: 'Structured storytelling aligned to each client’s sector and audience.',
  },
];

export const INDUSTRIES_DATA: IndustrySector[] = [
  {
    id: 'real-estate',
    name: 'Real Estate',
    tagline: 'Property promotion, project marketing and lead generation.',
    introduction:
      'Real estate buyers evaluate trust, location clarity, and architectural value long before scheduling a site visit. We help developers and property brands turn project launches into qualified site-visit pipelines.',
    requirements: [
      'Property promotion and launch visibility campaigns',
      'Project marketing collateral and visual storytelling',
      'Targeted buyer lead generation and enquiry qualification',
    ],
    relevantServices: [
      'Lead Generation & Strategy',
      'Digital Advertising',
      'Video Production & Editing',
      'Website Development',
    ],
    opportunities: [
      'Capture active homebuyer and investor intent on Google Search and Meta',
      'Showcase project walkthroughs and floor-plan clarity through video reels',
      'Convert inquiries swiftly via direct WhatsApp and click-to-call journeys',
    ],
    imagePath: '/src/assets/images/industry_real_estate_1796637541840.jpg',
  },
  {
    id: 'supermarket',
    name: 'Supermarket',
    tagline: 'Product promotion, local visibility and customer engagement.',
    introduction:
      'Modern supermarkets and retail stores thrive on repeat neighborhood footfall, seasonal offers, and immediate local awareness. We craft high-frequency retail campaigns that move inventory and strengthen store loyalty.',
    requirements: [
      'Product promotion for daily essentials, fresh produce, and seasonal offers',
      'Local visibility around store catchment areas',
      'Continuous customer engagement across social and messaging channels',
    ],
    relevantServices: [
      'Social Media Management',
      'Content Creation & Marketing',
      'WhatsApp Marketing',
      'Digital Advertising',
    ],
    opportunities: [
      'Announce weekend specials and fresh arrivals directly via WhatsApp',
      'Build hyper-local reach within target residential neighborhoods',
      'Elevate store brand identity with clean promotional creatives',
    ],
    imagePath: '/src/assets/images/industry_supermarket_1796637542233.jpg',
  },
  {
    id: 'education',
    name: 'Education',
    tagline: 'Institution branding, admission campaigns and digital visibility.',
    introduction:
      'Parents and students choose educational institutions based on credibility, academic ethos, and clarity of communication. We partner with schools, colleges, and academies to strengthen institutional reputation and admissions.',
    requirements: [
      'Institution branding that conveys academic trust and values',
      'Structured admission campaigns during key enrollment cycles',
      'Sustained digital visibility across search and social discovery',
    ],
    relevantServices: [
      'Branding & Creative Design',
      'Digital Advertising',
      'SEO & Online Visibility',
      'Video Production & Editing',
    ],
    opportunities: [
      'Reach prospective families searching for programs and admissions',
      'Share campus culture and student stories through polished video content',
      'Streamline prospectus downloads and admission counseling enquiries',
    ],
    imagePath: '/src/assets/images/industry_education_1796637541534.jpg',
  },
  {
    id: 'healthcare',
    name: 'Healthcare',
    tagline: 'Healthcare branding, service awareness and digital marketing.',
    introduction:
      'Healthcare decisions demand empathy, clinical clarity, and absolute trust. We help hospitals, specialty clinics, and healthcare providers communicate services responsibly and connect with patients seeking care.',
    requirements: [
      'Healthcare branding rooted in patient confidence and clarity',
      'Service awareness campaigns for specialized treatments and care',
      'Compliant, informative digital marketing and search visibility',
    ],
    relevantServices: [
      'SEO & Online Visibility',
      'Social Media Management',
      'Content Creation & Marketing',
      'Website Development',
    ],
    opportunities: [
      'Improve organic visibility when patients search for specialist care',
      'Educate communities with clear doctor-led informational content',
      'Simplify appointment enquiries through fast mobile web and call flows',
    ],
    imagePath: '/src/assets/images/industry_healthcare_1796637542284.jpg',
  },
];

export const PACKAGES_DATA: PackageTier[] = [
  {
    id: 'basic-starter',
    name: 'Basic Starter Package',
    priceDisplay: '₹16,000',
    billingNote: 'Monthly Agency Retainer · Ad spend billed separately',
    description:
      'Designed for growing businesses establishing consistent brand presence, curated creative output, and active social media visibility.',
    deliverables: [
      'Social Media Management & structured monthly calendar',
      'Creative graphic posts & brand-aligned copywriting',
      'Foundational content creation & profile optimization',
      'Monthly performance summary & consultation check-in',
    ],
  },
  {
    id: 'premium-grow',
    name: 'Premium Grow Your Business Package',
    priceDisplay: 'Custom Quote',
    billingNote: 'Tailored to campaign scope · Enquire for official proposal',
    description:
      'Comprehensive multi-channel growth partnership combining creative production, video storytelling, SEO, and performance lead generation.',
    deliverables: [
      'Full-funnel Digital Marketing & Brand Strategy',
      'Expanded Creative Design, Video Production & Reels',
      'Website SEO & Lead Generation funnel optimization',
      'Dedicated multi-platform campaign coordination & reporting',
    ],
    highlighted: true,
  },
];

export const AD_MANAGEMENT_CHARGES: AdManagementCharge[] = [
  {
    platform: 'Meta Ads Management',
    fee: '₹8,000 per campaign',
    scope: 'Campaign setup, audience targeting, creative structuring, and active pacing on Facebook & Instagram.',
  },
  {
    platform: 'Google Ads Management',
    fee: '₹8,000 per campaign',
    scope: 'Keyword & search campaign setup, ad copy structuring, bidding alignment, and conversion tracking.',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'What services does Beacher Media Works provide?',
    answer:
      'We provide integrated digital marketing and creative solutions spanning Social Media Management, Digital & Paid Advertising, Lead Generation, Performance Marketing, SEO & Online Visibility, Content Creation & Writing, Branding & Creative Design, Video Production & AI Video Creation, Website Development, Website SEO, and WhatsApp Marketing.',
  },
  {
    question: 'Do you work with startups and established businesses?',
    answer:
      'Yes. With over 16 years of experience and 153+ clients served across diverse industries, we work closely with both emerging startups building their first digital footprint and established enterprises scaling multi-channel campaigns.',
  },
  {
    question: 'Do you provide customised packages?',
    answer:
      'Yes. Alongside our Basic Starter Package (₹16,000), our Premium Grow Your Business Package and custom retainers are tailored to your industry, marketing goals, content volume, and campaign requirements.',
  },
  {
    question: 'Do you manage advertising campaigns?',
    answer:
      'Yes. We manage both Meta Ads and Google Ads campaigns with dedicated campaign management charges of ₹8,000 per campaign, separate from your direct advertising media budget.',
  },
  {
    question: 'How does your marketing process work?',
    answer:
      'We begin by understanding your brand, audience, and business objectives, then build your visual and messaging foundation, launch structured organic and paid campaigns, and continuously refine performance based on real engagement and enquiry data.',
  },
  {
    question: 'Do you offer website development?',
    answer:
      'Yes. We design and develop responsive, performance-oriented corporate websites and landing pages built with Website SEO best practices, analytics instrumentation, and direct WhatsApp and call conversion paths.',
  },
  {
    question: 'How can I start a project?',
    answer:
      'You can submit an enquiry through our Contact section, message us directly on WhatsApp, or call 98400 13535 to discuss your goals and receive a tailored plan.',
  },
  {
    question: 'How does advertising budget management work?',
    answer:
      'Advertising management fees (₹8,000 per Meta Ads or Google Ads campaign) cover agency strategy, setup, targeting, and optimization. Your advertising media budget is paid directly to Meta or Google so you retain full visibility and control over ad spend.',
  },
  {
    question: 'Do you provide digital marketing and SEO services in Chennai?',
    answer:
      'Yes. Beacher Media Works supports businesses across Chennai and beyond with integrated digital marketing, SEO & Online Visibility, social media management, Google Ads and Meta Ads management, branding, lead generation, and website development.',
  },
  {
    question: 'How does Beacher Media Works structure project communication and reporting?',
    answer:
      'Every engagement begins with goal discovery and clear scope definition. Clients receive structured monthly content calendars, transparent separation between agency fees and ad spend, and regular engagement, visibility, and enquiry reporting.',
  },
];
