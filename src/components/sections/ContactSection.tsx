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
      className="relative py-20 lg:py-32 border-t border-[#292929] bg-[#141414]/42 bg-studio-radial"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-6 lg:px-12 space-y-16 lg:space-y-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Column: Direct Call, WhatsApp & Brand Closing */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 space-y-8"
          >
            <div className="space-y-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#ED292E]">
                Scene 07 · Connection
              </p>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white">
                Let&apos;s build your next brand chapter.
              </h2>
              <p className="text-base text-[#A0A0A0] leading-relaxed">
                Reach out directly via WhatsApp, phone call, or the project enquiry form to discuss
                your marketing goals and package requirements.
              </p>
            </div>

            <div
              data-motion-stage="contact"
              aria-hidden="true"
              className="w-full h-[195px] sm:h-[215px] lg:h-[235px]"
            />

            {/* Direct Contact Actions */}
            <div className="space-y-4">
              <motion.a
                href={siteConfig.contact.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackCtaInteraction('Contact WhatsApp Click', '/contact')}
                whileHover={{ y: -3, x: 2 }}
                whileTap={{ scale: 0.985 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="group w-full min-h-[76px] p-4 sm:p-5 rounded-xl bg-[#1B1B1B] hover:bg-[#222226] border border-[#292929] hover:border-[#ED292E] hover:shadow-[0_12px_28px_-12px_rgba(237,41,46,0.35)] transition-[background-color,border-color,box-shadow] flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                  <div className="w-11 h-11 rounded-lg bg-[#ED292E] text-white flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105">
                    <MessageCircle className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-white group-hover:text-[#ED292E] transition-colors">
                      WhatsApp Direct Chat
                    </div>
                    <div className="text-xs text-[#A0A0A0] truncate">
                      Instant message on {siteConfig.contact.phoneDisplay}
                    </div>
                  </div>
                </div>
                <span className="text-xs font-semibold text-[#ED292E] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5">
                  Open Chat →
                </span>
              </motion.a>

              <motion.a
                href={siteConfig.contact.callUrl}
                onClick={() => trackCtaInteraction('Contact Direct Call Click', '/contact')}
                whileHover={{ y: -3, x: 2 }}
                whileTap={{ scale: 0.985 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className="group w-full min-h-[76px] p-4 sm:p-5 rounded-xl bg-[#1B1B1B] hover:bg-[#222226] border border-[#292929] hover:border-[#ED292E] hover:shadow-[0_12px_28px_-12px_rgba(237,41,46,0.3)] transition-[background-color,border-color,box-shadow] flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                  <div className="w-11 h-11 rounded-lg bg-[#141414] border border-[#292929] group-hover:border-[#ED292E]/60 text-white flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105">
                    <Phone className="w-5 h-5 text-[#ED292E]" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-white group-hover:text-[#ED292E] transition-colors">
                      Direct Call
                    </div>
                    <div className="text-sm font-mono-tabular text-[#A0A0A0]">
                      {siteConfig.contact.phoneDisplay}
                    </div>
                  </div>
                </div>
                <span className="text-xs font-semibold text-white group-hover:text-[#ED292E] shrink-0 transition-all duration-200 group-hover:translate-x-0.5">
                  Call Now →
                </span>
              </motion.a>

              <div className="pt-2 space-y-2.5">
                <div className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A0A0A0]">
                  Follow Beacher Media Works
                </div>
                <SocialLinks source="/contact" showLabels />
              </div>
            </div>
          </motion.div>

          {/* Right Column: Contact Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl bg-[#090909]/95 border border-[#292929] p-5 sm:p-8 space-y-5 shadow-[0_20px_50px_-24px_rgba(0,0,0,0.9)]"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="contact-fullname" className="block text-xs font-medium text-[#A0A0A0] mb-2">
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
                    className="clarity-mask w-full min-h-[44px] px-4 py-3 rounded-lg bg-[#141414] border border-[#292929] text-sm text-white placeholder-[#666] transition-colors focus:outline-none focus:border-[#ED292E] focus:ring-1 focus:ring-[#ED292E]/40"
                  />
                </div>

                <div>
                  <label htmlFor="contact-company" className="block text-xs font-medium text-[#A0A0A0] mb-2">
                    Company Name
                  </label>
                  <input
                    id="contact-company"
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Your business or brand"
                    className="w-full min-h-[44px] px-4 py-3 rounded-lg bg-[#141414] border border-[#292929] text-sm text-white placeholder-[#666] transition-colors focus:outline-none focus:border-[#ED292E] focus:ring-1 focus:ring-[#ED292E]/40"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="contact-mobile" className="block text-xs font-medium text-[#A0A0A0] mb-2">
                    Mobile Number *
                  </label>
                  <input
                    id="contact-mobile"
                    type="tel"
                    required
                    data-clarity-mask="true"
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    placeholder="e.g. 98400 13535"
                    className="clarity-mask w-full min-h-[44px] px-4 py-3 rounded-lg bg-[#141414] border border-[#292929] text-sm text-white placeholder-[#666] transition-colors focus:outline-none focus:border-[#ED292E] focus:ring-1 focus:ring-[#ED292E]/40"
                  />
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-xs font-medium text-[#A0A0A0] mb-2">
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
                    className="clarity-mask w-full min-h-[44px] px-4 py-3 rounded-lg bg-[#141414] border border-[#292929] text-sm text-white placeholder-[#666] transition-colors focus:outline-none focus:border-[#ED292E] focus:ring-1 focus:ring-[#ED292E]/40"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-service" className="block text-xs font-medium text-[#A0A0A0] mb-2">
                  Service Interested In *
                </label>
                <select
                  id="contact-service"
                  value={serviceInterestedIn}
                  onChange={(e) => setServiceInterestedIn(e.target.value)}
                  className="w-full min-h-[44px] px-4 py-3 rounded-lg bg-[#141414] border border-[#292929] text-sm text-white transition-colors focus:outline-none focus:border-[#ED292E] focus:ring-1 focus:ring-[#ED292E]/40"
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
                <label htmlFor="contact-message" className="block text-xs font-medium text-[#A0A0A0] mb-2">
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={4}
                  data-clarity-mask="true"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us about your brand, campaign objectives, or timeline..."
                  className="clarity-mask w-full px-4 py-3 rounded-lg bg-[#141414] border border-[#292929] text-sm text-white placeholder-[#666] transition-colors focus:outline-none focus:border-[#ED292E] focus:ring-1 focus:ring-[#ED292E]/40"
                />
              </div>

              {statusMessage && (
                <div
                  role="status"
                  className={`p-4 rounded-xl border text-xs flex items-start gap-2.5 ${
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
                className="w-full min-h-[48px] py-3.5 px-6 rounded-lg bg-[#ED292E] hover:bg-[#d12025] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                <span>{submitting ? 'Sending Enquiry...' : 'Submit Enquiry'}</span>
              </MagneticButton>
            </form>
          </motion.div>
        </div>

        {/* Closing Signature: Transparent Beacher Media Works Logo & Tagline */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="pt-12 border-t border-[#292929] flex flex-col items-center text-center space-y-3"
        >
          <motion.img
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            src={siteConfig.logoPath}
            alt="Beacher Media Works"
            className="h-40 sm:h-52 lg:h-60 w-auto max-w-[90vw] object-contain"
            referrerPolicy="no-referrer"
          />
        </motion.div>
      </div>
    </section>
  );
}
