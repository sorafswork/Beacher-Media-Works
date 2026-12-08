import { useState, useEffect, type FormEvent } from 'react';
import { X, CheckCircle2, ShieldCheck } from 'lucide-react';
import { siteConfig } from '../config/siteConfig';
import { trackCtaInteraction } from '../lib/analytics';

const DISMISS_KEY = 'bmw_reg_dismissed_v1';

export function RegistrationPopup() {
  const [visible, setVisible] = useState(false);
  const [name, setName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    // Respect visitor preference and avoid showing repeatedly
    try {
      if (sessionStorage.getItem(DISMISS_KEY) || localStorage.getItem(DISMISS_KEY)) {
        return;
      }
    } catch {
      // Ignore storage access errors
    }

    const timer = window.setTimeout(() => {
      setVisible(true);
    }, 12000); // 12 seconds after website entry

    return () => window.clearTimeout(timer);
  }, []);

  const handleDismiss = () => {
    try {
      sessionStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // Ignore
    }
    setVisible(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (name.trim().length < 2) {
      setErrorMsg('Please enter your name.');
      return;
    }
    if (!/^[+\d\s()-]{8,20}$/.test(mobileNumber.trim())) {
      setErrorMsg('Please enter a valid mobile number.');
      return;
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email or leave the field blank.');
      return;
    }
    if (!consent) {
      setErrorMsg('Please confirm consent to continue.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          mobileNumber: mobileNumber.trim(),
          email: email.trim(),
          consentStatus: true,
          sourcePath: window.location.pathname || '/',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not save your details.');
      }

      try {
        localStorage.setItem(DISMISS_KEY, 'registered');
      } catch {
        // Ignore
      }
      trackCtaInteraction('Optional Registration Submitted', window.location.pathname);
      setCompleted(true);
      window.setTimeout(() => setVisible(false), 2400);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to submit right now.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reg-modal-title"
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/75"
    >
      <div className="w-full max-w-md rounded-2xl bg-[#141414] border border-[#292929] shadow-2xl p-6 sm:p-7 relative">
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Close registration popup"
          className="absolute top-4 right-4 p-2 rounded-lg text-[#A0A0A0] hover:text-white hover:bg-[#1B1B1B] transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {completed ? (
          <div className="py-6 text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
            <h3 className="font-display text-xl font-bold text-white">Thank You</h3>
            <p className="text-sm text-[#A0A0A0]">
              Your details have been saved securely. Our team is ready whenever you need us.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center gap-3 pr-8">
              <div className="w-9 h-9 rounded-lg bg-white p-1 shrink-0 flex items-center justify-center">
                <img
                  src={siteConfig.logoPath}
                  alt="Beacher Media Works"
                  className="w-full h-full object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div>
                <h3 id="reg-modal-title" className="font-display text-lg font-bold text-white">
                  Stay Connected with Us
                </h3>
                <p className="text-xs text-[#A0A0A0]">Optional callback &amp; proposal request</p>
              </div>
            </div>

            <p className="text-xs text-[#A0A0A0] leading-relaxed">
              Share your name and mobile number if you would like our strategists to send a
              tailored digital marketing overview or package guide. No account or OTP required.
            </p>

            <div>
              <label htmlFor="popup-name" className="block text-xs font-medium text-[#A0A0A0] mb-1.5">
                Name *
              </label>
              <input
                id="popup-name"
                type="text"
                required
                data-clarity-mask="true"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="clarity-mask w-full px-3.5 py-2.5 rounded-lg bg-[#090909] border border-[#292929] text-sm text-white placeholder-[#666] focus:outline-none focus:border-[#ED292E]"
              />
            </div>

            <div>
              <label htmlFor="popup-mobile" className="block text-xs font-medium text-[#A0A0A0] mb-1.5">
                Mobile Number *
              </label>
              <input
                id="popup-mobile"
                type="tel"
                required
                data-clarity-mask="true"
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                placeholder="e.g. 98400 13535"
                className="clarity-mask w-full px-3.5 py-2.5 rounded-lg bg-[#090909] border border-[#292929] text-sm text-white placeholder-[#666] focus:outline-none focus:border-[#ED292E]"
              />
            </div>

            <div>
              <label htmlFor="popup-email" className="block text-xs font-medium text-[#A0A0A0] mb-1.5">
                Email (Optional)
              </label>
              <input
                id="popup-email"
                type="email"
                data-clarity-mask="true"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="clarity-mask w-full px-3.5 py-2.5 rounded-lg bg-[#090909] border border-[#292929] text-sm text-white placeholder-[#666] focus:outline-none focus:border-[#ED292E]"
              />
            </div>

            <label className="flex items-start gap-2.5 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-0.5 accent-[#ED292E]"
              />
              <span className="text-[11px] text-[#A0A0A0] leading-relaxed">
                I consent to Beacher Media Works contacting me regarding digital marketing services.
                Your data is protected and never sold to third parties.
              </span>
            </label>

            {errorMsg && (
              <div className="text-xs text-red-400 bg-red-950/30 border border-red-900 rounded-lg px-3 py-2">
                {errorMsg}
              </div>
            )}

            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 py-2.5 px-4 rounded-lg bg-[#ED292E] hover:bg-[#d12025] disabled:opacity-60 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                {submitting ? 'Saving...' : 'Continue'}
              </button>
              <button
                type="button"
                onClick={handleDismiss}
                className="py-2.5 px-4 rounded-lg bg-[#1B1B1B] hover:bg-[#242424] border border-[#292929] text-[#A0A0A0] hover:text-white text-xs font-medium transition-colors cursor-pointer"
              >
                Maybe Later
              </button>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] text-[#666] pt-1">
              <ShieldCheck className="w-3.5 h-3.5 text-[#A0A0A0]" />
              <span>Voluntary registration · Dismiss anytime</span>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
