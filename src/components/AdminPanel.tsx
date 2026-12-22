import React, { useState, useEffect } from 'react';
import {
  Lock,
  LogOut,
  Save,
  RotateCcw,
  Plus,
  Trash2,
  ArrowDownAZ,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  RefreshCw,
  ExternalLink,
  Search,
  Inbox,
} from 'lucide-react';
import {
  useSiteContent,
  DEFAULT_SITE_CONTENT,
  type SiteContent,
} from '../SiteContentContext';

type AdminTab = 'submissions' | 'hero' | 'about' | 'industries' | 'services' | 'articleship' | 'faq' | 'contact' | 'forms';
type SubmissionRow = Record<string, string>;

/**
 * "One per line" boxes keep blank lines while typing (so Enter works);
 * blank entries are removed here, just before publishing.
 */
function withoutBlankLines<T>(value: T): T {
  if (Array.isArray(value)) {
    const items = value.map((item) => withoutBlankLines(item));
    return (items.every((item) => typeof item === 'string')
      ? items.filter((item) => (item as string).trim() !== '')
      : items) as T;
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([k, v]) => [k, withoutBlankLines(v)])
    ) as T;
  }
  return value;
}

export default function AdminPanel() {
  const { content, updateContentState } = useSiteContent();
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [adminConfigured, setAdminConfigured] = useState(true);
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [otpStep, setOtpStep] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [otpNotice, setOtpNotice] = useState('');
  const [authError, setAuthError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [draft, setDraft] = useState<SiteContent>(content);
  const [activeTab, setActiveTab] = useState<AdminTab>('submissions');
  const [newIndustry, setNewIndustry] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [subView, setSubView] = useState<'consultations' | 'articleship'>('consultations');
  const [consultations, setConsultations] = useState<SubmissionRow[]>([]);
  const [articleshipApps, setArticleshipApps] = useState<SubmissionRow[]>([]);
  const [loadingSubs, setLoadingSubs] = useState(false);
  const [subsError, setSubsError] = useState('');
  const [subSearch, setSubSearch] = useState('');

  const fetchSubmissions = async () => {
    setLoadingSubs(true);
    setSubsError('');
    try {
      const res = await fetch('/api/submissions', { credentials: 'same-origin' });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setAuthenticated(false);
        setAuthError('Session expired. Please sign in again.');
        return;
      }
      if (!res.ok) {
        setSubsError(data.error || 'Unable to load submissions.');
        return;
      }
      setConsultations(Array.isArray(data.consultations) ? data.consultations : []);
      setArticleshipApps(Array.isArray(data.articleship) ? data.articleship : []);
    } catch {
      setSubsError('Network error while loading submissions.');
    } finally {
      setLoadingSubs(false);
    }
  };

  useEffect(() => {
    if (authenticated && activeTab === 'submissions') {
      fetchSubmissions();
    }
  }, [authenticated, activeTab]);

  useEffect(() => {
    setDraft(content);
  }, [content]);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/admin-auth', { credentials: 'same-origin' });
        if (res.ok) {
          const data = await res.json();
          setAuthenticated(Boolean(data.authenticated));
          setAdminConfigured(data.adminConfigured !== false);
        }
      } catch {
        // Ignore network errors on initial check
      } finally {
        setAuthChecked(true);
      }
    })();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setOtpNotice('');
    setLoggingIn(true);
    try {
      const res = await fetch('/api/admin-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ step: 'login', username: username.trim(), password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAuthError(data.error || 'Login failed. Please check your credentials.');
        return;
      }
      if (data.otpRequired) {
        setOtpStep(true);
        setOtpCode('');
        setPassword('');
        setOtpNotice(
          data.message || 'A 6-digit verification code has been sent to admin@carupeshmehta.com (valid for 5 minutes).'
        );
        return;
      }
      setAuthenticated(true);
      setPassword('');
    } catch {
      setAuthError('Network error while signing in.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!/^\d{6}$/.test(otpCode.trim())) {
      setAuthError('Please enter the 6-digit verification code from your email.');
      return;
    }
    setLoggingIn(true);
    try {
      const res = await fetch('/api/admin-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ step: 'verify', otp: otpCode.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAuthError(data.error || 'Invalid or expired verification code.');
        return;
      }
      setAuthenticated(true);
      setOtpStep(false);
      setOtpCode('');
      setOtpNotice('');
    } catch {
      setAuthError('Network error while verifying code.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/admin-auth', { method: 'DELETE', credentials: 'same-origin' }).catch(() => {});
    setAuthenticated(false);
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveMessage(null);
    const cleaned = withoutBlankLines(draft);
    try {
      const res = await fetch('/api/content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ content: cleaned }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setAuthenticated(false);
        setAuthError('Session expired. Please sign in again.');
        return;
      }
      if (!res.ok) {
        setSaveMessage({ type: 'err', text: data.error || 'Could not save changes.' });
        return;
      }
      updateContentState(cleaned);
      setSaveMessage({
        type: 'ok',
        text: 'Published! All changes are saved and live across the website.',
      });
    } catch {
      setSaveMessage({ type: 'err', text: 'Network error while saving changes.' });
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = () => {
    if (window.confirm('Reset editor draft to built-in default content? Click "Save & Publish" afterward to apply live.')) {
      setDraft(DEFAULT_SITE_CONTENT);
      setSaveMessage({ type: 'ok', text: 'Draft reset to defaults. Click "Save & Publish" to apply live.' });
    }
  };

  const inputCls =
    'w-full bg-[#F3F1EA] dark:bg-[#0F231D] border border-[#17332A]/20 dark:border-[#F3F1EA]/20 focus:border-[#85D334] rounded-sm px-3.5 py-2.5 text-sm text-[#17332A] dark:text-[#F3F1EA] focus:outline-none transition-colors';
  const labelCls = 'block text-[10px] tracking-[0.18em] font-bold uppercase text-[#17332A]/75 dark:text-[#85D334] mb-1.5';

  if (!authChecked) {
    return (
      <section className="pt-36 pb-24 min-h-[75vh] flex items-center justify-center bg-[#F3F1EA] dark:bg-[#17332A]">
        <p className="text-sm font-mono text-[#17332A]/70 dark:text-[#F3F1EA]/70">Verifying admin session...</p>
      </section>
    );
  }

  if (!authenticated) {
    return (
      <section className="pt-36 pb-24 min-h-[80vh] flex items-center justify-center px-4 bg-[#F3F1EA] dark:bg-[#17332A]">
        <div className="w-full max-w-md bg-[#E9E6DC]/80 dark:bg-[#0F231D] border border-[#17332A]/20 dark:border-[#85D334]/35 rounded-xl p-8 shadow-xl">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 rounded-lg bg-[#17332A] text-[#85D334]">
              <Lock className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-black uppercase tracking-tight text-[#17332A] dark:text-[#F3F1EA]">
                Admin Portal
              </h1>
              <p className="text-xs text-[#17332A]/65 dark:text-[#F3F1EA]/65">
                Protected Website Content Manager
              </p>
            </div>
          </div>

          {!adminConfigured && (
            <div className="mb-5 p-3.5 rounded-sm bg-[#17332A] text-[#85D334] border border-[#85D334]/40 text-xs font-mono">
              Admin login is not set up on the server yet. Add <strong>ADMIN_PASSWORD_HASH</strong> and <strong>ADMIN_SESSION_SECRET</strong> to the server's <strong>.env</strong> file and restart the app to activate login.
            </div>
          )}

          {authError && (
            <div className="mb-5 p-3 rounded-sm bg-[#17332A] text-[#85D334] border border-[#85D334]/40 text-xs font-mono flex items-start gap-2">
              <AlertCircle size={15} className="shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          {otpStep ? (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              {otpNotice && (
                <div className="p-3.5 rounded-sm bg-[#85D334]/20 border border-[#85D334]/50 text-xs font-mono text-[#17332A] dark:text-[#F3F1EA]">
                  {otpNotice}
                </div>
              )}
              <div>
                <label htmlFor="admin-otp" className={labelCls}>6-Digit Email Verification Code</label>
                <input
                  id="admin-otp"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  autoComplete="one-time-code"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="Enter 6-digit OTP"
                  className={`${inputCls} text-center text-lg tracking-[0.4em] font-mono font-bold`}
                />
              </div>
              <button
                type="submit"
                disabled={loggingIn || otpCode.length !== 6}
                className="w-full py-3.5 bg-[#85D334] hover:bg-[#74BE29] text-[#17332A] text-xs tracking-[0.2em] font-black uppercase rounded-sm transition-colors cursor-pointer disabled:opacity-60"
              >
                {loggingIn ? 'Verifying...' : 'Verify & Unlock Admin'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setOtpStep(false);
                  setOtpCode('');
                  setOtpNotice('');
                  setAuthError('');
                }}
                className="w-full py-2 text-[10px] tracking-[0.2em] uppercase font-bold text-[#17332A]/70 dark:text-[#F3F1EA]/70 hover:text-[#17332A] dark:hover:text-[#85D334] cursor-pointer"
              >
                Back to Sign In
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label htmlFor="admin-user" className={labelCls}>Username</label>
                <input
                  id="admin-user"
                  type="text"
                  required
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label htmlFor="admin-pass" className={labelCls}>Password</label>
                <input
                  id="admin-pass"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className={inputCls}
                />
              </div>
              <button
                type="submit"
                disabled={loggingIn}
                className="w-full py-3.5 bg-[#17332A] hover:bg-[#85D334] text-[#F3F1EA] hover:text-[#17332A] dark:bg-[#85D334] dark:hover:bg-[#74BE29] dark:text-[#17332A] text-xs tracking-[0.2em] font-black uppercase rounded-sm transition-colors cursor-pointer disabled:opacity-60"
              >
                {loggingIn ? 'Sending 2FA Code...' : 'Send Verification Code'}
              </button>
            </form>
          )}

          <p className="mt-5 text-[10px] font-mono text-[#17332A]/60 dark:text-[#F3F1EA]/55 flex items-center gap-1.5">
            <ShieldCheck size={12} className="text-[#85D334] shrink-0" />
            Email 2FA OTP • HttpOnly HMAC session • Rate-limited (5 attempts / 15 min)
          </p>
        </div>
      </section>
    );
  }

  const tabs: { id: AdminTab; label: string }[] = [
    { id: 'submissions', label: `Submissions (${consultations.length + articleshipApps.length})` },
    { id: 'hero', label: 'Brand & Hero' },
    { id: 'about', label: 'About & Knowledge' },
    { id: 'industries', label: `Industries (${draft.about.industries.length})` },
    { id: 'services', label: 'Services' },
    { id: 'articleship', label: 'Articleship' },
    { id: 'faq', label: 'FAQ' },
    { id: 'contact', label: 'Contact & Footer' },
    { id: 'forms', label: 'Forms' },
  ];

  const setForms = (patch: Partial<SiteContent['forms']>) =>
    setDraft({ ...draft, forms: { ...draft.forms, ...patch } });

  const formText = (key: keyof SiteContent['forms'], label: string) => (
    <div>
      <label className={labelCls}>{label}</label>
      <input
        className={inputCls}
        value={draft.forms[key] as string}
        onChange={(e) => setForms({ [key]: e.target.value })}
      />
    </div>
  );

  const filterRows = (rows: SubmissionRow[]) => {
    const q = subSearch.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((row) =>
      Object.values(row).some((val) => String(val).toLowerCase().includes(q))
    );
  };

  const filteredConsultations = filterRows(consultations);
  const filteredArticleship = filterRows(articleshipApps);

  return (
    <section className="pt-32 pb-24 min-h-screen bg-[#F3F1EA] dark:bg-[#17332A] text-[#17332A] dark:text-[#F3F1EA]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Action Bar */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 mb-8 border-b border-[#17332A]/15 dark:border-[#F3F1EA]/15">
          <div>
            <span className="inline-block text-[10px] tracking-[0.25em] uppercase font-bold bg-[#17332A] text-[#85D334] dark:bg-[#85D334] dark:text-[#17332A] px-3 py-1 rounded-full mb-2">
              Secured Admin CMS
            </span>
            <h1 className="text-3xl font-black uppercase tracking-tight">Website Content Editor</h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleResetDefaults}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#17332A]/25 dark:border-[#F3F1EA]/25 hover:border-[#85D334] text-[10px] tracking-[0.18em] font-bold uppercase rounded-sm cursor-pointer"
            >
              <RotateCcw size={13} /> Reset Defaults
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#85D334] hover:bg-[#74BE29] text-[#17332A] text-[10px] tracking-[0.2em] font-black uppercase rounded-sm cursor-pointer disabled:opacity-60"
            >
              <Save size={14} /> {saving ? 'Publishing...' : 'Save & Publish'}
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#17332A] dark:bg-[#0F231D] text-[#F3F1EA] hover:text-[#85D334] text-[10px] tracking-[0.18em] font-bold uppercase rounded-sm cursor-pointer"
            >
              <LogOut size={13} /> Sign Out
            </button>
          </div>
        </div>

        {saveMessage && (
          <div
            className={`mb-6 p-4 rounded-lg border text-xs font-mono flex items-center gap-2.5 ${
              saveMessage.type === 'ok'
                ? 'bg-[#17332A] text-[#85D334] border-[#85D334]/50'
                : 'bg-red-950 text-red-200 border-red-500/50'
            }`}
          >
            {saveMessage.type === 'ok' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            <span>{saveMessage.text}</span>
          </div>
        )}

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 text-[11px] font-bold uppercase tracking-wider rounded-sm border transition-colors cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#17332A] text-[#85D334] border-[#17332A] dark:bg-[#85D334] dark:text-[#17332A] dark:border-[#85D334]'
                  : 'bg-[#E9E6DC]/70 dark:bg-[#0F231D] border-[#17332A]/15 dark:border-[#F3F1EA]/15 hover:border-[#85D334]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Editor Body */}
        <div className="bg-[#E9E6DC]/65 dark:bg-[#0F231D] border border-[#17332A]/15 dark:border-[#F3F1EA]/15 rounded-xl p-6 sm:p-8 space-y-6">
          {/* TAB: SUBMISSIONS INBOX */}
          {activeTab === 'submissions' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setSubView('consultations')}
                    className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-sm border cursor-pointer transition-colors ${
                      subView === 'consultations'
                        ? 'bg-[#17332A] text-[#85D334] border-[#17332A] dark:bg-[#85D334] dark:text-[#17332A]'
                        : 'bg-[#F3F1EA] dark:bg-[#17332A] border-[#17332A]/15 dark:border-[#F3F1EA]/15'
                    }`}
                  >
                    Consultations ({consultations.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setSubView('articleship')}
                    className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-sm border cursor-pointer transition-colors ${
                      subView === 'articleship'
                        ? 'bg-[#17332A] text-[#85D334] border-[#17332A] dark:bg-[#85D334] dark:text-[#17332A]'
                        : 'bg-[#F3F1EA] dark:bg-[#17332A] border-[#17332A]/15 dark:border-[#F3F1EA]/15'
                    }`}
                  >
                    Articleship ({articleshipApps.length})
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative flex-1 sm:w-64">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-50" />
                    <input
                      type="text"
                      placeholder="Search name, phone, email..."
                      value={subSearch}
                      onChange={(e) => setSubSearch(e.target.value)}
                      className={`${inputCls} pl-9 py-2`}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={fetchSubmissions}
                    disabled={loadingSubs}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#17332A] text-[#85D334] text-[10px] tracking-widest font-bold uppercase rounded-sm cursor-pointer disabled:opacity-60 shrink-0"
                  >
                    <RefreshCw size={13} className={loadingSubs ? 'animate-spin' : ''} />
                    Refresh
                  </button>
                </div>
              </div>

              {subsError && (
                <div className="p-4 rounded-sm bg-[#17332A] text-[#85D334] border border-[#85D334]/40 text-xs font-mono flex items-start gap-2">
                  <AlertCircle size={15} className="shrink-0 mt-0.5" />
                  <span>{subsError}</span>
                </div>
              )}

              {loadingSubs ? (
                <p className="py-12 text-center text-sm font-mono opacity-70">Loading submissions from Google Sheets...</p>
              ) : subView === 'consultations' ? (
                filteredConsultations.length === 0 ? (
                  <div className="py-12 text-center opacity-65 space-y-2">
                    <Inbox className="w-8 h-8 mx-auto" />
                    <p className="text-sm font-mono">No consultation bookings found yet.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredConsultations.map((row, idx) => {
                      const name = row['Name'] || '—';
                      const service = row['Service'] || '—';
                      const email = row['Email'] || '';
                      const phone = row['Phone'] || '';
                      const date = row['Preferred Date'] || '';
                      const time = row['Preferred Time'] || '';
                      const ts = row['Timestamp (IST)'] || '';
                      return (
                        <div
                          key={idx}
                          className="p-5 rounded-lg bg-[#F3F1EA] dark:bg-[#17332A] border border-[#17332A]/15 dark:border-[#F3F1EA]/15 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
                        >
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h3 className="text-base font-black uppercase tracking-tight">{name}</h3>
                              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#17332A] text-[#85D334] dark:bg-[#85D334] dark:text-[#17332A]">
                                {service}
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-mono opacity-80">
                              {date && <span>Date: <strong>{date}</strong></span>}
                              {time && <span>Time: <strong>{time}</strong></span>}
                              {phone && (
                                <a href={`tel:${phone}`} className="underline hover:text-[#85D334]">
                                  {phone}
                                </a>
                              )}
                              {email && (
                                <a href={`mailto:${email}`} className="underline hover:text-[#85D334]">
                                  {email}
                                </a>
                              )}
                            </div>
                          </div>
                          {ts && <span className="text-[10px] font-mono opacity-60 shrink-0">{ts}</span>}
                        </div>
                      );
                    })}
                  </div>
                )
              ) : filteredArticleship.length === 0 ? (
                <div className="py-12 text-center opacity-65 space-y-2">
                  <Inbox className="w-8 h-8 mx-auto" />
                  <p className="text-sm font-mono">No articleship applications found yet.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredArticleship.map((row, idx) => {
                    const name = row['Full Name'] || '—';
                    const phone = row['Phone Number'] || '';
                    const email = row['Email'] || '';
                    const address = row['Address'] || '';
                    const areas = row['Areas of Interest'] || '';
                    const joining = row['Preferred Joining Date (DD/MM/YYYY)'] || row['Preferred Joining Date'] || '';
                    const vision5 = row['Career Vision (5-15 Years)'] || '';
                    const vision15 = row['Vision (15-20 Years)'] || '';
                    const resumeUrl = row['Resume / CV Link'] || '';
                    const ts = row['Timestamp (IST)'] || '';
                    return (
                      <div
                        key={idx}
                        className="p-5 rounded-lg bg-[#F3F1EA] dark:bg-[#17332A] border border-[#17332A]/15 dark:border-[#F3F1EA]/15 space-y-3"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                          <div>
                            <h3 className="text-base font-black uppercase tracking-tight">{name}</h3>
                            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs font-mono opacity-80 mt-1">
                              {phone && (
                                <a href={`tel:${phone}`} className="underline hover:text-[#85D334]">
                                  {phone}
                                </a>
                              )}
                              {email && (
                                <a href={`mailto:${email}`} className="underline hover:text-[#85D334]">
                                  {email}
                                </a>
                              )}
                              {joining && <span>Joining: <strong>{joining}</strong></span>}
                            </div>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            {ts && <span className="text-[10px] font-mono opacity-60">{ts}</span>}
                            {resumeUrl && resumeUrl.startsWith('http') && (
                              <a
                                href={resumeUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#85D334] hover:bg-[#74BE29] text-[#17332A] text-[10px] tracking-widest font-black uppercase rounded-sm"
                              >
                                Open CV <ExternalLink size={12} />
                              </a>
                            )}
                          </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs opacity-85 pt-2 border-t border-[#17332A]/10 dark:border-[#F3F1EA]/10">
                          {areas && (
                            <p>
                              <strong className="uppercase text-[10px] tracking-wider opacity-70">Areas: </strong>
                              {areas}
                            </p>
                          )}
                          {address && (
                            <p>
                              <strong className="uppercase text-[10px] tracking-wider opacity-70">Address: </strong>
                              {address}
                            </p>
                          )}
                          {vision5 && vision5 !== 'Not provided' && (
                            <p className="md:col-span-2">
                              <strong className="uppercase text-[10px] tracking-wider opacity-70">5–15 Yrs Vision: </strong>
                              {vision5}
                            </p>
                          )}
                          {vision15 && vision15 !== 'Not provided' && (
                            <p className="md:col-span-2">
                              <strong className="uppercase text-[10px] tracking-wider opacity-70">15–20 Yrs Vision: </strong>
                              {vision15}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB: BRAND & HERO */}
          {activeTab === 'hero' && (
            <div className="space-y-5">
              <h2 className="text-lg font-black uppercase tracking-wider">Header &amp; Brand</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className={labelCls}>Firm Name</label>
                  <input
                    className={inputCls}
                    value={draft.brand.firmName}
                    onChange={(e) => setDraft({ ...draft, brand: { ...draft.brand, firmName: e.target.value } })}
                  />
                </div>
                <div>
                  <label className={labelCls}>Subtitle</label>
                  <input
                    className={inputCls}
                    value={draft.brand.subtitle}
                    onChange={(e) => setDraft({ ...draft, brand: { ...draft.brand, subtitle: e.target.value } })}
                  />
                </div>
                <div>
                  <label className={labelCls}>Navbar CTA Button</label>
                  <input
                    className={inputCls}
                    value={draft.brand.bookConsultationLabel}
                    onChange={(e) =>
                      setDraft({ ...draft, brand: { ...draft.brand, bookConsultationLabel: e.target.value } })
                    }
                  />
                </div>
              </div>

              <h2 className="text-lg font-black uppercase tracking-wider pt-4 border-t border-[#17332A]/15 dark:border-[#F3F1EA]/15">
                Hero Section
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Top Badge</label>
                  <input
                    className={inputCls}
                    value={draft.hero.badge}
                    onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, badge: e.target.value } })}
                  />
                </div>
                <div>
                  <label className={labelCls}>Headline</label>
                  <input
                    className={inputCls}
                    value={draft.hero.headline}
                    onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, headline: e.target.value } })}
                  />
                </div>
              </div>
              <div>
                <label className={labelCls}>Subheadline</label>
                <textarea
                  rows={2}
                  className={inputCls}
                  value={draft.hero.subheadline}
                  onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, subheadline: e.target.value } })}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <div>
                  <label className={labelCls}>Designation (e.g. FCA)</label>
                  <input
                    className={inputCls}
                    value={draft.hero.designation}
                    onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, designation: e.target.value } })}
                  />
                </div>
                <div>
                  <label className={labelCls}>Designation Label</label>
                  <input
                    className={inputCls}
                    value={draft.hero.designationLabel}
                    onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, designationLabel: e.target.value } })}
                  />
                </div>
                <div>
                  <label className={labelCls}>Experience Number</label>
                  <input
                    className={inputCls}
                    value={draft.hero.experienceValue}
                    onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, experienceValue: e.target.value } })}
                  />
                </div>
                <div>
                  <label className={labelCls}>Practicing Since Year</label>
                  <input
                    className={inputCls}
                    value={draft.hero.sinceYear}
                    onChange={(e) => setDraft({ ...draft, hero: { ...draft.hero, sinceYear: e.target.value } })}
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB: ABOUT & KNOWLEDGE */}
          {activeTab === 'about' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Section Badge</label>
                  <input
                    className={inputCls}
                    value={draft.about.heading}
                    onChange={(e) => setDraft({ ...draft, about: { ...draft.about, heading: e.target.value } })}
                  />
                </div>
                <div>
                  <label className={labelCls}>Main Title</label>
                  <input
                    className={inputCls}
                    value={draft.about.title}
                    onChange={(e) => setDraft({ ...draft, about: { ...draft.about, title: e.target.value } })}
                  />
                </div>
              </div>
              <div>
                <label className={labelCls}>Bio Paragraph 1</label>
                <textarea
                  rows={2}
                  className={inputCls}
                  value={draft.about.bio1}
                  onChange={(e) => setDraft({ ...draft, about: { ...draft.about, bio1: e.target.value } })}
                />
              </div>
              <div>
                <label className={labelCls}>Bio Paragraph 2</label>
                <textarea
                  rows={3}
                  className={inputCls}
                  value={draft.about.bio2}
                  onChange={(e) => setDraft({ ...draft, about: { ...draft.about, bio2: e.target.value } })}
                />
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className={labelCls}>Clients Count</label>
                  <input
                    className={inputCls}
                    value={draft.about.clientsCount}
                    onChange={(e) => setDraft({ ...draft, about: { ...draft.about, clientsCount: e.target.value } })}
                  />
                </div>
                <div>
                  <label className={labelCls}>Clients Label</label>
                  <input
                    className={inputCls}
                    value={draft.about.clientsLabel}
                    onChange={(e) => setDraft({ ...draft, about: { ...draft.about, clientsLabel: e.target.value } })}
                  />
                </div>
                <div>
                  <label className={labelCls}>Years Count</label>
                  <input
                    className={inputCls}
                    value={draft.about.yearsCount}
                    onChange={(e) => setDraft({ ...draft, about: { ...draft.about, yearsCount: e.target.value } })}
                  />
                </div>
                <div>
                  <label className={labelCls}>Years Label</label>
                  <input
                    className={inputCls}
                    value={draft.about.yearsLabel}
                    onChange={(e) => setDraft({ ...draft, about: { ...draft.about, yearsLabel: e.target.value } })}
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-[#17332A]/15 dark:border-[#F3F1EA]/15 space-y-4">
                <h3 className="text-base font-black uppercase">How We Update Our Knowledge &amp; Skills</h3>
                <div>
                  <label className={labelCls}>Intro Paragraph</label>
                  <textarea
                    rows={3}
                    className={inputCls}
                    value={draft.about.knowledgeIntro}
                    onChange={(e) => setDraft({ ...draft, about: { ...draft.about, knowledgeIntro: e.target.value } })}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {draft.about.knowledgePillars.map((card, i) => (
                    <div key={i} className="p-4 rounded-lg bg-[#F3F1EA]/80 dark:bg-[#17332A] border border-[#17332A]/15 dark:border-[#F3F1EA]/15 space-y-2">
                      <label className={labelCls}>Card {i + 1} Title</label>
                      <input
                        className={inputCls}
                        value={card.title}
                        onChange={(e) => {
                          const next = [...draft.about.knowledgePillars];
                          next[i] = { ...next[i], title: e.target.value };
                          setDraft({ ...draft, about: { ...draft.about, knowledgePillars: next } });
                        }}
                      />
                      <label className={labelCls}>Card {i + 1} Description</label>
                      <textarea
                        rows={3}
                        className={inputCls}
                        value={card.description}
                        onChange={(e) => {
                          const next = [...draft.about.knowledgePillars];
                          next[i] = { ...next[i], description: e.target.value };
                          setDraft({ ...draft, about: { ...draft.about, knowledgePillars: next } });
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB: INDUSTRIES */}
          {activeTab === 'industries' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <h2 className="text-lg font-black uppercase tracking-wider">Industries We Have Served</h2>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      about: {
                        ...draft.about,
                        industries: [...draft.about.industries].sort((a, b) => a.localeCompare(b)),
                      },
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#17332A] text-[#85D334] text-[10px] tracking-widest font-bold uppercase rounded-sm cursor-pointer w-fit"
                >
                  <ArrowDownAZ size={14} /> Sort A–Z
                </button>
              </div>

              <div className="flex gap-2">
                <input
                  className={inputCls}
                  placeholder="Add a new industry (e.g. Automobile & EV)..."
                  value={newIndustry}
                  onChange={(e) => setNewIndustry(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && newIndustry.trim()) {
                      e.preventDefault();
                      setDraft({
                        ...draft,
                        about: {
                          ...draft.about,
                          industries: [...draft.about.industries, newIndustry.trim()].sort((a, b) =>
                            a.localeCompare(b)
                          ),
                        },
                      });
                      setNewIndustry('');
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newIndustry.trim()) return;
                    setDraft({
                      ...draft,
                      about: {
                        ...draft.about,
                        industries: [...draft.about.industries, newIndustry.trim()].sort((a, b) =>
                          a.localeCompare(b)
                        ),
                      },
                    });
                    setNewIndustry('');
                  }}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#85D334] hover:bg-[#74BE29] text-[#17332A] text-xs font-black uppercase rounded-sm cursor-pointer shrink-0"
                >
                  <Plus size={14} /> Add
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {draft.about.industries.map((ind, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      className={inputCls}
                      value={ind}
                      onChange={(e) => {
                        const next = [...draft.about.industries];
                        next[idx] = e.target.value;
                        setDraft({ ...draft, about: { ...draft.about, industries: next } });
                      }}
                    />
                    <button
                      type="button"
                      aria-label={`Remove ${ind}`}
                      onClick={() => {
                        const next = draft.about.industries.filter((_, i) => i !== idx);
                        setDraft({ ...draft, about: { ...draft.about, industries: next } });
                      }}
                      className="p-2.5 rounded-sm bg-[#17332A]/10 dark:bg-[#17332A] hover:bg-red-600 hover:text-white transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: SERVICES */}
          {activeTab === 'services' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Services Heading</label>
                  <input
                    className={inputCls}
                    value={draft.services.title}
                    onChange={(e) => setDraft({ ...draft, services: { ...draft.services, title: e.target.value } })}
                  />
                </div>
                <div>
                  <label className={labelCls}>Services Subtitle</label>
                  <input
                    className={inputCls}
                    value={draft.services.subtitle}
                    onChange={(e) => setDraft({ ...draft, services: { ...draft.services, subtitle: e.target.value } })}
                  />
                </div>
              </div>

              {draft.services.items.map((svc, idx) => (
                <div key={idx} className="p-5 rounded-lg bg-[#F3F1EA]/80 dark:bg-[#17332A] border border-[#17332A]/15 dark:border-[#F3F1EA]/15 space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-black uppercase text-[#85D334]">Service #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          services: {
                            ...draft.services,
                            items: draft.services.items.filter((_, i) => i !== idx),
                          },
                        })
                      }
                      className="text-xs text-red-600 dark:text-red-400 hover:underline cursor-pointer flex items-center gap-1"
                    >
                      <Trash2 size={13} /> Delete
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={labelCls}>Title</label>
                      <input
                        className={inputCls}
                        value={svc.title}
                        onChange={(e) => {
                          const next = [...draft.services.items];
                          next[idx] = { ...next[idx], title: e.target.value };
                          setDraft({ ...draft, services: { ...draft.services, items: next } });
                        }}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Category Tag</label>
                      <input
                        className={inputCls}
                        value={svc.category}
                        onChange={(e) => {
                          const next = [...draft.services.items];
                          next[idx] = { ...next[idx], category: e.target.value };
                          setDraft({ ...draft, services: { ...draft.services, items: next } });
                        }}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={labelCls}>Description</label>
                    <textarea
                      rows={2}
                      className={inputCls}
                      value={svc.description}
                      onChange={(e) => {
                        const next = [...draft.services.items];
                        next[idx] = { ...next[idx], description: e.target.value };
                        setDraft({ ...draft, services: { ...draft.services, items: next } });
                      }}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Key Points (one per line)</label>
                    <textarea
                      rows={4}
                      className={inputCls}
                      value={svc.details.join('\n')}
                      onChange={(e) => {
                        const next = [...draft.services.items];
                        next[idx] = {
                          ...next[idx],
                          details: e.target.value.split('\n'),
                        };
                        setDraft({ ...draft, services: { ...draft.services, items: next } });
                      }}
                    />
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    services: {
                      ...draft.services,
                      items: [
                        ...draft.services.items,
                        {
                          title: 'New Service',
                          category: 'Advisory',
                          description: 'Describe this service...',
                          details: ['Key scope point 1'],
                          note: 'Provided on a pull-model basis upon client request.',
                        },
                      ],
                    },
                  })
                }
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#17332A] text-[#85D334] text-xs font-bold uppercase rounded-sm cursor-pointer"
              >
                <Plus size={14} /> Add Service Card
              </button>
            </div>
          )}

          {/* TAB: ARTICLESHIP */}
          {activeTab === 'articleship' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Title</label>
                  <input
                    className={inputCls}
                    value={draft.articleship.title}
                    onChange={(e) =>
                      setDraft({ ...draft, articleship: { ...draft.articleship, title: e.target.value } })
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Application Card Title</label>
                  <input
                    className={inputCls}
                    value={draft.articleship.cardTitle}
                    onChange={(e) =>
                      setDraft({ ...draft, articleship: { ...draft.articleship, cardTitle: e.target.value } })
                    }
                  />
                </div>
              </div>
              <div>
                <label className={labelCls}>Lead Statement</label>
                <textarea
                  rows={2}
                  className={inputCls}
                  value={draft.articleship.lead}
                  onChange={(e) => setDraft({ ...draft, articleship: { ...draft.articleship, lead: e.target.value } })}
                />
              </div>
              <div>
                <label className={labelCls}>Description</label>
                <textarea
                  rows={3}
                  className={inputCls}
                  value={draft.articleship.description}
                  onChange={(e) =>
                    setDraft({ ...draft, articleship: { ...draft.articleship, description: e.target.value } })
                  }
                />
              </div>
              <div>
                <label className={labelCls}>Bullet Points (one per line)</label>
                <textarea
                  rows={5}
                  className={inputCls}
                  value={draft.articleship.points.join('\n')}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      articleship: {
                        ...draft.articleship,
                        points: e.target.value.split('\n'),
                      },
                    })
                  }
                />
              </div>
            </div>
          )}

          {/* TAB: FORMS */}
          {activeTab === 'forms' && (
            <div className="space-y-4">
              <p className="text-xs font-mono text-[#17332A]/70 dark:text-[#F3F1EA]/65">
                Wording and choices shown in the website's forms. The Hindi page keeps its own translations.
                Required fields, date rules and appointment hours (11 AM – 6 PM, Mon–Sat) are fixed for safety.
              </p>

              <h2 className="text-lg font-black uppercase tracking-wider">Book Consultation form</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {formText('consultationBadge', 'Small label above title')}
                {formText('consultationTitle', 'Form title')}
              </div>
              {formText('consultationHoursNote', 'Hours note under the title')}
              <div>
                <label className={labelCls}>Services to choose from (one per line)</label>
                <textarea
                  rows={6}
                  className={inputCls}
                  value={draft.forms.consultationServices.join('\n')}
                  onChange={(e) => setForms({ consultationServices: e.target.value.split('\n') })}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {formText('consultationSubmitLabel', 'Submit button text')}
                {formText('consultationSuccessTitle', 'Message after booking')}
              </div>

              <h2 className="text-lg font-black uppercase tracking-wider pt-4 border-t border-[#17332A]/15 dark:border-[#F3F1EA]/15">
                Articleship application form
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {formText('articleshipBadge', 'Small label above title')}
                {formText('articleshipTitle', 'Form title')}
              </div>
              {formText('articleshipIntro', 'Note under the title (leave empty to hide)')}
              <div>
                <label className={labelCls}>Areas of interest (one per line; "Other" with a text box is always added)</label>
                <textarea
                  rows={8}
                  className={inputCls}
                  value={draft.forms.articleshipAreas.join('\n')}
                  onChange={(e) => setForms({ articleshipAreas: e.target.value.split('\n') })}
                />
              </div>
              {formText('articleshipVisionMidLabel', 'Question: mid-term career goals (optional answer)')}
              {formText('articleshipVisionLongLabel', 'Question: long-term vision (optional answer)')}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {formText('articleshipSubmitLabel', 'Submit button text')}
                {formText('articleshipSuccessTitle', 'Message after applying')}
              </div>
            </div>
          )}

          {/* TAB: FAQ */}
          {activeTab === 'faq' && (
            <div className="space-y-5">
              {draft.faq.items.map((item, idx) => (
                <div key={idx} className="p-4 rounded-lg bg-[#F3F1EA]/80 dark:bg-[#17332A] border border-[#17332A]/15 dark:border-[#F3F1EA]/15 space-y-2.5">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-black uppercase text-[#85D334]">FAQ #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          faq: { ...draft.faq, items: draft.faq.items.filter((_, i) => i !== idx) },
                        })
                      }
                      className="text-xs text-red-600 dark:text-red-400 hover:underline cursor-pointer flex items-center gap-1"
                    >
                      <Trash2 size={13} /> Delete
                    </button>
                  </div>
                  <input
                    className={inputCls}
                    value={item.question}
                    onChange={(e) => {
                      const next = [...draft.faq.items];
                      next[idx] = { ...next[idx], question: e.target.value };
                      setDraft({ ...draft, faq: { ...draft.faq, items: next } });
                    }}
                  />
                  <textarea
                    rows={3}
                    className={inputCls}
                    value={item.answer}
                    onChange={(e) => {
                      const next = [...draft.faq.items];
                      next[idx] = { ...next[idx], answer: e.target.value };
                      setDraft({ ...draft, faq: { ...draft.faq, items: next } });
                    }}
                  />
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  setDraft({
                    ...draft,
                    faq: {
                      ...draft.faq,
                      items: [...draft.faq.items, { question: 'New Question?', answer: 'Answer here...' }],
                    },
                  })
                }
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#17332A] text-[#85D334] text-xs font-bold uppercase rounded-sm cursor-pointer"
              >
                <Plus size={14} /> Add FAQ
              </button>
            </div>
          )}

          {/* TAB: CONTACT & FOOTER */}
          {activeTab === 'contact' && (
            <div className="space-y-5">
              <h2 className="text-lg font-black uppercase tracking-wider">Contact Information</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Direct Line</label>
                  <input
                    className={inputCls}
                    value={draft.contact.directLine}
                    onChange={(e) => setDraft({ ...draft, contact: { ...draft.contact, directLine: e.target.value } })}
                  />
                </div>
                <div>
                  <label className={labelCls}>Email Address</label>
                  <input
                    className={inputCls}
                    value={draft.contact.email}
                    onChange={(e) => setDraft({ ...draft, contact: { ...draft.contact, email: e.target.value } })}
                  />
                </div>
                <div>
                  <label className={labelCls}>WhatsApp Display Number</label>
                  <input
                    className={inputCls}
                    value={draft.contact.whatsappDisplay}
                    onChange={(e) =>
                      setDraft({ ...draft, contact: { ...draft.contact, whatsappDisplay: e.target.value } })
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Working Hours</label>
                  <input
                    className={inputCls}
                    value={draft.contact.workingHours}
                    onChange={(e) =>
                      setDraft({ ...draft, contact: { ...draft.contact, workingHours: e.target.value } })
                    }
                  />
                </div>
              </div>
              <div>
                <label className={labelCls}>Office Address (one line per row)</label>
                <textarea
                  rows={4}
                  className={inputCls}
                  value={draft.contact.addressLines.join('\n')}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      contact: { ...draft.contact, addressLines: e.target.value.split('\n') },
                    })
                  }
                />
              </div>

              <h2 className="text-lg font-black uppercase tracking-wider pt-4 border-t border-[#17332A]/15 dark:border-[#F3F1EA]/15">
                Footer Lists &amp; Disclaimer
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Management Services (one per line)</label>
                  <textarea
                    rows={7}
                    className={inputCls}
                    value={draft.footer.managementServices.join('\n')}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        footer: {
                          ...draft.footer,
                          managementServices: e.target.value.split('\n'),
                        },
                      })
                    }
                  />
                </div>
                <div>
                  <label className={labelCls}>Statutory Obligations (one per line)</label>
                  <textarea
                    rows={7}
                    className={inputCls}
                    value={draft.footer.statutoryServices.join('\n')}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        footer: {
                          ...draft.footer,
                          statutoryServices: e.target.value.split('\n'),
                        },
                      })
                    }
                  />
                </div>
              </div>
              <div>
                <label className={labelCls}>ICAI Disclaimer</label>
                <textarea
                  rows={3}
                  className={inputCls}
                  value={draft.footer.disclaimer}
                  onChange={(e) => setDraft({ ...draft, footer: { ...draft.footer, disclaimer: e.target.value } })}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
