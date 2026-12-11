import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { updateOwnProfile } from '../services/firestoreService';
import { LIMITS } from '../types';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  reason?: string;
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void;
}

function getSignInErrorMessage(error: unknown): string {
  const code =
    error && typeof error === 'object' && 'code' in error && typeof error.code === 'string'
      ? error.code
      : '';

  switch (code) {
    case 'auth/unauthorized-domain':
      return 'This site is not authorized for sign-in. Add localhost or your deployed domain in Firebase Console → Authentication → Settings → Authorized domains.';
    case 'auth/operation-not-allowed':
      return 'Google sign-in is disabled. Enable the Google provider in Firebase Console → Authentication → Sign-in method.';
    case 'auth/popup-blocked':
      return 'Your browser blocked the Google sign-in popup. Allow popups for this site and try again.';
    case 'auth/popup-closed-by-user':
      return 'Sign-in popup was closed. Click the button whenever you are ready.';
    case 'auth/network-request-failed':
      return 'Could not reach Firebase. Check your internet connection and try again.';
    case 'permission-denied':
      return 'Google sign-in completed, but Firebase blocked account setup. Deploy the Firestore rules and confirm this Firebase project is configured correctly.';
    default:
      return 'Could not sign in right now. Check the Firebase Authentication setup and try again.';
  }
}

export function AuthModal({ open, onClose, reason, onNotify }: AuthModalProps) {
  const { signInWithGoogle, authBusy } = useAuth();
  const [error, setError] = useState('');
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) {
      setError((prev) => (prev === '' ? prev : ''));
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const handleGoogle = async () => {
    setError('');
    try {
      const { isNew, displayName } = await signInWithGoogle();
      onClose();
      onNotify(
        isNew ? `Welcome, ${displayName}! Your account is ready.` : `Welcome back, ${displayName}.`,
        'success',
      );
    } catch (err) {
      console.error('Google sign-in failed:', err);
      setError(getSignInErrorMessage(err));
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          key="auth-modal"
          className="no-print fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Sign in or create account"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/55 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.18 }}
            className="relative z-10 w-full max-w-[440px] rounded-[28px] border border-[var(--line)] bg-[var(--surface-solid)] p-7 text-[var(--ink)] shadow-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close sign in dialog"
              className="absolute right-5 top-5 grid h-9 w-9 place-items-center rounded-full border border-[var(--line)] text-[var(--ink)] hover:bg-[var(--surface-subtle)]"
            >
              <X className="h-4 w-4" />
            </button>

            <div
              className="grid h-12 w-12 place-items-center rounded-2xl text-white"
              style={{ background: 'var(--accent-grad)' }}
            >
              <ShieldCheck className="h-6 w-6" />
            </div>

            <h2 className="mt-4 font-display text-2xl font-bold">Sign in or create account</h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--soft)]">
              {reason ||
                'Creating an account is optional. Visitors can browse the full portfolio freely without logging in.'}
            </p>

            <ul className="mt-5 space-y-2 text-sm text-[var(--ink)]">
              {[
                'Sync your bookmarked projects across devices',
                'Send and track project inquiries or call requests',
                'Customize your profile information in one place',
                'Owner account unlocks certificate posting & user manager',
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-xs text-[var(--soft)]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--mint)]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            {error && (
              <p className="mt-4 rounded-xl border border-rose-400/40 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-600 dark:text-rose-300">
                {error}
              </p>
            )}

            <button
              type="button"
              disabled={authBusy}
              onClick={handleGoogle}
              className="mt-6 flex min-h-[46px] w-full items-center justify-center gap-3 rounded-full bg-[var(--ink)] px-5 text-sm font-semibold text-[var(--bg)] transition hover:opacity-90 disabled:opacity-60"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.7-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.8z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.8-5H1.2v3.1C3.2 21.3 7.3 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.2 14.3c-.2-.7-.4-1.5-.4-2.3s.1-1.6.4-2.3V6.6H1.2C.4 8.2 0 10 0 12s.4 3.8 1.2 5.4l4-3.1z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4C17.9 1.2 15.2 0 12 0 7.3 0 3.2 2.7 1.2 6.6l4 3.1c1-2.9 3.7-4.9 6.8-4.9z"
                />
              </svg>
              {authBusy ? 'Connecting...' : 'Continue with Google'}
            </button>

            <button
              type="button"
              onClick={onClose}
              className="mt-3 w-full py-2 text-center text-xs font-medium text-[var(--soft)] hover:text-[var(--ink)]"
            >
              Continue browsing as guest
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

