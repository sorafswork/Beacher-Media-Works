import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { createServer as createViteServer } from 'vite';

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

const DATA_DIR = path.resolve(process.cwd(), '.data');
const STORE_PATH = path.resolve(DATA_DIR, 'agency_store.json');
const ADMIN_AUTH_PATH = path.resolve(DATA_DIR, 'admin_auth.json');

// Session signing secret: use configured env or cryptographically random fallback in memory
const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

interface RegistrationRecord {
  id: string;
  name: string;
  mobile_number: string;
  email: string | null;
  consent_status: boolean;
  registration_date: string;
  source_path: string;
}

interface ContactEnquiryRecord {
  id: string;
  full_name: string;
  company_name: string;
  mobile_number: string;
  email: string;
  service_interested_in: string;
  message: string;
  created_at: string;
}

interface AnalyticsEventRecord {
  id: string;
  event_type: string;
  page_path: string;
  traffic_source: string;
  device_type: string;
  cta_label: string | null;
  created_at: string;
}

interface LocalStore {
  registrations: RegistrationRecord[];
  enquiries: ContactEnquiryRecord[];
  analytics: AnalyticsEventRecord[];
}

interface AdminCredentialFile {
  salt: string;
  hash: string;
  claimedAt: string;
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readLocalStore(): LocalStore {
  ensureDataDir();
  if (!fs.existsSync(STORE_PATH)) {
    const empty: LocalStore = { registrations: [], enquiries: [], analytics: [] };
    fs.writeFileSync(STORE_PATH, JSON.stringify(empty, null, 2), 'utf8');
    return empty;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<LocalStore>;
    return {
      registrations: Array.isArray(parsed.registrations) ? parsed.registrations : [],
      enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : [],
      analytics: Array.isArray(parsed.analytics) ? parsed.analytics : [],
    };
  } catch {
    return { registrations: [], enquiries: [], analytics: [] };
  }
}

function writeLocalStore(store: LocalStore): void {
  ensureDataDir();
  fs.writeFileSync(STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
}

function getSupabaseServerClient(): SupabaseClient | null {
  const url = process.env.SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !serviceKey || !url.startsWith('https://')) {
    return null;
  }
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function getStoredAdminAuth(): AdminCredentialFile | null {
  if (!fs.existsSync(ADMIN_AUTH_PATH)) return null;
  try {
    return JSON.parse(fs.readFileSync(ADMIN_AUTH_PATH, 'utf8')) as AdminCredentialFile;
  } catch {
    return null;
  }
}

function hashPassword(password: string, salt: string): Buffer {
  return crypto.scryptSync(password, salt, 64);
}

function verifyAdminSecret(input: string): boolean {
  const envPasscode = process.env.ADMIN_PASSCODE?.trim();
  if (envPasscode) {
    const a = Buffer.from(input);
    const b = Buffer.from(envPasscode);
    if (a.length !== b.length) return false;
    return crypto.timingSafeEqual(a, b);
  }
  const stored = getStoredAdminAuth();
  if (!stored) return false;
  const candidate = hashPassword(input, stored.salt);
  const expected = Buffer.from(stored.hash, 'hex');
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
}

function signAdminToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      exp: Date.now() + 8 * 60 * 60 * 1000, // 8 hours
      nonce: crypto.randomBytes(8).toString('hex'),
    })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

function verifyAdminToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }
  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return decoded.role === 'admin' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token || !verifyAdminToken(token)) {
    res.status(401).json({ error: 'Unauthorized. Valid admin authentication required.' });
    return;
  }
  next();
}

