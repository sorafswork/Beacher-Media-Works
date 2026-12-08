import { useState, useEffect, type FormEvent } from 'react';
import {
  Lock,
  Download,
  Users,
  Eye,
  Mail,
  LogOut,
  ArrowLeft,
  Database,
  BarChart3,
  RefreshCw,
} from 'lucide-react';
import { siteConfig } from '../config/siteConfig';

interface RegistrationRow {
  id: string;
  name: string;
  mobile_number: string;
  email: string | null;
  consent_status: boolean;
  registration_date: string;
  source_path: string;
}

interface EnquiryRow {
  id: string;
  full_name: string;
  company_name: string;
  mobile_number: string;
  email: string;
  service_interested_in: string;
  message: string;
  created_at: string;
}

interface DashboardPayload {
  storageBackend: 'supabase' | 'local-preview';
  ga4Configured: boolean;
  clarityConfigured: boolean;
  totals: {
    totalVisitors: number;
    registeredVisitors: number;
    contactEnquiries: number;
  };
  mostVisitedPages: Array<{ page: string; views: number }>;
  trafficSources: Array<{ source: string; visits: number }>;
  deviceBreakdown: Array<{ device: string; count: number }>;
  registrations: RegistrationRow[];
  enquiries: EnquiryRow[];
}

interface AdminDashboardProps {
  onBackToSite: () => void;
}

