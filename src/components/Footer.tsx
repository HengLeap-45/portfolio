import { useEffect, useState } from 'react';
import { Check, Copy, Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { OWNER_INFO } from '../data/portfolioData';

interface FooterProps {
  onNavigate: (hash: string) => void;
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void;
}

function formatLocalClock(): string {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function Footer({ onNavigate, onNotify }: FooterProps) {
  const { user, isAdmin } = useAuth();
  const [clock, setClock] = useState(formatLocalClock);
  const [email, setEmail] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setClock(formatLocalClock());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(OWNER_INFO.email);
      setCopied(true);
      onNotify('Email copied to clipboard.', 'success');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify(`Email: ${OWNER_INFO.email}`);
    }
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes('@')) {
      onNotify('Please enter a valid email address.', 'error');
      return;
    }
    window.location.href = `mailto:${OWNER_INFO.email}?subject=${encodeURIComponent(
      'Subscribe to learning notes',
    )}&body=${encodeURIComponent(`Hi Leapheng, please add me to your notes list: ${trimmed}`)}`;
    setEmail('');
    onNotify('Opening your email app to confirm subscription.');
  };

  const navLink = (label: string, href: string) => (
    <a
      href={href}
      onClick={(e) => {
        e.preventDefault();
        onNavigate(href);
      }}
      className="text-sm text-[var(--soft)] no-underline transition hover:text-[var(--ink)]"
    >
      {label}
    </a>
  );

  return (
    <footer className="no-print border-t border-[var(--line)] bg-[var(--bg-glass)] backdrop-blur-md">
      <div className="mx-auto max-w-[1160px] px-5 py-12 sm:px-6 sm:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.3fr_.7fr_.7fr_1.1fr]">
          <div>
            <p className="font-display text-xl font-extrabold tracking-tight text-[var(--ink)]">
              {OWNER_INFO.name}
            </p>
            <p className="mt-3 max-w-[34ch] text-sm leading-relaxed text-[var(--soft)]">
              {OWNER_INFO.role} in {OWNER_INFO.location}. Focused on clean layouts, responsive CSS,
              and thoughtful user experience.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2.5 text-sm">
              <span className="font-medium text-[var(--ink)]">{OWNER_INFO.email}</span>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[var(--line)] px-3 text-xs font-semibold text-[var(--ink)] transition hover:border-[var(--line-strong)]"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <p className="font-display text-sm font-bold text-[var(--ink)]">Explore</p>
            {navLink('Home', '#/home')}
            {navLink('Work & previews', '#/work')}
            {navLink('Certificates', '#/certificates')}
            {navLink('Services', '#/services')}
          </div>

          <div className="flex flex-col gap-2.5">
            <p className="font-display text-sm font-bold text-[var(--ink)]">More</p>
            {navLink('About me', '#/about')}
            {navLink('Pricing & guide', '#/pricing')}
            {navLink('Learning notes', '#/blog')}
            {navLink('Contact', '#/contact')}
            {user && navLink('My account', '#/account')}
            {isAdmin && navLink('Owner dashboard', '#/admin')}
          </div>

          <div>
            <p className="font-display text-sm font-bold text-[var(--ink)]">Get new notes</p>
            <p className="mt-2 text-sm text-[var(--soft)]">
              Short updates on web design, Tailwind CSS, and new projects.
            </p>
            <form onSubmit={handleSubscribe} className="mt-4 flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                aria-label="Email address for learning notes"
                className="min-h-[42px] min-w-0 flex-1 rounded-full border border-[var(--line)] bg-[var(--surface-solid)] px-4 text-sm text-[var(--ink)] placeholder:text-[var(--soft)]"
              />
              <button
                type="submit"
                aria-label="Subscribe"
                className="grid h-[42px] w-[42px] shrink-0 place-items-center rounded-full bg-[var(--ink)] text-[var(--bg)] transition hover:opacity-90"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--line)] pt-6 text-xs text-[var(--soft)]">
          <p>© 2026 {OWNER_INFO.name} · {OWNER_INFO.school}</p>
          <p className="font-mono tabular-nums">
            Local time {clock} · Shortcuts: / search · T theme · P palette
          </p>
        </div>
      </div>
    </footer>
  );
}
