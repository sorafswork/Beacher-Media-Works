import { useState, useEffect, type FormEvent } from 'react';
import { motion } from 'motion/react';
import { Phone, MessageCircle, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { siteConfig } from '../../config/siteConfig';
import { DEDICATED_SERVICES } from '../../data/agencyData';
import { trackCtaInteraction } from '../../lib/analytics';
import { MagneticButton } from '../ui/MotionPrimitives';
import { SocialLinks } from '../ui/SocialLinks';

interface ContactSectionProps {
  preselectedService?: string;
}

export function ContactSection({ preselectedService }: ContactSectionProps) {
  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [email, setEmail] = useState('');
  const [serviceInterestedIn, setServiceInterestedIn] = useState(
    preselectedService || DEDICATED_SERVICES[0].title
  );
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (preselectedService) {
      setServiceInterestedIn(preselectedService);
    }
  }, [preselectedService]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);

    if (fullName.trim().length < 2) {
      setStatusMessage({ type: 'error', text: 'Please enter your full name.' });
      return;
    }
    if (!/^[+\d\s()-]{8,20}$/.test(mobileNumber.trim())) {
      setStatusMessage({ type: 'error', text: 'Please enter a valid mobile number.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setStatusMessage({ type: 'error', text: 'Please enter a valid email address.' });
      return;
    }
    if (message.trim().length < 5) {
      setStatusMessage({ type: 'error', text: 'Please share a brief message about your project.' });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fullName: fullName.trim(),
          companyName: companyName.trim(),
          mobileNumber: mobileNumber.trim(),
          email: email.trim(),
          serviceInterestedIn,
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Unable to submit enquiry right now.');
      }

      trackCtaInteraction('Contact Form Submitted', '/contact');
      setStatusMessage({
        type: 'success',
        text: 'Thank you. Your enquiry has been received by Beacher Media Works. Our team will contact you shortly.',
      });
      setFullName('');
      setCompanyName('');
      setMobileNumber('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Submission failed. Please try WhatsApp or Call.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      data-scene="contact"
      className="relative py-10 sm:py-14 lg:py-20 border-t border-[#292929] bg-[#141414]/42 bg-studio-radial"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 space-y-10 sm:space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-10 items-start">
          {/* Left Column: Direct Call, WhatsApp & Brand Closing */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 space-y-5 sm:space-y-6"
          >
            <div className="grid grid-cols-12 lg:grid-cols-1 gap-3 sm:gap-4 items-center">
              <div className="col-span-7 lg:col-span-1 space-y-2 sm:space-y-3">
                <p className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.16em] sm:tracking-[0.2em] text-[#ED292E]">
                  Scene 07 · Connection
                </p>
                <h2 className="font-display text-lg sm:text-3xl lg:text-4xl font-bold tracking-tight text-white leading-[1.15]">
                  Let&apos;s build your next brand chapter.
                </h2>
                <p className="text-[11px] sm:text-sm lg:text-base text-[#A0A0A0] leading-relaxed">
                  Reach out directly via WhatsApp, phone call, or the project enquiry form to
                  discuss your marketing goals and package requirements.
                </p>
              </div>

              <div className="col-span-5 lg:col-span-1">
                <div
                  data-motion-stage="contact"
                  aria-hidden="true"
                  className="w-full h-[120px] sm:h-[175px] lg:h-[200px]"
                />
              </div>
            </div>

            {/* Direct Contact Actions: Side-by-side on mobile */}
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-2.5 sm:gap-3">
              <a
                href={siteConfig.contact.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackCtaInteraction('Contact WhatsApp Click', '/contact')}
                className="group w-full min-h-[62px] p-3 sm:p-4 rounded-xl bg-[#1B1B1B] hover:bg-[#222226] border border-[#292929] hover:border-[#ED292E] transition-colors flex items-center justify-between gap-2.5"
              >
                <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-[#ED292E] text-white flex items-center justify-center shrink-0">
                    <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-semibold text-white group-hover:text-[#ED292E] transition-colors truncate">
                      WhatsApp Chat
                    </div>
                    <div className="text-[10px] sm:text-xs text-[#A0A0A0] truncate">
                      {siteConfig.contact.phoneDisplay}
                    </div>
                  </div>
                </div>
                <span className="hidden sm:inline text-xs font-semibold text-[#ED292E] shrink-0">
                  Open Chat →
                </span>
              </a>

              <a
                href={siteConfig.contact.callUrl}
                onClick={() => trackCtaInteraction('Contact Direct Call Click', '/contact')}
                className="group w-full min-h-[62px] p-3 sm:p-4 rounded-xl bg-[#1B1B1B] hover:bg-[#222226] border border-[#292929] hover:border-[#ED292E] transition-colors flex items-center justify-between gap-2.5"
              >
                <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
                  <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-[#141414] border border-[#292929] group-hover:border-[#ED292E]/60 text-white flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4 sm:w-5 sm:h-5 text-[#ED292E]" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-semibold text-white group-hover:text-[#ED292E] transition-colors truncate">
                      Direct Call
                    </div>
                    <div className="text-[10px] sm:text-xs font-mono-tabular text-[#A0A0A0] truncate">
                      {siteConfig.contact.phoneDisplay}
                    </div>
                  </div>
                </div>
                <span className="hidden sm:inline text-xs font-semibold text-white group-hover:text-[#ED292E] shrink-0">
                  Call Now →
                </span>
              </a>
            </div>

            <div className="pt-1 space-y-2">
              <div className="text-[10px] sm:text-xs font-semibold uppercase tracking-[0.16em] text-[#A0A0A0]">
                Follow Beacher Media Works
              </div>
              <SocialLinks source="/contact" showLabels />
            </div>
          </motion.div>

          {/* Right Column: Contact Form */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.08 }}
            transition={{ duration: 0.35, delay: 0.05, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <form
              onSubmit={handleSubmit}
              className="rounded-xl sm:rounded-2xl bg-[#090909]/95 border border-[#292929] p-4 sm:p-6 space-y-3.5 sm:space-y-4 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.9)]"
            >
              <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
                <div>
                  <label htmlFor="contact-fullname" className="block text-[11px] sm:text-xs font-medium text-[#A0A0A0] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    id="contact-fullname"
                    type="text"
                    required
                    data-clarity-mask="true"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
                    className="clarity-mask w-full min-h-[40px] sm:min-h-[44px] px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg bg-[#141414] border border-[#292929] text-xs sm:text-sm text-white placeholder-[#666] transition-colors focus:outline-none focus:border-[#ED292E] focus:ring-1 focus:ring-[#ED292E]/40"
                  />
                </div>

                <div>
                  <label htmlFor="contact-company" className="block text-[11px] sm:text-xs font-medium text-[#A0A0A0] mb-1.5">
                    Company Name
                  </label>
                  <input
                    id="contact-company"
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Your brand"
                    className="w-full min-h-[40px] sm:min-h-[44px] px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg bg-[#141414] border border-[#292929] text-xs sm:text-sm text-white placeholder-[#666] transition-colors focus:outline-none focus:border-[#ED292E] focus:ring-1 focus:ring-[#ED292E]/40"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
                <div>
                  <label htmlFor="contact-mobile" className="block text-[11px] sm:text-xs font-medium text-[#A0A0A0] mb-1.5">
                    Mobile Number *
                  </label>
                  <input
                    id="contact-mobile"
                    type="tel"
                    required
                    data-clarity-mask="true"
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    placeholder="98400 13535"
                    className="clarity-mask w-full min-h-[40px] sm:min-h-[44px] px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg bg-[#141414] border border-[#292929] text-xs sm:text-sm text-white placeholder-[#666] transition-colors focus:outline-none focus:border-[#ED292E] focus:ring-1 focus:ring-[#ED292E]/40"
                  />
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-[11px] sm:text-xs font-medium text-[#A0A0A0] mb-1.5">
                    Email *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    data-clarity-mask="true"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="clarity-mask w-full min-h-[40px] sm:min-h-[44px] px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg bg-[#141414] border border-[#292929] text-xs sm:text-sm text-white placeholder-[#666] transition-colors focus:outline-none focus:border-[#ED292E] focus:ring-1 focus:ring-[#ED292E]/40"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-service" className="block text-[11px] sm:text-xs font-medium text-[#A0A0A0] mb-1.5">
                  Service Interested In *
                </label>
                <select
                  id="contact-service"
                  value={serviceInterestedIn}
                  onChange={(e) => setServiceInterestedIn(e.target.value)}
                  className="w-full min-h-[40px] sm:min-h-[44px] px-3 sm:px-4 py-2 sm:py-2.5 rounded-lg bg-[#141414] border border-[#292929] text-xs sm:text-sm text-white transition-colors focus:outline-none focus:border-[#ED292E] focus:ring-1 focus:ring-[#ED292E]/40"
                >
                  {DEDICATED_SERVICES.map((s) => (
                    <option key={s.id} value={s.title}>
                      {s.title}
                    </option>
                  ))}
                  <option value="Basic Starter Package (₹16,000)">
                    Basic Starter Package (₹16,000)
                  </option>
                  <option value="Premium Grow Your Business Package">
                    Premium Grow Your Business Package
                  </option>
                  <option value="Real Estate Marketing">Real Estate Marketing</option>
                  <option value="Supermarket Marketing">Supermarket Marketing</option>
                  <option value="Education Marketing">Education Marketing</option>
                  <option value="Healthcare Marketing">Healthcare Marketing</option>
                </select>
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-[11px] sm:text-xs font-medium text-[#A0A0A0] mb-1.5">
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={3}
                  data-clarity-mask="true"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about your brand, campaign objectives, or timeline..."
                  className="clarity-mask w-full px-3 sm:px-4 py-2.5 rounded-lg bg-[#141414] border border-[#292929] text-xs sm:text-sm text-white placeholder-[#666] transition-colors focus:outline-none focus:border-[#ED292E] focus:ring-1 focus:ring-[#ED292E]/40"
                />
              </div>

              {statusMessage && (
                <div
                  role="status"
                  className={`p-3 rounded-xl border text-xs flex items-start gap-2.5 ${
                    statusMessage.type === 'success'
                      ? 'bg-emerald-950/40 border-emerald-800 text-emerald-200'
                      : 'bg-red-950/40 border-red-800 text-red-200'
                  }`}
                >
                  {statusMessage.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  )}
                  <span>{statusMessage.text}</span>
                </div>
              )}

              <MagneticButton
                type="submit"
                disabled={submitting}
                className="w-full min-h-[44px] py-3 px-6 rounded-lg bg-[#ED292E] hover:bg-[#d12025] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? 'Sending Enquiry...' : 'Submit Enquiry'}</span>
              </MagneticButton>
            </form>
          </motion.div>
        </div>

        {/* Closing Signature: Transparent Beacher Media Works Logo & Tagline */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="pt-8 sm:pt-10 border-t border-[#292929] flex flex-col items-center text-center"
        >
          <img
            src={siteConfig.logoPath}
            alt="Beacher Media Works — From Your Passion to People's Hearts."
            loading="lazy"
            decoding="async"
            className="h-32 sm:h-44 lg:h-52 w-auto max-w-[88vw] object-contain transition-transform duration-200 hover:scale-[1.03]"
            referrerPolicy="no-referrer"
          />
        </motion.div>
      </div>
    </section>
  );
}