export function AdminDashboard({ onBackToSite }: AdminDashboardProps) {
  // Hold Bearer token purely in React memory (never localStorage/sessionStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [statusLoading, setStatusLoading] = useState(true);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [submittingAuth, setSubmittingAuth] = useState(false);

  const [dashboard, setDashboard] = useState<DashboardPayload | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [activeTab, setActiveTab] = useState<'registrations' | 'enquiries'>('registrations');

  useEffect(() => {
    fetch('/api/admin/status')
      .then((r) => r.json())
      .then((data) => {
        setNeedsSetup(Boolean(data.needsSetup));
      })
      .catch(() => {
        setAuthError('Unable to reach admin authentication service.');
      })
      .finally(() => setStatusLoading(false));
  }, []);

  const fetchDashboard = async (token: string) => {
    setLoadingData(true);
    try {
      const res = await fetch('/api/admin/dashboard', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        setAuthToken(null);
        setDashboard(null);
        return;
      }
      const data = (await res.json()) as DashboardPayload;
      setDashboard(data);
    } catch {
      setAuthError('Failed to load dashboard data.');
    } finally {
      setLoadingData(false);
    }
  };

  const handleSetup = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (password.length < 8) {
      setAuthError('Admin password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setAuthError('Passwords do not match.');
      return;
    }
    setSubmittingAuth(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Setup failed.');
      setNeedsSetup(false);
      setAuthToken(data.token);
      setPassword('');
      setConfirmPassword('');
      await fetchDashboard(data.token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Setup failed.');
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setSubmittingAuth(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Invalid credentials.');
      setAuthToken(data.token);
      setPassword('');
      await fetchDashboard(data.token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      setSubmittingAuth(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST' }).catch(() => {});
    setAuthToken(null);
    setDashboard(null);
  };

  const handleExportCsv = async () => {
    if (!authToken) return;
    const res = await fetch('/api/admin/export-csv', {
      headers: { Authorization: `Bearer ${authToken}` },
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'beacher-media-works-registrations.csv';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#090909] text-white pt-24 pb-16 px-6 lg:px-12">
      <div className="max-w-[1320px] mx-auto space-y-8">
        {/* Top Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#292929]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-white p-1 flex items-center justify-center">
              <img
                src={siteConfig.logoPath}
                alt="Beacher Media Works"
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-white">
                Private Admin Dashboard
              </h1>
              <p className="text-xs text-[#A0A0A0]">
                Beacher Media Works · Restricted Analytics &amp; Registrations
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {authToken && (
              <>
                <button
                  type="button"
                  onClick={() => fetchDashboard(authToken)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#141414] border border-[#292929] hover:border-[#444] text-xs font-medium text-white cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
                  <span>Refresh</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#ED292E] hover:bg-[#d12025] text-xs font-semibold text-white cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1B1B1B] border border-[#292929] hover:text-[#ED292E] text-xs font-medium text-[#A0A0A0] cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </>
            )}

            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#141414] border border-[#292929] hover:border-[#ED292E] text-xs font-medium text-white cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Return to Website</span>
            </button>
          </div>
        </div>

        {/* Auth Gate */}
        {!authToken ? (
          <div className="max-w-md mx-auto pt-8">
            <div className="rounded-2xl bg-[#141414] border border-[#292929] p-7 space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#1B1B1B] border border-[#292929] flex items-center justify-center text-[#ED292E]">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display text-lg font-bold text-white">
                    {needsSetup ? 'Claim Admin Access' : 'Administrator Sign In'}
                  </h2>
                  <p className="text-xs text-[#A0A0A0]">
                    {needsSetup
                      ? 'Set the initial server-verified admin password (one-time setup).'
                      : 'Enter your administrator passcode to view visitor records.'}
                  </p>
                </div>
              </div>

              {statusLoading ? (
                <div className="text-xs text-[#A0A0A0] py-4">Verifying security state...</div>
              ) : needsSetup ? (
                <form onSubmit={handleSetup} className="space-y-4">
                  <div>
                    <label htmlFor="admin-setup-pass" className="block text-xs text-[#A0A0A0] mb-1.5">
                      Create Admin Password (min 8 chars)
                    </label>
                    <input
                      id="admin-setup-pass"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#090909] border border-[#292929] text-sm text-white focus:outline-none focus:border-[#ED292E]"
                    />
                  </div>
                  <div>
                    <label htmlFor="admin-setup-confirm" className="block text-xs text-[#A0A0A0] mb-1.5">
                      Confirm Password
                    </label>
                    <input
                      id="admin-setup-confirm"
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#090909] border border-[#292929] text-sm text-white focus:outline-none focus:border-[#ED292E]"
                    />
                  </div>
                  {authError && (
                    <div className="text-xs text-red-400 bg-red-950/30 border border-red-900 rounded-lg px-3 py-2">
                      {authError}
                    </div>
                  )}
                  <button
                    type="submit"
                    disabled={submittingAuth}
                    className="w-full py-2.5 px-4 rounded-lg bg-[#ED292E] hover:bg-[#d12025] text-white text-xs font-semibold cursor-pointer"
                  >
                    {submittingAuth ? 'Configuring...' : 'Set Password & Open Dashboard'}
                  </button>
                </form>
              ) : (
                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <label htmlFor="admin-login-pass" className="block text-xs text-[#A0A0A0] mb-1.5">
                      Admin Password / Passcode
                    </label>
                    <input
                      id="admin-login-pass"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter admin password"
                      className="w-full px-3.5 py-2.5 rounded-lg bg-[#090909] border border-[#292929] text-sm text-white focus:outline-none focus:border-[#ED292E]"
                    />
                  </div>
                  {authError && (
                    <div className="text-xs text-red-400 bg-red-950/30 border border-red-900 rounded-lg px-3 py-2">
                      {authError}
                    </div>
                  )}
                  <button
                    type="submit"
                    disabled={submittingAuth}
                    className="w-full py-2.5 px-4 rounded-lg bg-[#ED292E] hover:bg-[#d12025] text-white text-xs font-semibold cursor-pointer"
                  >
                    {submittingAuth ? 'Authenticating...' : 'Sign In'}
                  </button>
                </form>
              )}
            </div>
          </div>
        ) : !dashboard ? (
          <div className="py-12 text-center text-sm text-[#A0A0A0]">Loading analytics...</div>
        ) : (
          <div className="space-y-8">
            {/* Integration Verification Banner */}
            <div className="p-4 rounded-xl bg-[#141414] border border-[#292929] flex flex-wrap items-center justify-between gap-4 text-xs">
              <div className="flex items-center gap-2.5">
                <Database className="w-4 h-4 text-[#ED292E]" />
                <span>
                  Storage Backend:{' '}
                  <strong className="text-white">
                    {dashboard.storageBackend === 'supabase'
                      ? 'Supabase PostgreSQL (Verified)'
                      : 'Local Preview Store (Add SUPABASE_URL & SUPABASE_SERVICE_ROLE_KEY to connect Supabase)'}
                  </strong>
                </span>
              </div>
              <div className="flex items-center gap-4 text-[#A0A0A0]">
                <span>GA4: {dashboard.ga4Configured ? 'Configured' : 'ID Pending'}</span>
                <span>·</span>
                <span>Clarity: {dashboard.clarityConfigured ? 'Configured' : 'ID Pending'}</span>
              </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-6 rounded-xl bg-[#141414] border border-[#292929]">
                <div className="flex items-center justify-between text-xs text-[#A0A0A0]">
                  <span>Total Website Visitors</span>
                  <Eye className="w-4 h-4 text-[#ED292E]" />
                </div>
                <div className="text-3xl font-bold font-mono-tabular text-white mt-2">
                  {dashboard.totals.totalVisitors}
                </div>
              </div>

              <div className="p-6 rounded-xl bg-[#141414] border border-[#292929]">
                <div className="flex items-center justify-between text-xs text-[#A0A0A0]">
                  <span>Registered Visitors</span>
                  <Users className="w-4 h-4 text-[#ED292E]" />
                </div>
                <div className="text-3xl font-bold font-mono-tabular text-white mt-2">
                  {dashboard.totals.registeredVisitors}
                </div>
              </div>

              <div className="p-6 rounded-xl bg-[#141414] border border-[#292929]">
                <div className="flex items-center justify-between text-xs text-[#A0A0A0]">
                  <span>Contact Enquiries</span>
                  <Mail className="w-4 h-4 text-[#ED292E]" />
                </div>
                <div className="text-3xl font-bold font-mono-tabular text-white mt-2">
                  {dashboard.totals.contactEnquiries}
                </div>
              </div>
            </div>

            {/* Pages & Traffic Sources */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-xl bg-[#141414] border border-[#292929] p-6 space-y-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <BarChart3 className="w-4 h-4 text-[#ED292E]" />
                  <span>Most Visited Pages</span>
                </div>
                {dashboard.mostVisitedPages.length === 0 ? (
                  <p className="text-xs text-[#A0A0A0]">No page exploration events recorded yet.</p>
                ) : (
                  <ul className="space-y-2.5">
                    {dashboard.mostVisitedPages.map((p) => (
                      <li
                        key={p.page}
                        className="flex items-center justify-between text-xs py-1.5 border-b border-[#292929]/60 last:border-0"
                      >
                        <span className="text-white font-medium">{p.page}</span>
                        <span className="font-mono-tabular text-[#A0A0A0]">{p.views} views</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="rounded-xl bg-[#141414] border border-[#292929] p-6 space-y-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  <BarChart3 className="w-4 h-4 text-[#ED292E]" />
                  <span>Traffic Sources</span>
                </div>
                {dashboard.trafficSources.length === 0 ? (
                  <p className="text-xs text-[#A0A0A0]">No traffic source records yet.</p>
                ) : (
                  <ul className="space-y-2.5">
                    {dashboard.trafficSources.map((s) => (
                      <li
                        key={s.source}
                        className="flex items-center justify-between text-xs py-1.5 border-b border-[#292929]/60 last:border-0"
                      >
                        <span className="text-white font-medium">{s.source}</span>
                        <span className="font-mono-tabular text-[#A0A0A0]">{s.visits} visits</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            {/* Records Table Switcher */}
            <div className="rounded-xl bg-[#141414] border border-[#292929] overflow-hidden">
              <div className="px-6 py-4 border-b border-[#292929] flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab('registrations')}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                      activeTab === 'registrations'
                        ? 'bg-[#ED292E] text-white'
                        : 'bg-[#1B1B1B] text-[#A0A0A0] hover:text-white'
                    }`}
                  >
                    Registration Records ({dashboard.registrations.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('enquiries')}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                      activeTab === 'enquiries'
                        ? 'bg-[#ED292E] text-white'
                        : 'bg-[#1B1B1B] text-[#A0A0A0] hover:text-white'
                    }`}
                  >
                    Contact Enquiries ({dashboard.enquiries.length})
                  </button>
                </div>
              </div>

              {activeTab === 'registrations' ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#1B1B1B] text-[#A0A0A0] border-b border-[#292929]">
                      <tr>
                        <th className="py-3 px-4 font-medium">Name</th>
                        <th className="py-3 px-4 font-medium">Mobile Number</th>
                        <th className="py-3 px-4 font-medium">Email</th>
                        <th className="py-3 px-4 font-medium">Consent</th>
                        <th className="py-3 px-4 font-medium">Registration Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#292929]">
                      {dashboard.registrations.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-8 px-4 text-center text-[#A0A0A0]">
                            No voluntary registrations recorded yet.
                          </td>
                        </tr>
                      ) : (
                        dashboard.registrations.map((row) => (
                          <tr key={row.id} className="hover:bg-[#1B1B1B]/60">
                            <td className="py-3 px-4 font-medium text-white">{row.name}</td>
                            <td className="py-3 px-4 font-mono-tabular text-[#A0A0A0]">
                              {row.mobile_number}
                            </td>
                            <td className="py-3 px-4 text-[#A0A0A0]">{row.email || '—'}</td>
                            <td className="py-3 px-4 text-emerald-400">
                              {row.consent_status ? 'Consented' : 'No'}
                            </td>
                            <td className="py-3 px-4 font-mono-tabular text-[#A0A0A0]">
                              {new Date(row.registration_date).toLocaleString()}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#1B1B1B] text-[#A0A0A0] border-b border-[#292929]">
                      <tr>
                        <th className="py-3 px-4 font-medium">Full Name</th>
                        <th className="py-3 px-4 font-medium">Company</th>
                        <th className="py-3 px-4 font-medium">Mobile / Email</th>
                        <th className="py-3 px-4 font-medium">Service</th>
                        <th className="py-3 px-4 font-medium">Message</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#292929]">
                      {dashboard.enquiries.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-8 px-4 text-center text-[#A0A0A0]">
                            No contact enquiries recorded yet.
                          </td>
                        </tr>
                      ) : (
                        dashboard.enquiries.map((row) => (
                          <tr key={row.id} className="hover:bg-[#1B1B1B]/60">
                            <td className="py-3 px-4 font-medium text-white">{row.full_name}</td>
                            <td className="py-3 px-4 text-[#A0A0A0]">
                              {row.company_name || '—'}
                            </td>
                            <td className="py-3 px-4 text-[#A0A0A0]">
                              <div className="font-mono-tabular">{row.mobile_number}</div>
                              <div>{row.email}</div>
                            </td>
                            <td className="py-3 px-4 text-white">{row.service_interested_in}</td>
                            <td className="py-3 px-4 text-[#A0A0A0] max-w-xs truncate">
                              {row.message}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
