-- Beacher Media Works — Supabase PostgreSQL Schema & Row Level Security (RLS)
-- Execute this script in your Supabase Project SQL Editor.

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Voluntary Visitor Registrations (Optional Registration Popup)
CREATE TABLE IF NOT EXISTS public.visitor_registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(trim(name)) BETWEEN 2 AND 120),
  mobile_number TEXT NOT NULL CHECK (char_length(trim(mobile_number)) BETWEEN 8 AND 20),
  email TEXT CHECK (email IS NULL OR email = '' OR email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  consent_status BOOLEAN NOT NULL DEFAULT FALSE CHECK (consent_status = TRUE),
  registration_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  source_path TEXT DEFAULT '/'
);

-- 2. Contact Form Enquiries
CREATE TABLE IF NOT EXISTS public.contact_enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL CHECK (char_length(trim(full_name)) BETWEEN 2 AND 120),
  company_name TEXT,
  mobile_number TEXT NOT NULL CHECK (char_length(trim(mobile_number)) BETWEEN 8 AND 20),
  email TEXT NOT NULL CHECK (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  service_interested_in TEXT NOT NULL,
  message TEXT NOT NULL CHECK (char_length(trim(message)) BETWEEN 5 AND 3000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Privacy-Safe Site Analytics Events
CREATE TABLE IF NOT EXISTS public.site_analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_type TEXT NOT NULL,
  page_path TEXT NOT NULL,
  traffic_source TEXT NOT NULL DEFAULT 'Direct',
  device_type TEXT NOT NULL DEFAULT 'Desktop',
  cta_label TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable Row Level Security on all tables
ALTER TABLE public.visitor_registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_analytics_events ENABLE ROW LEVEL SECURITY;

-- Public can ONLY insert voluntary registrations when consent_status = true
CREATE POLICY "Allow voluntary registration insert with consent"
  ON public.visitor_registrations
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (consent_status = TRUE);

-- Public can ONLY insert contact enquiries
CREATE POLICY "Allow contact enquiry insert"
  ON public.contact_enquiries
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (TRUE);

-- Public can ONLY insert non-PII page analytics
CREATE POLICY "Allow analytics event insert"
  ON public.site_analytics_events
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (TRUE);

-- Restrict SELECT / UPDATE / DELETE exclusively to service_role (or verified admin claim)
-- No public read access to personal visitor information.
CREATE POLICY "Restrict registration reads to admin"
  ON public.visitor_registrations
  FOR SELECT
  TO authenticated
  USING ((auth.jwt() ->> 'role') = 'admin');

CREATE POLICY "Restrict enquiry reads to admin"
  ON public.contact_enquiries
  FOR SELECT
  TO authenticated
  USING ((auth.jwt() ->> 'role') = 'admin');

CREATE POLICY "Restrict analytics reads to admin"
  ON public.site_analytics_events
  FOR SELECT
  TO authenticated
  USING ((auth.jwt() ->> 'role') = 'admin');
