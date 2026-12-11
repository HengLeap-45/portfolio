import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bookmark,
  LogIn,
  LogOut,
  Minus,
  Monitor,
  Moon,
  Orbit,
  Plus,
  Printer,
  RotateCcw,
  Share2,
  Shield,
  Sun,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { PALETTE_OPTIONS } from '../data/portfolioData';
import { ProjectItem, ThemeMode } from '../types';

interface SettingsDrawerProps {
  open: boolean;
  onClose: () => void;
  projects: ProjectItem[];
  onNavigate: (hash: string) => void;
  onOpenAuth: () => void;
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void;
}

export function SettingsDrawer({
  open,
  onClose,
  projects,
  onNavigate,
  onOpenAuth,
  onNotify,
}: SettingsDrawerProps) {
  const {
    themeMode,
    resolvedTheme,
    palette,
    fontScale,
    spaceBgEnabled,
    setThemeMode,
    toggleDarkMode,
    setPalette,
    increaseFont,
    decreaseFont,
    resetFont,
    setSpaceBgEnabled,
  } = useTheme();
  const { user, profile, isAdmin, savedIds, logout } = useAuth();

  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const savedProjects = projects.filter((p) => savedIds.has(p.id));
  const isDark = resolvedTheme === 'dark';

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: document.title, url: window.location.href });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        onNotify('Page link copied to clipboard.', 'success');
      }
    } catch {
      // Share cancelled
    }
  };

  const handleLogout = async () => {
    await logout();
    onClose();
    onNotify('Signed out.');
  };

  const modeChoices: { id: ThemeMode; label: string; icon: typeof Sun }[] = [
    { id: 'light', label: 'Light', icon: Sun },
    { id: 'dark', label: 'Dark', icon: Moon },
    { id: 'system', label: 'Auto', icon: Monitor },
  ];

  return (
    <AnimatePresence>
      {open && (
        <div
          key="settings-drawer"
          className="no-print fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Settings menu"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/45 backdrop-blur-xs"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            className="relative z-10 flex h-full w-full max-w-[380px] flex-col overflow-y-auto border-l border-[var(--line)] bg-[var(--surface-solid)] text-[var(--ink)] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--line)] px-6 py-5">
              <div>
                <h2 className="font-display text-xl font-bold">Settings</h2>
                <p className="text-xs text-[var(--soft)]">Appearance, reading comfort & account</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close settings"
                className="grid h-10 w-10 place-items-center rounded-full border border-[var(--line)] text-[var(--ink)] transition hover:bg-[var(--surface-subtle)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-1 flex-col gap-7 p-6">
              {/* Dark mode quick toggle */}
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-[var(--ink)]">Dark mode</p>
                    <p className="text-xs text-[var(--soft)]">
                      {isDark ? 'Deep space canvas active' : 'Bright studio canvas active'}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={isDark}
                    aria-label="Toggle dark mode"
                    onClick={toggleDarkMode}
                    className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                      isDark ? 'bg-[var(--violet)]' : 'bg-[var(--line-strong)]'
                    }`}
                  >
                    <motion.span
                      initial={false}
                      animate={{ x: isDark ? 24 : 4 }}
                      transition={{ type: 'spring', stiffness: 520, damping: 32 }}
                      className="inline-block h-5 w-5 rounded-full bg-white shadow-sm"
                    />
                  </button>
                </div>

                {/* Segmented Light / Dark / Auto selector */}
                <div className="grid grid-cols-3 gap-1 rounded-xl bg-[var(--surface-subtle)] p-1">
                  {modeChoices.map(({ id, label, icon: Icon }) => {
                    const active = themeMode === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setThemeMode(id)}
                        className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition ${
                          active
                            ? 'bg-[var(--surface-solid)] text-[var(--ink)] shadow-sm'
                            : 'text-[var(--soft)] hover:text-[var(--ink)]'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {label}
                      </button>
                    );
                  })}
                </div>

                {/* 3D Solar System backdrop switch */}
                <div className="flex items-center justify-between gap-4 pt-1">
                  <div className="flex items-center gap-2.5">
                    <Orbit className="h-4 w-4 text-[var(--violet)]" />
                    <div>
                      <p className="text-sm font-medium text-[var(--ink)]">3D Solar System</p>
                      <p className="text-xs text-[var(--soft)]">Animated orbits in dark mode</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={spaceBgEnabled}
                    aria-label="Toggle 3D Solar System background"
                    onClick={() => setSpaceBgEnabled(!spaceBgEnabled)}
                    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                      spaceBgEnabled ? 'bg-[var(--mint)]' : 'bg-[var(--line-strong)]'
                    }`}
                  >
                    <motion.span
                      initial={false}
                      animate={{ x: spaceBgEnabled ? 24 : 4 }}
                      transition={{ type: 'spring', stiffness: 520, damping: 32 }}
                      className="inline-block h-4 w-4 rounded-full bg-white shadow-sm"
                    />
                  </button>
                </div>
              </div>

              <hr className="border-[var(--line)]" />

              {/* Color palette picker */}
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-sm font-semibold text-[var(--ink)]">Color palette</p>
                  <span className="font-mono text-[11px] text-[var(--soft)]">Key: P</span>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {PALETTE_OPTIONS.map((opt) => {
                    const active = palette === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setPalette(opt.id);
                          onNotify(`Palette switched to ${opt.label}.`);
                        }}
                        className={`flex flex-col gap-2 rounded-2xl border p-3 text-left transition ${
                          active
                            ? 'border-[var(--ink)] bg-[var(--surface-subtle)]'
                            : 'border-[var(--line)] hover:border-[var(--line-strong)]'
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          {opt.swatches.map((hex) => (
                            <span
                              key={hex}
                              className="h-4 w-4 rounded-full"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                        <span className="text-xs font-semibold text-[var(--ink)]">{opt.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <hr className="border-[var(--line)]" />

              {/* Text size */}
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-sm font-semibold text-[var(--ink)]">Text size</p>
                  <span className="font-mono text-xs tabular-nums text-[var(--soft)]">
                    {fontScale}%
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={decreaseFont}
                    disabled={fontScale <= 85}
                    className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-xl border border-[var(--line)] text-xs font-semibold text-[var(--ink)] transition hover:bg-[var(--surface-subtle)] disabled:opacity-40"
                  >
                    <Minus className="h-3.5 w-3.5" /> Smaller
                  </button>
                  <button
                    type="button"
                    onClick={resetFont}
                    className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-xl border border-[var(--line)] text-xs font-semibold text-[var(--ink)] transition hover:bg-[var(--surface-subtle)]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Reset
                  </button>
                  <button
                    type="button"
                    onClick={increaseFont}
                    disabled={fontScale >= 125}
                    className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-xl border border-[var(--line)] text-xs font-semibold text-[var(--ink)] transition hover:bg-[var(--surface-subtle)] disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" /> Larger
                  </button>
                </div>
              </div>

              <hr className="border-[var(--line)]" />

              {/* Saved projects quick list */}
              <div>
                <div className="mb-2.5 flex items-center justify-between">
                  <p className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--ink)]">
                    <Bookmark className="h-4 w-4 text-[var(--coral)]" />
                    Saved projects
                  </p>
                  <span className="font-mono text-xs tabular-nums text-[var(--soft)]">
                    {savedProjects.length}
                  </span>
                </div>
                {savedProjects.length === 0 ? (
                  <p className="text-xs text-[var(--soft)]">
                    Bookmark any project while browsing to keep it right here.
                  </p>
                ) : (
                  <ul className="space-y-1.5">
                    {savedProjects.map((p) => (
                      <li key={p.id}>
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onNavigate(`#/work/${p.id}`);
                          }}
                          className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium text-[var(--ink)] transition hover:bg-[var(--surface-subtle)]"
                        >
                          <span className="truncate">{p.title}</span>
                          <span className="shrink-0 text-[var(--soft)]">→</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <hr className="border-[var(--line)]" />

              {/* Actions */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleShare}
                  className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-[var(--line)] text-xs font-semibold text-[var(--ink)] transition hover:bg-[var(--surface-subtle)]"
                >
                  <Share2 className="h-3.5 w-3.5" /> Share link
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    window.setTimeout(() => window.print(), 180);
                  }}
                  className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-[var(--line)] text-xs font-semibold text-[var(--ink)] transition hover:bg-[var(--surface-subtle)]"
                >
                  <Printer className="h-3.5 w-3.5" /> Print / PDF
                </button>
              </div>

              {/* Account section */}
              <div className="mt-auto rounded-2xl bg-[var(--surface-subtle)] p-4">
                {user ? (
                  <div className="space-y-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[var(--ink)]">
                        {profile?.displayName || user.displayName}
                      </p>
                      <p className="truncate text-xs text-[var(--soft)]">
                        {user.email} · {isAdmin ? 'Admin' : 'Member'}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onNavigate('#/account');
                        }}
                        className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-full border border-[var(--line-strong)] px-3 text-xs font-semibold text-[var(--ink)]"
                      >
                        <UserIcon className="h-3.5 w-3.5" /> Account
                      </button>
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onNavigate('#/admin');
                          }}
                          className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--ink)] px-3 text-xs font-semibold text-[var(--bg)]"
                        >
                          <Shield className="h-3.5 w-3.5" /> Manage
                        </button>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="inline-flex w-full items-center justify-center gap-1.5 py-1 text-xs font-medium text-[var(--soft)] transition hover:text-[var(--ink)]"
                    >
                      <LogOut className="h-3.5 w-3.5" /> Sign out
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <p className="text-sm font-semibold text-[var(--ink)]">Optional account</p>
                    <p className="text-xs text-[var(--soft)]">
                      Sign in to sync saved projects, track messages, or manage posted certificates.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenAuth();
                      }}
                      className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-full bg-[var(--ink)] px-4 text-xs font-semibold text-[var(--bg)] transition hover:opacity-90"
                    >
                      <LogIn className="h-3.5 w-3.5" /> Sign in / Create account
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