interface OnboardingModalProps {
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void;
}

export function OnboardingModal({ onNotify }: OnboardingModalProps) {
  const { user, profile, needsOnboarding, dismissOnboarding, refreshProfile } = useAuth();
  const [displayName, setDisplayName] = useState('');
  const [headline, setHeadline] = useState('');
  const [organization, setOrganization] = useState('');
  const [location, setLocation] = useState('');
  const [saving, setSaving] = useState(false);

  const profileUid = profile?.uid;
  const profileDisplayName = profile?.displayName || '';
  const profileHeadline = profile?.headline || '';
  const profileOrganization = profile?.organization || '';
  const profileLocation = profile?.location || '';
  const initializedUidRef = useRef<string | null>(null);

  useEffect(() => {
    if (!needsOnboarding || !profileUid) {
      initializedUidRef.current = null;
      return;
    }
    if (initializedUidRef.current === profileUid) return;
    initializedUidRef.current = profileUid;
    setDisplayName(profileDisplayName);
    setHeadline(profileHeadline);
    setOrganization(profileOrganization);
    setLocation(profileLocation);
  }, [
    needsOnboarding,
    profileUid,
    profileDisplayName,
    profileHeadline,
    profileOrganization,
    profileLocation,
  ]);

  if (!needsOnboarding || !user || !profile) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    setSaving(true);
    try {
      await updateOwnProfile(user.uid, {
        displayName,
        headline,
        organization,
        location,
        bio: profile.bio || '',
      });
      await refreshProfile();
      dismissOnboarding();
      onNotify('Profile details saved.', 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Could not save profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Complete your profile"
    >
      <div className="absolute inset-0 bg-black/55 backdrop-blur-xs" onClick={dismissOnboarding} />
      <div className="relative z-10 w-full max-w-[460px] rounded-[28px] border border-[var(--line)] bg-[var(--surface-solid)] p-7 text-[var(--ink)] shadow-2xl">
        <h2 className="font-display text-2xl font-bold">Complete your profile</h2>
        <p className="mt-1.5 text-sm text-[var(--soft)]">
          Add optional details so your account is ready whenever you leave a message.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          <div>
            <label htmlFor="ob-name" className="mb-1 block text-xs font-semibold">
              Display name
            </label>
            <input
              id="ob-name"
              required
              maxLength={LIMITS.DISPLAY_NAME_MAX}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="min-h-[42px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] px-3.5 text-sm"
            />
          </div>
          <div>
            <label htmlFor="ob-role" className="mb-1 block text-xs font-semibold">
              Role or title (optional)
            </label>
            <input
              id="ob-role"
              maxLength={LIMITS.HEADLINE_MAX}
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="e.g. Student, Designer, Founder"
              className="min-h-[42px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] px-3.5 text-sm"
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="ob-org" className="mb-1 block text-xs font-semibold">
                School or company
              </label>
              <input
                id="ob-org"
                maxLength={LIMITS.ORG_MAX}
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="Optional"
                className="min-h-[42px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] px-3.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="ob-loc" className="mb-1 block text-xs font-semibold">
                City
              </label>
              <input
                id="ob-loc"
                maxLength={LIMITS.LOCATION_MAX}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Phnom Penh"
                className="min-h-[42px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] px-3.5 text-sm"
              />
            </div>
          </div>
          <div className="flex items-center justify-end gap-2 pt-3">
            <button
              type="button"
              onClick={dismissOnboarding}
              className="min-h-[40px] rounded-full px-4 text-xs font-semibold text-[var(--soft)] hover:text-[var(--ink)]"
            >
              Skip for now
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-[40px] rounded-full bg-[var(--ink)] px-5 text-xs font-semibold text-[var(--bg)] hover:opacity-90 disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save profile'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
