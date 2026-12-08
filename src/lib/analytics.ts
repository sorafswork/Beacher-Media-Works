import { siteConfig } from '../config/siteConfig';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: (...args: unknown[]) => void;
  }
}

let initialized = false;

export function detectDeviceType(): 'Desktop' | 'Tablet' | 'Mobile' {
  if (typeof window === 'undefined') return 'Desktop';
  const w = window.innerWidth;
  if (w < 768) return 'Mobile';
  if (w < 1024) return 'Tablet';
  return 'Desktop';
}

export function detectTrafficSource(): string {
  if (typeof window === 'undefined') return 'Direct';
  const params = new URLSearchParams(window.location.search);
  const utm = params.get('utm_source');
  if (utm && utm.trim()) return utm.trim().slice(0, 60);
  if (document.referrer) {
    try {
      const host = new URL(document.referrer).hostname.replace(/^www\./, '');
      if (host && host !== window.location.hostname) {
        return host;
      }
    } catch {
      // Ignore invalid referrer URLs
    }
  }
  return 'Direct';
}

export function initAnalytics(): void {
  if (initialized || typeof window === 'undefined') return;
  initialized = true;

  const gaId = siteConfig.analytics.ga4MeasurementId.trim();
  const clarityId = siteConfig.analytics.clarityProjectId.trim();

  // Initialize Google Analytics 4 only when a real Measurement ID is supplied
  if (gaId && /^G-[A-Z0-9]+$/i.test(gaId)) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    document.head.appendChild(script);

    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
    window.gtag('js', new Date());
    window.gtag('config', gaId, {
      anonymize_ip: true,
      send_page_view: false,
    });
  }

  // Initialize Microsoft Clarity only when a real Project ID is supplied
  if (clarityId && /^[a-z0-9]+$/i.test(clarityId)) {
    (function (c: Window, l: Document, a: string, r: string, i: string) {
      const w = c as unknown as Record<string, unknown>;
      w[a] =
        w[a] ||
        function (...args: unknown[]) {
          const fn = w[a] as { q?: unknown[] };
          fn.q = fn.q || [];
          fn.q.push(args);
        };
      const t = l.createElement(r) as HTMLScriptElement;
      t.async = true;
      t.src = `https://www.clarity.ms/tag/${encodeURIComponent(i)}`;
      const y = l.getElementsByTagName(r)[0];
      y?.parentNode?.insertBefore(t, y);
    })(window, document, 'clarity', 'script', clarityId);
  }
}

export function trackPageView(pagePath: string, title?: string): void {
  if (typeof window === 'undefined') return;
  if (window.gtag && siteConfig.analytics.ga4MeasurementId) {
    window.gtag('event', 'page_view', {
      page_path: pagePath,
      page_title: title || document.title,
    });
  }

  // Record privacy-safe page exploration to backend analytics
  fetch('/api/analytics/event', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      eventType: 'page_view',
      pagePath,
      trafficSource: detectTrafficSource(),
      deviceType: detectDeviceType(),
    }),
  }).catch(() => {
    // Non-blocking analytics call
  });
}

export function trackCtaInteraction(ctaLabel: string, pagePath: string): void {
  if (typeof window === 'undefined') return;
  if (window.gtag && siteConfig.analytics.ga4MeasurementId) {
    window.gtag('event', 'cta_click', {
      event_category: 'engagement',
      event_label: ctaLabel,
      page_path: pagePath,
    });
  }

  fetch('/api/analytics/event', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      eventType: 'cta_click',
      pagePath,
      ctaLabel,
      trafficSource: detectTrafficSource(),
      deviceType: detectDeviceType(),
    }),
  }).catch(() => {
    // Non-blocking analytics call
  });
}