function escapeCsvCell(value: unknown): string {
  let str = String(value ?? '');
  // Neutralize spreadsheet formula injection
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function resolvePublicOrigin(req: Request): string {
  const configured = process.env.APP_URL?.trim().replace(/\/+$/, '');
  if (
    configured &&
    configured !== 'MY_APP_URL' &&
    /^https?:\/\//i.test(configured)
  ) {
    return configured;
  }
  const forwardedProto = String(req.headers['x-forwarded-proto'] || '')
    .split(',')[0]
    .trim();
  const proto = forwardedProto || (req.secure ? 'https' : 'http');
  const host = String(req.headers['x-forwarded-host'] || req.headers.host || `localhost:${PORT}`)
    .split(',')[0]
    .trim();
  return `${proto}://${host}`;
}

function injectSeoIntoHtml(html: string, req: Request, isAdminPath: boolean): string {
  const origin = resolvePublicOrigin(req);
  const canonicalUrl = `${origin}${isAdminPath ? '/admin' : '/'}`;
  const ogImageUrl = `${origin}/og-image.jpg`;
  const logoUrl = `${origin}/assets/clients/beacher_logo_transparent.png`;

  let output = html
    .replace(
      /<!--\s*CANONICAL_LINK\s*-->/i,
      `<link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />`
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:url" content="${escapeHtmlAttr(canonicalUrl)}" />`
    )
    .replace(
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:image" content="${escapeHtmlAttr(ogImageUrl)}" />`
    )
    .replace(
      /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:image" content="${escapeHtmlAttr(ogImageUrl)}" />`
    )
    .replace(/"\/assets\/clients\/beacher_logo_transparent\.png"/g, `"${escapeHtmlAttr(logoUrl)}"`)
    .replace(/"\/og-image\.jpg"/g, `"${escapeHtmlAttr(ogImageUrl)}"`)
    .replace(/"@id": "#organization"/g, `"@id": "${escapeHtmlAttr(origin)}/#organization", "url": "${escapeHtmlAttr(origin)}/"`)
    .replace(/"@id": "#website"/g, `"@id": "${escapeHtmlAttr(origin)}/#website", "url": "${escapeHtmlAttr(origin)}/"`)
    .replace(/"@id": "#faq"/g, `"@id": "${escapeHtmlAttr(origin)}/#faq"`);

  if (isAdminPath) {
    output = output
      .replace(
        /<title>[^<]*<\/title>/i,
        '<title>Admin Portal | Beacher Media Works</title>'
      )
      .replace(
        /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
        '<meta name="robots" content="noindex, nofollow, noarchive" />'
      );
  }

  return output;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  // Technical SEO & Security Response Headers
  app.use((req: Request, res: Response, next: NextFunction) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    if (req.path.startsWith('/api/') || req.path === '/admin' || req.path.startsWith('/admin/')) {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
    }
    next();
  });

  // Safe 301 Redirects for duplicate homepage paths
  app.get(['/home', '/index.html'], (_req: Request, res: Response) => {
    res.redirect(301, '/');
  });

  // Dynamic robots.txt with full sitemap URL
  app.get('/robots.txt', (req: Request, res: Response) => {
    const origin = resolvePublicOrigin(req);
    const body = [
      'User-agent: *',
      'Allow: /',
      'Disallow: /admin',
      'Disallow: /api/',
      '',
      `Sitemap: ${origin}/sitemap.xml`,
      '',
    ].join('\n');
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(body);
  });

  // Dynamic sitemap.xml with valid public canonical URL & verified image entries
  app.get('/sitemap.xml', (req: Request, res: Response) => {
    const origin = resolvePublicOrigin(req);
    const today = new Date().toISOString().split('T')[0];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${escapeHtmlAttr(origin)}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
    <image:image>
      <image:loc>${escapeHtmlAttr(origin)}/og-image.jpg</image:loc>
      <image:title>Beacher Media Works Creative Studio</image:title>
      <image:caption>Digital marketing, SEO, branding, and video production agency in Chennai</image:caption>
    </image:image>
    <image:image>
      <image:loc>${escapeHtmlAttr(origin)}/assets/clients/beacher_logo_transparent.png</image:loc>
      <image:title>Beacher Media Works Logo</image:title>
    </image:image>
  </url>
</urlset>
`;
    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.send(xml);
  });

  // Health endpoint
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      supabaseConfigured: Boolean(getSupabaseServerClient()),
    });
  });

  // 1. Optional Visitor Registration
  app.post('/api/register', async (req: Request, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const mobileNumber = typeof body.mobileNumber === 'string' ? body.mobileNumber.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const consentStatus = body.consentStatus === true;
    const sourcePath = typeof body.sourcePath === 'string' ? body.sourcePath.slice(0, 120) : '/';

    if (name.length < 2 || name.length > 120) {
      res.status(400).json({ error: 'Please provide a valid name (2–120 characters).' });
      return;
    }
    if (!/^[+\d\s()-]{8,20}$/.test(mobileNumber)) {
      res.status(400).json({ error: 'Please provide a valid mobile number.' });
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please provide a valid email address or leave it blank.' });
      return;
    }
    if (!consentStatus) {
      res.status(400).json({ error: 'Consent is required before submitting your details.' });
      return;
    }

    const record: RegistrationRecord = {
      id: crypto.randomUUID(),
      name,
      mobile_number: mobileNumber,
      email: email || null,
      consent_status: true,
      registration_date: new Date().toISOString(),
      source_path: sourcePath,
    };

    const supabase = getSupabaseServerClient();
    if (supabase) {
      const { error } = await supabase.from('visitor_registrations').insert({
        name: record.name,
        mobile_number: record.mobile_number,
        email: record.email,
        consent_status: record.consent_status,
        source_path: record.source_path,
      });
      if (error) {
        res.status(500).json({ error: 'Database storage error. Please try again.' });
        return;
      }
      res.status(201).json({ ok: true, storage: 'supabase' });
      return;
    }

    const store = readLocalStore();
    store.registrations.unshift(record);
    writeLocalStore(store);
    res.status(201).json({ ok: true, storage: 'local-preview' });
  });

  // 2. Contact Form Enquiry
  app.post('/api/contact', async (req: Request, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const fullName = typeof body.fullName === 'string' ? body.fullName.trim() : '';
    const companyName = typeof body.companyName === 'string' ? body.companyName.trim() : '';
    const mobileNumber = typeof body.mobileNumber === 'string' ? body.mobileNumber.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim() : '';
    const serviceInterestedIn =
      typeof body.serviceInterestedIn === 'string' ? body.serviceInterestedIn.trim() : '';
    const message = typeof body.message === 'string' ? body.message.trim() : '';

    if (fullName.length < 2 || fullName.length > 120) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    if (!/^[+\d\s()-]{8,20}$/.test(mobileNumber)) {
      res.status(400).json({ error: 'Please enter a valid mobile number.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (!serviceInterestedIn) {
      res.status(400).json({ error: 'Please select a service of interest.' });
      return;
    }
    if (message.length < 5 || message.length > 3000) {
      res.status(400).json({ error: 'Message must be between 5 and 3000 characters.' });
      return;
    }

    const enquiry: ContactEnquiryRecord = {
      id: crypto.randomUUID(),
      full_name: fullName,
      company_name: companyName.slice(0, 120),
      mobile_number: mobileNumber,
      email,
      service_interested_in: serviceInterestedIn.slice(0, 140),
      message,
      created_at: new Date().toISOString(),
    };

    const supabase = getSupabaseServerClient();
    if (supabase) {
      const { error } = await supabase.from('contact_enquiries').insert({
        full_name: enquiry.full_name,
        company_name: enquiry.company_name,
        mobile_number: enquiry.mobile_number,
        email: enquiry.email,
        service_interested_in: enquiry.service_interested_in,
        message: enquiry.message,
      });
      if (error) {
        res.status(500).json({ error: 'Unable to save contact enquiry.' });
        return;
      }
      res.status(201).json({ ok: true, storage: 'supabase' });
      return;
    }

    const store = readLocalStore();
    store.enquiries.unshift(enquiry);
    writeLocalStore(store);
    res.status(201).json({ ok: true, storage: 'local-preview' });
  });

  // 3. Privacy-Safe Analytics Events
  app.post('/api/analytics/event', async (req: Request, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const eventType = typeof body.eventType === 'string' ? body.eventType.slice(0, 40) : 'page_view';
    const pagePath = typeof body.pagePath === 'string' ? body.pagePath.slice(0, 120) : '/';
    const trafficSource =
      typeof body.trafficSource === 'string' ? body.trafficSource.slice(0, 80) : 'Direct';
    const deviceType =
      typeof body.deviceType === 'string' ? body.deviceType.slice(0, 20) : 'Desktop';
    const ctaLabel = typeof body.ctaLabel === 'string' ? body.ctaLabel.slice(0, 100) : null;

    const evt: AnalyticsEventRecord = {
      id: crypto.randomUUID(),
      event_type: eventType,
      page_path: pagePath,
      traffic_source: trafficSource,
      device_type: deviceType,
      cta_label: ctaLabel,
      created_at: new Date().toISOString(),
    };

    const supabase = getSupabaseServerClient();
    if (supabase) {
      await supabase.from('site_analytics_events').insert({
        event_type: evt.event_type,
        page_path: evt.page_path,
        traffic_source: evt.traffic_source,
        device_type: evt.device_type,
        cta_label: evt.cta_label,
      });
      res.status(201).json({ ok: true });
      return;
    }

    const store = readLocalStore();
    store.analytics.unshift(evt);
    if (store.analytics.length > 1000) {
      store.analytics = store.analytics.slice(0, 1000);
    }
    writeLocalStore(store);
    res.status(201).json({ ok: true });
  });

  // 4. Private Admin Auth Status & Setup
  app.get('/api/admin/status', (req: Request, res: Response) => {
    const hasEnvPasscode = Boolean(process.env.ADMIN_PASSCODE?.trim());
    const claimed = Boolean(getStoredAdminAuth());
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const authenticated = Boolean(token && verifyAdminToken(token));

    res.json({
      needsSetup: !hasEnvPasscode && !claimed,
      authenticated,
      supabaseConfigured: Boolean(getSupabaseServerClient()),
    });
  });

  app.post('/api/admin/setup', (req: Request, res: Response) => {
    if (process.env.ADMIN_PASSCODE?.trim() || getStoredAdminAuth()) {
      res.status(403).json({ error: 'Admin password is already configured.' });
      return;
    }
    const body = (req.body || {}) as Record<string, unknown>;
    const password = typeof body.password === 'string' ? body.password : '';
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Password must be at least 8 characters.' });
      return;
    }
    ensureDataDir();
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPassword(password, salt).toString('hex');
    const authData: AdminCredentialFile = {
      salt,
      hash,
      claimedAt: new Date().toISOString(),
    };
    fs.writeFileSync(ADMIN_AUTH_PATH, JSON.stringify(authData, null, 2), 'utf8');
    const token = signAdminToken();
    res.status(201).json({ ok: true, token });
  });

  app.post('/api/admin/login', (req: Request, res: Response) => {
    const body = (req.body || {}) as Record<string, unknown>;
    const password = typeof body.password === 'string' ? body.password : '';
    if (!password || !verifyAdminSecret(password)) {
      res.status(401).json({ error: 'Invalid admin credentials.' });
      return;
    }
    const token = signAdminToken();
    res.json({ ok: true, token });
  });

  app.post('/api/admin/logout', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // 5. Protected Admin Dashboard Data
  app.get('/api/admin/dashboard', requireAdminAuth, async (_req: Request, res: Response) => {
    const supabase = getSupabaseServerClient();
    let registrations: RegistrationRecord[] = [];
    let enquiries: ContactEnquiryRecord[] = [];
    let analytics: AnalyticsEventRecord[] = [];
    let storageBackend: 'supabase' | 'local-preview' = 'local-preview';

    if (supabase) {
      storageBackend = 'supabase';
      const [regRes, enqRes, anaRes] = await Promise.all([
        supabase
          .from('visitor_registrations')
          .select('*')
          .order('registration_date', { ascending: false })
          .limit(200),
        supabase
          .from('contact_enquiries')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(100),
        supabase
          .from('site_analytics_events')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(500),
      ]);
      registrations = (regRes.data as RegistrationRecord[]) || [];
      enquiries = (enqRes.data as ContactEnquiryRecord[]) || [];
      analytics = (anaRes.data as AnalyticsEventRecord[]) || [];
    } else {
      const store = readLocalStore();
      registrations = store.registrations;
      enquiries = store.enquiries;
      analytics = store.analytics;
    }

    const pageViewEvents = analytics.filter((e) => e.event_type === 'page_view');
    const pageCounts = new Map<string, number>();
    const sourceCounts = new Map<string, number>();
    const deviceCounts = new Map<string, number>();

    for (const evt of pageViewEvents) {
      pageCounts.set(evt.page_path, (pageCounts.get(evt.page_path) || 0) + 1);
      sourceCounts.set(evt.traffic_source, (sourceCounts.get(evt.traffic_source) || 0) + 1);
      deviceCounts.set(evt.device_type, (deviceCounts.get(evt.device_type) || 0) + 1);
    }

    const mostVisitedPages = Array.from(pageCounts.entries())
      .map(([page, views]) => ({ page, views }))
      .sort((a, b) => b.views - a.views)
      .slice(0, 8);

    const trafficSources = Array.from(sourceCounts.entries())
      .map(([source, visits]) => ({ source, visits }))
      .sort((a, b) => b.visits - a.visits)
      .slice(0, 8);

    const deviceBreakdown = Array.from(deviceCounts.entries()).map(([device, count]) => ({
      device,
      count,
    }));

    res.json({
      storageBackend,
      ga4Configured: Boolean(process.env.VITE_GA4_MEASUREMENT_ID?.trim()),
      clarityConfigured: Boolean(process.env.VITE_CLARITY_PROJECT_ID?.trim()),
      totals: {
        totalVisitors: pageViewEvents.length,
        registeredVisitors: registrations.length,
        contactEnquiries: enquiries.length,
      },
      mostVisitedPages,
      trafficSources,
      deviceBreakdown,
      registrations,
      enquiries,
    });
  });

  // 6. Protected CSV Export
  app.get('/api/admin/export-csv', requireAdminAuth, async (_req: Request, res: Response) => {
    const supabase = getSupabaseServerClient();
    let registrations: RegistrationRecord[] = [];
    if (supabase) {
      const { data } = await supabase
        .from('visitor_registrations')
        .select('*')
        .order('registration_date', { ascending: false });
      registrations = (data as RegistrationRecord[]) || [];
    } else {
      registrations = readLocalStore().registrations;
    }

    const header = [
      'ID',
      'Name',
      'Mobile Number',
      'Email',
      'Consent Status',
      'Registration Date',
      'Source Path',
    ];
    const rows = registrations.map((r) =>
      [
        escapeCsvCell(r.id),
        escapeCsvCell(r.name),
        escapeCsvCell(r.mobile_number),
        escapeCsvCell(r.email || ''),
        escapeCsvCell(r.consent_status ? 'Consented' : 'No'),
        escapeCsvCell(r.registration_date),
        escapeCsvCell(r.source_path),
      ].join(',')
    );

    const csv = [header.join(','), ...rows].join('\r\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader(
      'Content-Disposition',
      'attachment; filename="beacher-media-works-registrations.csv"'
    );
    res.send(csv);
  });

  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    const indexHtmlPath = path.resolve(distDir, 'index.html');
    const cachedIndexHtml = fs.existsSync(indexHtmlPath)
      ? fs.readFileSync(indexHtmlPath, 'utf8')
      : '';

    app.use(
      '/assets',
      express.static(path.resolve(distDir, 'assets'), {
        maxAge: '30d',
        immutable: false,
      })
    );
    app.use(
      express.static(distDir, {
        index: false,
        maxAge: '7d',
      })
    );
    app.get('*', (req: Request, res: Response) => {
      const isAdminPath = req.path === '/admin' || req.path.startsWith('/admin/');
      if (isAdminPath) {
        res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
      }
      res.setHeader('Cache-Control', 'no-cache');
      const rawHtml =
        cachedIndexHtml ||
        (fs.existsSync(indexHtmlPath) ? fs.readFileSync(indexHtmlPath, 'utf8') : '');
      res.type('html').send(injectSeoIntoHtml(rawHtml, req, isAdminPath));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Beacher Media Works server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server startup failed:', err);
  process.exit(1);
});
