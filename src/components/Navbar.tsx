import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Menu, Search, Settings, Shield, User as UserIcon, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { OWNER_INFO } from '../data/portfolioData';
import { RoutePage } from '../types';

interface NavbarProps {
  currentPage: RoutePage;
  onNavigate: (hash: string) => void;
  onOpenSettings: () => void;
  onOpenSearch: () => void;
  onOpenAuth: () => void;
}

const PRIMARY_LINKS: { id: RoutePage; label: string; href: string }[] = [
  { id: 'work', label: 'Work', href: '#/work' },
  { id: 'certificates', label: 'Certificates', href: '#/certificates' },
  { id: 'services', label: 'Services', href: '#/services' },
  { id: 'about', label: 'About', href: '#/about' },
  { id: 'contact', label: 'Contact', href: '#/contact' },
];

const EXTRA_MOBILE_LINKS: { id: RoutePage; label: string; href: string }[] = [
  { id: 'home', label: 'Home', href: '#/home' },
  { id: 'pricing', label: 'Pricing', href: '#/pricing' },
  { id: 'blog', label: 'Notes', href: '#/blog' },
];

export function Navbar({
  currentPage,
  onNavigate,
  onOpenSettings,
  onOpenSearch,
  onOpenAuth,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, profile, isAdmin, authReady } = useAuth();

  const go = (href: string) => {
    setMobileOpen(false);
    onNavigate(href);
  };

  const firstName = (profile?.displayName || user?.displayName || 'Account').split(' ')[0];

  return (
    <>
      <header className="glass-bar no-print sticky top-0 z-40 h-16">
        <div className="mx-auto flex h-full max-w-[1160px] items-center justify-between gap-8 px-5 sm:px-6">
          {/* Zone 1: Single-line brand wordmark */}
          <a
            href="#/home"
            onClick={(e) => {
              e.preventDefault();
              go('#/home');
            }}
            className="font-display shrink-0 whitespace-nowrap text-lg font-extrabold tracking-tight text-[var(--ink)] no-underline transition hover:opacity-80"
          >
            {OWNER_INFO.name}
          </a>

          {/* Zone 2: Clean typographic navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 md:flex"
          >
            {PRIMARY_LINKS.map((link) => {
              const active = currentPage === link.id;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  aria-current={active ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    go(link.href);
                  }}
                  className={`relative shrink-0 whitespace-nowrap py-1 text-sm font-medium no-underline transition-colors ${
                    active
                      ? 'font-semibold text-[var(--ink)]'
                      : 'text-[var(--soft)] hover:text-[var(--ink)]'
                  }`}
                >
                  {link.label}
                  {active && (
                    <motion.span
                      layoutId="nav-active-underline"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full"
                      style={{ background: 'var(--accent-grad)' }}
                    />
                  )}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Compact utility & account trigger */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search site"
              title="Search (/)"
              className="hidden h-10 w-10 shrink-0 place-items-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] transition hover:border-[var(--line-strong)] sm:grid"
            >
              <Search className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              aria-label="Open settings menu"
              title="Settings & dark mode"
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] transition hover:border-[var(--line-strong)]"
            >
              <Settings className="h-4 w-4" />
            </button>

            {authReady && user ? (
              <button
                type="button"
                onClick={() => go(isAdmin ? '#/admin' : '#/account')}
                className="hidden min-h-[40px] max-w-[148px] shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-[var(--ink)] px-3.5 py-1.5 text-xs font-semibold text-[var(--bg)] transition hover:opacity-90 md:inline-flex"
              >
                {profile?.photoURL ? (
                  <img
                    src={profile.photoURL}
                    alt=""
                    referrerPolicy="no-referrer"
                    className="h-5 w-5 shrink-0 rounded-full object-cover"
                  />
                ) : isAdmin ? (
                  <Shield className="h-3.5 w-3.5 shrink-0" />
                ) : (
                  <UserIcon className="h-3.5 w-3.5 shrink-0" />
                )}
                <span className="truncate">{isAdmin ? 'Manage' : firstName}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAuth}
                className="hidden min-h-[40px] shrink-0 items-center whitespace-nowrap rounded-full bg-[var(--ink)] px-4 py-2 text-xs font-semibold text-[var(--bg)] transition hover:opacity-90 md:inline-flex"
              >
                Sign in
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[var(--line)] bg-[var(--surface)] text-[var(--ink)] md:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            key="mobile-nav-drawer"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.18 }}
            className="glass-surface no-print fixed inset-x-4 top-20 z-40 rounded-3xl p-5 md:hidden"
          >
            <nav aria-label="Mobile navigation" className="grid gap-1">
              {[EXTRA_MOBILE_LINKS[0], ...PRIMARY_LINKS, ...EXTRA_MOBILE_LINKS.slice(1)].map(
                (link) => {
                  const active = currentPage === link.id;
                  return (
                    <a
                      key={link.id}
                      href={link.href}
                      onClick={(e) => {
                        e.preventDefault();
                        go(link.href);
                      }}
                      className={`flex min-h-[44px] items-center justify-between rounded-xl px-3.5 text-sm font-semibold no-underline transition ${
                        active
                          ? 'bg-[var(--ink)] text-[var(--bg)]'
                          : 'text-[var(--ink)] hover:bg-[var(--surface-subtle)]'
                      }`}
                    >
                      <span>{link.label}</span>
                    </a>
                  );
                },
              )}
            </nav>

            <div className="mt-4 flex flex-wrap gap-2 border-t border-[var(--line)] pt-4">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenSearch();
                }}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full border border-[var(--line)] px-4 text-sm font-semibold text-[var(--ink)]"
              >
                <Search className="h-4 w-4" /> Search
              </button>
              {user ? (
                <>
                  <button
                    type="button"
                    onClick={() => go('#/account')}
                    className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full border border-[var(--line)] px-4 text-sm font-semibold text-[var(--ink)]"
                  >
                    Account
                  </button>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => go('#/admin')}
                      className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full bg-[var(--ink)] px-4 text-sm font-semibold text-[var(--bg)]"
                    >
                      <Shield className="h-4 w-4" /> Owner dashboard
                    </button>
                  )}
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenAuth();
                  }}
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center rounded-full bg-[var(--ink)] px-4 text-sm font-semibold text-[var(--bg)]"
                >
                  Sign in
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
