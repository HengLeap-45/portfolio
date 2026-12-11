import { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, Check, Clock, Copy, Mail, MapPin, Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { CALL_SLOTS, OWNER_INFO } from '../data/portfolioData';
import { createInquiry } from '../services/firestoreService';
import { LIMITS } from '../types';

interface ContactPageProps {
  onOpenAuth: (reason?: string) => void;
  onNavigate: (hash: string) => void;
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void;
}

const SERVICE_CHOICES = ['Web design', 'Front-end development', 'Figma prototype', 'Poster / graphic'];
const BUDGET_CHOICES = ['Student / Small budget', 'Under $1k', '$1k to $3k', '$3k+', 'Not sure yet'];

export function ContactPage({ onOpenAuth, onNavigate, onNotify }: ContactPageProps) {
  const { user, profile } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [selectedServices, setSelectedServices] = useState<string[]>(['Web design']);
  const [budget, setBudget] = useState(BUDGET_CHOICES[0]);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sentToDb, setSentToDb] = useState(false);
  const [error, setError] = useState('');

  const [chosenDayIso, setChosenDayIso] = useState<string>('');
  const [chosenSlot, setChosenSlot] = useState<string>('');
  const [booking, setBooking] = useState(false);
  const [copied, setCopied] = useState(false);

  const prefilledUidRef = useRef<string | null>(null);
  const prefilledProfileRef = useRef(false);

  useEffect(() => {
    const uid = user?.uid ?? null;
    if (!uid) {
      prefilledUidRef.current = null;
      prefilledProfileRef.current = false;
      return;
    }
    if (prefilledUidRef.current !== uid) {
      prefilledUidRef.current = uid;
      prefilledProfileRef.current = false;
      if (user?.email) {
        setEmail((prev) => prev || user.email || '');
      }
    }
    if (profile && !prefilledProfileRef.current) {
      prefilledProfileRef.current = true;
      if (profile.displayName) {
        setName((prev) => prev || profile.displayName);
      }
      if (profile.organization) {
        setCompany((prev) => prev || profile.organization || '');
      }
    }
  }, [user, profile]);

  const weekdays = useMemo(() => {
    const out: Date[] = [];
    const today = new Date();
    for (let i = 1; i <= 14; i++) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
      if (d.getDay() !== 0 && d.getDay() !== 6) out.push(d);
    }
    return out;
  }, []);

  const tzName = useMemo(
    () =>
      (Intl.DateTimeFormat().resolvedOptions().timeZone || 'your local time').replace(/_/g, ' '),
    [],
  );

  const toggleService = (label: string) => {
    setSelectedServices((prev) =>
      prev.includes(label) ? prev.filter((x) => x !== label) : [...prev, label],
    );
  };

  const openMailto = () => {
    const services = selectedServices.join(', ') || 'Not specified';
    const body = `${message}\n\nServices: ${services}\nBudget: ${budget}\nCompany/School: ${company || '-'}\n\nFrom: ${name} <${email}>`;
    window.location.href = `mailto:${OWNER_INFO.email}?subject=${encodeURIComponent(
      `Project enquiry from ${name || 'Website visitor'}`,
    )}&body=${encodeURIComponent(body)}`;
    onNotify('Opening your email app with everything filled in.');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !email.includes('@') || message.trim().length < 4) {
      setError('Please enter your name, a valid email, and a short message.');
      return;
    }
    if (!user) {
      openMailto();
      return;
    }
    if (profile?.status === 'suspended') {
      setError('Your account is currently suspended. Please email directly instead.');
      return;
    }
    setSending(true);
    try {
      await createInquiry(user.uid, {
        kind: 'message',
        name,
        email,
        company,
        budget,
        services: selectedServices,
        message,
      });
      setMessage('');
      setSentToDb(true);
      onNotify('Message sent and saved to your account.', 'success');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send message.');
    } finally {
      setSending(false);
    }
  };

  const chosenDayObj = weekdays.find((d) => d.toISOString() === chosenDayIso) || null;
  const slotLabel =
    chosenDayObj && chosenSlot
      ? `${chosenDayObj.toLocaleDateString([], {
          weekday: 'long',
          month: 'long',
          day: 'numeric',
        })} at ${chosenSlot} (${tzName})`
      : '';

  const handleBookCall = async () => {
    if (!slotLabel) return;
    if (!user) {
      window.location.href = `mailto:${OWNER_INFO.email}?subject=${encodeURIComponent(
        'Call time request',
      )}&body=${encodeURIComponent(
        `Hi Leapheng, I would like to request a 30-minute call on ${slotLabel}. Thanks!`,
      )}`;
      onNotify('Opening your email app to request this slot.');
      return;
    }
    setBooking(true);
    try {
      await createInquiry(user.uid, {
        kind: 'call',
        name: name.trim() || profile?.displayName || user.displayName || 'Visitor',
        email: email.trim() || user.email || '',
        company,
        budget: '30-min intro call',
        services: selectedServices.slice(0, 3),
        message: `Requested a 30-minute intro call for ${slotLabel}.`,
        requestedSlot: slotLabel,
      });
      onNotify('Call request saved! You can track status in My account.', 'success');
      setChosenSlot('');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Could not request call.', 'error');
    } finally {
      setBooking(false);
    }
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(OWNER_INFO.email);
      setCopied(true);
      onNotify('Email copied to clipboard.', 'success');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify(`Email: ${OWNER_INFO.email}`);
    }
  };

  return (
    <div className="pb-20">
      <section className="pb-10 pt-12 sm:pt-16">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-6">
          <p className="text-sm font-semibold" style={{ color: 'var(--coral)' }}>
            Contact
          </p>
          <h1 className="font-display mt-2 text-4xl font-extrabold tracking-tight text-[var(--ink)] sm:text-5xl">
            Let&apos;s make something good.
          </h1>
          <p className="mt-4 max-w-[54ch] text-base text-[var(--soft)] sm:text-lg">
            Tell me about your website or design project, or choose a convenient weekday call slot.
          </p>
        </div>
      </section>

      <section>
        <div className="mx-auto grid max-w-[1160px] items-start gap-10 px-5 sm:px-6 lg:grid-cols-2">
          {/* Message Form */}
          <div>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-bold text-[var(--ink)]">Send a message</h2>
              {!user && (
                <button
                  type="button"
                  onClick={() =>
                    onOpenAuth('Sign in to save messages directly in the database and track replies.')
                  }
                  className="text-xs font-semibold hover:underline"
                  style={{ color: 'var(--link)' }}
                >
                  Sign in to track reply status
                </button>
              )}
            </div>

            <form
              onSubmit={handleSubmit}
              className="glass-surface space-y-4 rounded-[30px] p-6 sm:p-8"
              noValidate
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="c-name" className="mb-1 block text-xs font-semibold">
                    Name *
                  </label>
                  <input
                    id="c-name"
                    required
                    maxLength={LIMITS.INQ_NAME_MAX}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="min-h-[44px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-solid)] px-3.5 text-sm text-[var(--ink)]"
                  />
                </div>
                <div>
                  <label htmlFor="c-email" className="mb-1 block text-xs font-semibold">
                    Email *
                  </label>
                  <input
                    id="c-email"
                    type="email"
                    required
                    maxLength={160}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="min-h-[44px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-solid)] px-3.5 text-sm text-[var(--ink)]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="c-org" className="mb-1 block text-xs font-semibold">
                  School or company (optional)
                </label>
                <input
                  id="c-org"
                  maxLength={LIMITS.INQ_COMPANY_MAX}
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Optional"
                  className="min-h-[44px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-solid)] px-3.5 text-sm text-[var(--ink)]"
                />
              </div>

              <fieldset>
                <legend className="mb-2 text-xs font-semibold">What do you need?</legend>
                <div className="flex flex-wrap gap-2">
                  {SERVICE_CHOICES.map((label) => {
                    const active = selectedServices.includes(label);
                    return (
                      <button
                        key={label}
                        type="button"
                        aria-pressed={active}
                        onClick={() => toggleService(label)}
                        className={`min-h-[36px] rounded-full border px-3.5 text-xs font-semibold transition ${
                          active
                            ? 'border-[var(--violet)] bg-[var(--violet)] text-white'
                            : 'border-[var(--line)] bg-[var(--surface-solid)] text-[var(--ink)] hover:border-[var(--line-strong)]'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <div>
                <label htmlFor="c-budget" className="mb-1 block text-xs font-semibold">
                  Budget range
                </label>
                <select
                  id="c-budget"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="min-h-[44px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-solid)] px-3.5 text-sm text-[var(--ink)]"
                >
                  {BUDGET_CHOICES.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="c-msg" className="mb-1 block text-xs font-semibold">
                  Project details *
                </label>
                <textarea
                  id="c-msg"
                  required
                  rows={5}
                  maxLength={LIMITS.INQ_MESSAGE_MAX}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="What are you building, and when do you need it?"
                  className="w-full rounded-xl border border-[var(--line)] bg-[var(--surface-solid)] p-3.5 text-sm text-[var(--ink)]"
                />
              </div>

              {error && (
                <p className="rounded-xl border border-rose-400/40 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-600 dark:text-rose-300">
                  {error}
                </p>
              )}

              {sentToDb && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/10 px-4 py-3 text-xs text-emerald-700 dark:text-emerald-300">
                  <span>Saved successfully. I&apos;ll reply as soon as I can.</span>
                  <button
                    type="button"
                    onClick={() => onNavigate('#/account')}
                    className="font-semibold underline"
                  >
                    View in account
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="submit"
                  disabled={sending}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-6 text-sm font-semibold text-white transition hover:opacity-92 disabled:opacity-50"
                  style={{ background: 'var(--coral)' }}
                >
                  <Send className="h-4 w-4" />
                  {sending ? 'Sending...' : user ? 'Send & save message' : 'Send via email app'}
                </button>
                {user && (
                  <button
                    type="button"
                    onClick={openMailto}
                    className="text-xs font-semibold text-[var(--soft)] hover:text-[var(--ink)]"
                  >
                    Or open email app
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Call slot booking & direct info */}
          <div>
            <h2 className="font-display text-2xl font-bold text-[var(--ink)]">
              Request a call time
            </h2>
            <p className="mt-1.5 text-sm text-[var(--soft)]">
              Times shown for your timezone: <strong className="text-[var(--ink)]">{tzName}</strong>
            </p>

            <div className="glass-surface mt-4 rounded-[30px] p-6 sm:p-8">
              <p className="mb-3 flex items-center gap-2 text-xs font-semibold text-[var(--ink)]">
                <Calendar className="h-3.5 w-3.5 text-[var(--violet)]" /> 1. Choose a weekday
              </p>
              <div className="grid grid-cols-5 gap-2">
                {weekdays.map((d) => {
                  const iso = d.toISOString();
                  const active = chosenDayIso === iso;
                  return (
                    <button
                      key={iso}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setChosenDayIso(iso);
                        setChosenSlot('');
                      }}
                      className={`rounded-xl border px-2 py-2.5 text-center text-xs font-semibold transition ${
                        active
                          ? 'border-[var(--violet)] bg-[var(--violet)] text-white'
                          : 'border-[var(--line)] bg-[var(--surface-solid)] text-[var(--ink)] hover:border-[var(--line-strong)]'
                      }`}
                    >
                      <span className="block text-[10px] opacity-75">
                        {d.toLocaleDateString([], { weekday: 'short' })}
                      </span>
                      <span className="font-mono text-sm tabular-nums">{d.getDate()}</span>
                    </button>
                  );
                })}
              </div>

              <p className="mb-3 mt-6 flex items-center gap-2 text-xs font-semibold text-[var(--ink)]">
                <Clock className="h-3.5 w-3.5 text-[var(--coral)]" /> 2. Choose a time
              </p>
              {!chosenDayIso ? (
                <p className="text-xs text-[var(--soft)]">Select a day above first.</p>
              ) : (
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                  {CALL_SLOTS.map((slot) => {
                    const active = chosenSlot === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setChosenSlot(slot)}
                        className={`min-h-[40px] rounded-xl border font-mono text-xs font-semibold tabular-nums transition ${
                          active
                            ? 'border-[var(--coral)] bg-[var(--coral)] text-white'
                            : 'border-[var(--line)] bg-[var(--surface-solid)] text-[var(--ink)] hover:border-[var(--line-strong)]'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              )}

              <button
                type="button"
                disabled={!slotLabel || booking}
                onClick={handleBookCall}
                className="mt-6 min-h-[44px] w-full rounded-full bg-[var(--ink)] px-5 text-xs font-semibold text-[var(--bg)] transition hover:opacity-90 disabled:opacity-40"
              >
                {booking
                  ? 'Saving request...'
                  : slotLabel
                    ? `Request ${chosenDayObj?.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' })} at ${chosenSlot}`
                    : 'Choose a day and time'}
              </button>
            </div>

            <div className="mt-5 grid gap-3">
              <div className="glass-surface flex items-center justify-between gap-3 rounded-2xl p-4 text-sm">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-[#06281f]"
                    style={{ background: 'var(--mint)' }}
                  >
                    <Mail className="h-4 w-4" />
                  </span>
                  <span className="truncate font-medium text-[var(--ink)]">{OWNER_INFO.email}</span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-full border border-[var(--line)] px-3 text-xs font-semibold text-[var(--ink)]"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
              <div className="glass-surface flex items-center gap-3 rounded-2xl p-4 text-sm">
                <span
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white"
                  style={{ background: 'var(--violet)' }}
                >
                  <MapPin className="h-4 w-4" />
                </span>
                <span className="text-[var(--ink)]">
                  {OWNER_INFO.location} · {OWNER_INFO.school}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
