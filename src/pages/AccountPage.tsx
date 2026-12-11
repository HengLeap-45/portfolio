import { useCallback, useEffect, useState } from 'react';
import { Archive, Bookmark, LogIn, LogOut, Shield } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  archiveOwnInquiry,
  listMyInquiries,
  updateOwnProfile,
} from '../services/firestoreService';
import { InquiryItem, LIMITS, ProjectItem } from '../types';

interface AccountPageProps {
  projects: ProjectItem[];
  onNavigate: (hash: string) => void;
  onOpenAuth: () => void;
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void;
}

export function AccountPage({
  projects,
  onNavigate,
  onOpenAuth,
  onNotify,
}: AccountPageProps) {
  const { user, profile, isAdmin, authReady, savedIds, toggleSaveProject, refreshProfile, logout } =
    useAuth();
  const [displayName, setDisplayName] = useState('');
  const [headline, setHeadline] = useState('');
  const [organization, setOrganization] = useState('');
  const [location, setLocation] = useState('');
  const [bio, setBio] = useState('');
  const [saving, setSaving] = useState(false);

  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [loadingInq, setLoadingInq] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setDisplayName(profile.displayName || '');
    setHeadline(profile.headline || '');
    setOrganization(profile.organization || '');
    setLocation(profile.location || '');
    setBio(profile.bio || '');
  }, [profile]);

  const loadInquiries = useCallback(async () => {
    if (!authReady || !user) return;
    setLoadingInq(true);
    try {
      const rows = await listMyInquiries(user.uid);
      setInquiries(rows);
    } catch {
      setInquiries([]);
    } finally {
      setLoadingInq(false);
    }
  }, [authReady, user]);

  useEffect(() => {
    void loadInquiries();
  }, [loadInquiries]);

  if (!authReady) {
    return (
      <section className="mx-auto max-w-[1160px] px-5 py-20 sm:px-6">
        <p className="text-sm text-[var(--soft)]">Checking account status...</p>
      </section>
    );
  }

  if (!user || !profile) {
    return (
      <section className="mx-auto max-w-[540px] px-5 py-24 text-center sm:px-6">
        <div className="glass-surface rounded-[30px] p-9">
          <h1 className="font-display text-3xl font-bold text-[var(--ink)]">Optional account</h1>
          <p className="mt-3 text-sm leading-relaxed text-[var(--soft)]">
            Sign in with Google to save project bookmarks across devices, edit your profile, and
            track your submitted inquiries.
          </p>
          <button
            type="button"
            onClick={onOpenAuth}
            className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--ink)] px-6 text-sm font-semibold text-[var(--bg)]"
          >
            <LogIn className="h-4 w-4" /> Sign in / Create account
          </button>
        </div>
      </section>
    );
  }

  const savedProjects = projects.filter((p) => savedIds.has(p.id));

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) {
      onNotify('Display name cannot be empty.', 'error');
      return;
    }
    setSaving(true);
    try {
      await updateOwnProfile(user.uid, { displayName, headline, organization, location, bio });
      await refreshProfile();
      onNotify('Profile updated.', 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Could not update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleArchive = async (id: string) => {
    try {
      await archiveOwnInquiry(id);
      await loadInquiries();
      onNotify('Inquiry archived.');
    } catch {
      onNotify('Could not archive inquiry.', 'error');
    }
  };

  return (
    <div className="pb-20">
      <section className="pb-8 pt-12 sm:pt-16">
        <div className="mx-auto flex max-w-[1160px] flex-wrap items-end justify-between gap-4 px-5 sm:px-6">
          <div className="flex items-center gap-4">
            {profile.photoURL ? (
              <img
                src={profile.photoURL}
                alt={profile.displayName}
                referrerPolicy="no-referrer"
                className="h-16 w-16 rounded-2xl object-cover"
              />
            ) : (
              <div
                className="font-display grid h-16 w-16 place-items-center rounded-2xl text-2xl font-bold text-white"
                style={{ background: 'var(--accent-grad)' }}
              >
                {profile.displayName.slice(0, 2).toUpperCase()}
              </div>
            )}
            <div>
              <p className="text-xs font-medium text-[var(--soft)]">
                {profile.role === 'admin' ? 'Owner / Admin' : 'Member'} · Status: {profile.status}
              </p>
              <h1 className="font-display text-3xl font-extrabold text-[var(--ink)]">
                {profile.displayName}
              </h1>
              <p className="text-xs text-[var(--soft)]">{profile.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {isAdmin && (
              <button
                type="button"
                onClick={() => onNavigate('#/admin')}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[var(--ink)] px-5 text-xs font-semibold text-[var(--bg)]"
              >
                <Shield className="h-4 w-4" /> Owner dashboard
              </button>
            )}
            <button
              type="button"
              onClick={async () => {
                await logout();
                onNavigate('#/home');
                onNotify('Signed out.');
              }}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[var(--line-strong)] px-4 text-xs font-semibold text-[var(--ink)]"
            >
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          </div>
        </div>
      </section>

      <section>
        <div className="mx-auto grid max-w-[1160px] gap-8 px-5 sm:px-6 lg:grid-cols-[1.05fr_.95fr]">
          {/* Edit profile */}
          <form
            onSubmit={handleSaveProfile}
            className="glass-surface space-y-4 rounded-[28px] p-6 sm:p-8"
          >
            <h2 className="font-display text-2xl font-bold text-[var(--ink)]">Your information</h2>
            {profile.status === 'suspended' && (
              <p className="rounded-xl border border-amber-400/50 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-700 dark:text-amber-300">
                Your account is currently suspended by an administrator and profile editing is
                locked.
              </p>
            )}
            <div>
              <label htmlFor="ac-name" className="mb-1 block text-xs font-semibold">
                Display name
              </label>
              <input
                id="ac-name"
                required
                disabled={profile.status === 'suspended'}
                maxLength={LIMITS.DISPLAY_NAME_MAX}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="min-h-[42px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-solid)] px-3.5 text-sm"
              />
            </div>
            <div>
              <label htmlFor="ac-head" className="mb-1 block text-xs font-semibold">
                Headline / role
              </label>
              <input
                id="ac-head"
                disabled={profile.status === 'suspended'}
                maxLength={LIMITS.HEADLINE_MAX}
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="e.g. Front-end learner, Client"
                className="min-h-[42px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-solid)] px-3.5 text-sm"
              />
            </div>
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label htmlFor="ac-org" className="mb-1 block text-xs font-semibold">
                  School or company
                </label>
                <input
                  id="ac-org"
                  disabled={profile.status === 'suspended'}
                  maxLength={LIMITS.ORG_MAX}
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  className="min-h-[42px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-solid)] px-3.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="ac-loc" className="mb-1 block text-xs font-semibold">
                  Location
                </label>
                <input
                  id="ac-loc"
                  disabled={profile.status === 'suspended'}
                  maxLength={LIMITS.LOCATION_MAX}
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="min-h-[42px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-solid)] px-3.5 text-sm"
                />
              </div>
            </div>
            <div>
              <label htmlFor="ac-bio" className="mb-1 block text-xs font-semibold">
                Short bio
              </label>
              <textarea
                id="ac-bio"
                rows={3}
                disabled={profile.status === 'suspended'}
                maxLength={LIMITS.BIO_MAX}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full rounded-xl border border-[var(--line)] bg-[var(--surface-solid)] p-3.5 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={saving || profile.status === 'suspended'}
              className="min-h-[42px] rounded-full bg-[var(--ink)] px-6 text-xs font-semibold text-[var(--bg)] hover:opacity-90 disabled:opacity-40"
            >
              {saving ? 'Saving...' : 'Save changes'}
            </button>
          </form>

          {/* Saved projects & submitted inquiries */}
          <div className="space-y-6">
            <div className="glass-surface rounded-[28px] p-6 sm:p-7">
              <div className="flex items-center justify-between">
                <h2 className="font-display flex items-center gap-2 text-xl font-bold text-[var(--ink)]">
                  <Bookmark className="h-4 w-4 text-[var(--coral)]" /> Saved projects
                </h2>
                <span className="font-mono text-xs tabular-nums text-[var(--soft)]">
                  {savedProjects.length}
                </span>
              </div>
              {savedProjects.length === 0 ? (
                <p className="mt-3 text-sm text-[var(--soft)]">
                  No saved projects yet. Explore{' '}
                  <button
                    type="button"
                    onClick={() => onNavigate('#/work')}
                    className="font-semibold underline"
                    style={{ color: 'var(--link)' }}
                  >
                    Work & previews
                  </button>{' '}
                  to bookmark favorites.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-[var(--line)]">
                  {savedProjects.map((p) => (
                    <li key={p.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                      <button
                        type="button"
                        onClick={() => onNavigate(`#/work/${p.id}`)}
                        className="truncate font-semibold text-[var(--ink)] hover:underline"
                      >
                        {p.title}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleSaveProject(p.id, p.title)}
                        className="shrink-0 text-xs text-[var(--soft)] hover:text-rose-500"
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="glass-surface rounded-[28px] p-6 sm:p-7">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-bold text-[var(--ink)]">
                  My inquiries & calls
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate('#/contact')}
                  className="text-xs font-semibold hover:underline"
                  style={{ color: 'var(--link)' }}
                >
                  New message
                </button>
              </div>
              {loadingInq ? (
                <p className="mt-3 text-xs text-[var(--soft)]">Loading messages...</p>
              ) : inquiries.length === 0 ? (
                <p className="mt-3 text-sm text-[var(--soft)]">
                  Messages and call requests you submit while signed in appear here.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {inquiries.map((inq) => (
                    <div
                      key={inq.id}
                      className="rounded-2xl bg-[var(--surface-subtle)] p-4 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[var(--ink)]">
                          {inq.kind === 'call' ? 'Call request' : 'Project inquiry'} · {inq.status}
                        </span>
                        {inq.createdAtMs ? (
                          <span className="font-mono text-[11px] tabular-nums text-[var(--soft)]">
                            {new Date(inq.createdAtMs).toLocaleDateString()}
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1.5 leading-relaxed text-[var(--soft)]">{inq.message}</p>
                      {inq.adminNote && (
                        <p className="mt-2 border-t border-[var(--line)] pt-2 text-[var(--ink)]">
                          <strong>Owner note:</strong> {inq.adminNote}
                        </p>
                      )}
                      {inq.status === 'new' && (
                        <button
                          type="button"
                          onClick={() => handleArchive(inq.id)}
                          className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--soft)] hover:text-[var(--ink)]"
                        >
                          <Archive className="h-3 w-3" /> Withdraw / archive
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
