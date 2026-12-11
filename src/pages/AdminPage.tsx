import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Award,
  Database,
  FolderKanban,
  LogIn,
  Mail,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShieldAlert,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { CertificateFormModal } from '../components/CertificateFormModal';
import { useAuth } from '../context/AuthContext';
import {
  adminDeleteInquiry,
  adminDeleteUser,
  adminUpdateInquiry,
  adminUpdateUser,
  deleteCertificate,
  deleteProject,
  listAllInquiries,
  listAllUsers,
  saveProject,
  saveSiteSettings,
  seedStarterCertificates,
  seedStarterProjects,
} from '../services/firestoreService';
import {
  BOOTSTRAP_ADMIN_EMAIL,
  CertificateItem,
  InquiryItem,
  InquiryStatus,
  LIMITS,
  ProjectAccent,
  ProjectCategory,
  ProjectItem,
  ProjectPreviewKey,
  SiteSettings,
  UserProfile,
  UserRole,
  UserStatus,
} from '../types';

interface AdminPageProps {
  dbCertificates: CertificateItem[];
  dbProjects: ProjectItem[];
  siteSettings: SiteSettings;
  onRefreshPublic: () => Promise<void>;
  onOpenAuth: (reason?: string) => void;
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void;
}

type AdminTab = 'users' | 'certificates' | 'projects' | 'inquiries' | 'settings';

export function AdminPage({
  dbCertificates,
  dbProjects,
  siteSettings,
  onRefreshPublic,
  onOpenAuth,
  onNotify,
}: AdminPageProps) {
  const { user, isAdmin, authReady } = useAuth();
  const [tab, setTab] = useState<AdminTab>('users');

  const [users, setUsers] = useState<UserProfile[]>([]);
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [loading, setLoading] = useState(false);

  // Filters
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState<'all' | UserRole>('all');
  const [userStatusFilter, setUserStatusFilter] = useState<'all' | UserStatus>('all');
  const [inqStatusFilter, setInqStatusFilter] = useState<'all' | InquiryStatus>('all');

  // Modals & inline confirms
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);
  const [confirmDeleteUserId, setConfirmDeleteUserId] = useState<string | null>(null);

  const [certModalOpen, setCertModalOpen] = useState(false);
  const [editingCert, setEditingCert] = useState<CertificateItem | null>(null);
  const [confirmDeleteCertId, setConfirmDeleteCertId] = useState<string | null>(null);

  const [projModalOpen, setProjModalOpen] = useState(false);
  const [editingProj, setEditingProj] = useState<ProjectItem | null>(null);
  const [confirmDeleteProjId, setConfirmDeleteProjId] = useState<string | null>(null);

  const [editingInq, setEditingInq] = useState<InquiryItem | null>(null);
  const [confirmDeleteInqId, setConfirmDeleteInqId] = useState<string | null>(null);

  const [settingsDraft, setSettingsDraft] = useState<SiteSettings>(siteSettings);
  const [savingSettings, setSavingSettings] = useState(false);

  useEffect(() => {
    setSettingsDraft(siteSettings);
  }, [siteSettings]);

  const loadAdminData = useCallback(async () => {
    if (!authReady || !user || !isAdmin) return;
    setLoading(true);
    try {
      const [uRows, iRows] = await Promise.all([listAllUsers(), listAllInquiries()]);
      setUsers(uRows);
      setInquiries(iRows);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Could not load management data.', 'error');
    } finally {
      setLoading(false);
    }
  }, [authReady, user, isAdmin, onNotify]);

  useEffect(() => {
    void loadAdminData();
  }, [loadAdminData]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return users.filter((u) => {
      if (userRoleFilter !== 'all' && u.role !== userRoleFilter) return false;
      if (userStatusFilter !== 'all' && u.status !== userStatusFilter) return false;
      if (q) {
        const hay = `${u.displayName} ${u.email} ${u.organization || ''} ${u.headline || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [users, userSearch, userRoleFilter, userStatusFilter]);

  const filteredInquiries = useMemo(
    () =>
      inquiries.filter((inq) => inqStatusFilter === 'all' || inq.status === inqStatusFilter),
    [inquiries, inqStatusFilter],
  );

  if (!authReady) {
    return (
      <section className="mx-auto max-w-[1160px] px-5 py-20 sm:px-6">
        <p className="text-sm text-[var(--soft)]">Verifying access...</p>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="mx-auto max-w-[540px] px-5 py-24 text-center sm:px-6">
        <div className="glass-surface rounded-[30px] p-9">
          <ShieldAlert className="mx-auto h-9 w-9 text-[var(--violet)]" />
          <h1 className="font-display mt-4 text-3xl font-bold text-[var(--ink)]">
            Owner dashboard
          </h1>
          <p className="mt-2.5 text-sm text-[var(--soft)]">
            Sign in with your administrator Google account ({BOOTSTRAP_ADMIN_EMAIL}) to manage
            users, post certificates, edit projects, and reply to inquiries.
          </p>
          <button
            type="button"
            onClick={() => onOpenAuth('Sign in with your owner account to open the dashboard.')}
            className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--ink)] px-6 text-sm font-semibold text-[var(--bg)]"
          >
            <LogIn className="h-4 w-4" /> Sign in
          </button>
        </div>
      </section>
    );
  }

  if (!isAdmin) {
    return (
      <section className="mx-auto max-w-[540px] px-5 py-24 text-center sm:px-6">
        <div className="glass-surface rounded-[30px] p-9">
          <ShieldAlert className="mx-auto h-9 w-9 text-[var(--coral)]" />
          <h1 className="font-display mt-4 text-3xl font-bold text-[var(--ink)]">
            Administrator access required
          </h1>
          <p className="mt-2.5 text-sm text-[var(--soft)]">
            You are signed in as <strong>{user.email}</strong> (member). Only the portfolio owner or
            promoted admins can manage the database records.
          </p>
        </div>
      </section>
    );
  }

  const activeUsersCount = users.filter((u) => u.status === 'active').length;
  const openInquiriesCount = inquiries.filter((i) => i.status === 'new' || i.status === 'read').length;

  const tabs: { id: AdminTab; label: string; icon: typeof Users; count?: number }[] = [
    { id: 'users', label: 'Users', icon: Users, count: users.length },
    { id: 'certificates', label: 'Certificates', icon: Award, count: dbCertificates.length },
    { id: 'projects', label: 'Projects', icon: FolderKanban, count: dbProjects.length },
    { id: 'inquiries', label: 'Inquiries', icon: Mail, count: openInquiriesCount },
    { id: 'settings', label: 'Site settings', icon: Settings },
  ];

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await saveSiteSettings(settingsDraft);
      await onRefreshPublic();
      onNotify('Site highlights saved.', 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Could not save settings.', 'error');
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <div className="pb-20">
      <section className="pb-8 pt-10 sm:pt-14">
        <div className="mx-auto flex max-w-[1160px] flex-wrap items-end justify-between gap-4 px-5 sm:px-6">
          <div>
            <p className="text-sm font-semibold" style={{ color: 'var(--violet)' }}>
              Management console
            </p>
            <h1 className="font-display mt-1 text-3xl font-extrabold text-[var(--ink)] sm:text-4xl">
              Users & portfolio database
            </h1>
            <p className="mt-2 text-sm text-[var(--soft)]">
              Signed in as {user.email}. Review accounts, publish certificates, curate projects, and
              manage incoming messages.
            </p>
          </div>
          <button
            type="button"
            disabled={loading}
            onClick={async () => {
              await Promise.all([loadAdminData(), onRefreshPublic()]);
              onNotify('Database records refreshed.');
            }}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-4 text-xs font-semibold text-[var(--ink)]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
          </button>
        </div>

        {/* KPI strip */}
        <div className="mx-auto mt-7 grid max-w-[1160px] grid-cols-2 gap-4 px-5 sm:px-6 lg:grid-cols-4">
          {[
            { label: 'Registered users', value: users.length, color: 'var(--violet)' },
            { label: 'Active accounts', value: activeUsersCount, color: 'var(--mint)' },
            { label: 'DB certificates', value: dbCertificates.length, color: 'var(--sky)' },
            { label: 'Open inquiries', value: openInquiriesCount, color: 'var(--coral)' },
          ].map((k) => (
            <div key={k.label} className="glass-surface rounded-2xl p-5">
              <p className="text-xs font-medium text-[var(--soft)]">{k.label}</p>
              <p
                className="font-display mt-1 text-3xl font-extrabold tabular-nums"
                style={{ color: k.color }}
              >
                {k.value}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="mx-auto max-w-[1160px] px-5 sm:px-6">
          {/* Tabs */}
          <div className="mb-6 flex flex-wrap gap-1 rounded-xl bg-[var(--surface-subtle)] p-1 w-fit max-w-full">
            {tabs.map(({ id, label, icon: Icon, count }) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-[var(--ink)] text-[var(--bg)]'
                      : 'text-[var(--soft)] hover:text-[var(--ink)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                  {count !== undefined && (
                    <span className="font-mono text-[11px] tabular-nums opacity-75">{count}</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* USERS TAB */}
          {tab === 'users' && (
            <div className="glass-surface overflow-hidden rounded-[26px]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] p-5">
                <div className="relative min-w-[210px] flex-1 max-w-sm">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--soft)]" />
                  <input
                    type="search"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search name, email, or organization..."
                    className="min-h-[38px] w-full rounded-full border border-[var(--line)] bg-[var(--surface-solid)] pl-9 pr-3.5 text-xs"
                  />
                </div>
                <div className="flex flex-wrap gap-2">
                  <select
                    value={userRoleFilter}
                    onChange={(e) => setUserRoleFilter(e.target.value as 'all' | UserRole)}
                    aria-label="Filter users by role"
                    className="min-h-[38px] rounded-full border border-[var(--line)] bg-[var(--surface-solid)] px-3.5 text-xs"
                  >
                    <option value="all">All roles</option>
                    <option value="member">Member</option>
                    <option value="admin">Admin</option>
                  </select>
                  <select
                    value={userStatusFilter}
                    onChange={(e) => setUserStatusFilter(e.target.value as 'all' | UserStatus)}
                    aria-label="Filter users by status"
                    className="min-h-[38px] rounded-full border border-[var(--line)] bg-[var(--surface-solid)] px-3.5 text-xs"
                  >
                    <option value="all">All statuses</option>
                    <option value="active">Active</option>
                    <option value="suspended">Suspended</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[700px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--line)] text-[var(--soft)]">
                      <th className="px-5 py-3.5 font-semibold">User</th>
                      <th className="px-5 py-3.5 font-semibold">Organization</th>
                      <th className="px-5 py-3.5 font-semibold">Role</th>
                      <th className="px-5 py-3.5 font-semibold">Status</th>
                      <th className="px-5 py-3.5 font-semibold">Joined</th>
                      <th className="px-5 py-3.5 text-right font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--line)]">
                    {filteredUsers.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="px-5 py-10 text-center text-[var(--soft)]">
                          {loading ? 'Loading registered users...' : 'No user records match.'}
                        </td>
                      </tr>
                    ) : (
                      filteredUsers.map((u) => {
                        const isPrimaryOwner = u.email === BOOTSTRAP_ADMIN_EMAIL;
                        return (
                          <tr key={u.uid} className="hover:bg-[var(--surface-subtle)]/60">
                            <td className="px-5 py-3.5">
                              <div className="flex items-center gap-3">
                                {u.photoURL ? (
                                  <img
                                    src={u.photoURL}
                                    alt=""
                                    referrerPolicy="no-referrer"
                                    className="h-8 w-8 shrink-0 rounded-full object-cover"
                                  />
                                ) : (
                                  <span
                                    className="font-display grid h-8 w-8 shrink-0 place-items-center rounded-full text-[11px] font-bold text-white"
                                    style={{ background: 'var(--violet)' }}
                                  >
                                    {u.displayName.slice(0, 2).toUpperCase()}
                                  </span>
                                )}
                                <div className="min-w-0">
                                  <p className="truncate font-semibold text-[var(--ink)]">
                                    {u.displayName}
                                  </p>
                                  <p className="truncate text-[11px] text-[var(--soft)]">
                                    {u.email}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="px-5 py-3.5 text-[var(--soft)]">
                              {u.organization || u.headline || '—'}
                            </td>
                            <td className="px-5 py-3.5 font-medium capitalize text-[var(--ink)]">
                              {isPrimaryOwner ? 'Primary admin' : u.role}
                            </td>
                            <td className="px-5 py-3.5 font-medium capitalize">
                              <span
                                className={
                                  u.status === 'active'
                                    ? 'text-emerald-600 dark:text-emerald-300'
                                    : 'text-rose-600 dark:text-rose-300'
                                }
                              >
                                {u.status}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 font-mono tabular-nums text-[var(--soft)]">
                              {u.createdAtMs ? new Date(u.createdAtMs).toLocaleDateString() : '—'}
                            </td>
                            <td className="px-5 py-3.5 text-right">
                              {confirmDeleteUserId === u.uid ? (
                                <span className="inline-flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      try {
                                        await adminDeleteUser(u);
                                        setConfirmDeleteUserId(null);
                                        await loadAdminData();
                                        onNotify('User record deleted.', 'success');
                                      } catch (err) {
                                        onNotify(
                                          err instanceof Error ? err.message : 'Delete failed.',
                                          'error',
                                        );
                                      }
                                    }}
                                    className="rounded-full bg-rose-600 px-2.5 py-1 font-semibold text-white"
                                  >
                                    Confirm
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteUserId(null)}
                                    className="text-[var(--soft)]"
                                  >
                                    Cancel
                                  </button>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => setEditingUser(u)}
                                    className="inline-flex min-h-[32px] items-center gap-1 rounded-full border border-[var(--line)] px-3 font-semibold text-[var(--ink)] hover:border-[var(--line-strong)]"
                                  >
                                    <Pencil className="h-3 w-3" /> Manage
                                  </button>
                                  {!isPrimaryOwner && (
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteUserId(u.uid)}
                                      aria-label={`Delete ${u.displayName}`}
                                      className="grid h-8 w-8 place-items-center rounded-full border border-[var(--line)] text-rose-600 hover:border-rose-400 dark:text-rose-300"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  )}
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* CERTIFICATES TAB */}
          {tab === 'certificates' && (
            <div className="glass-surface overflow-hidden rounded-[26px]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] p-5">
                <p className="text-sm font-semibold text-[var(--ink)]">
                  Posted certificates in Firestore
                </p>
                <div className="flex flex-wrap gap-2">
                  {dbCertificates.length === 0 && (
                    <button
                      type="button"
                      onClick={async () => {
                        await seedStarterCertificates(user.uid);
                        await onRefreshPublic();
                        onNotify('Starter certificates added to database.', 'success');
                      }}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[var(--line-strong)] px-4 text-xs font-semibold"
                    >
                      <Database className="h-3.5 w-3.5" /> Seed starter 2
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCert(null);
                      setCertModalOpen(true);
                    }}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[var(--ink)] px-4 text-xs font-semibold text-[var(--bg)]"
                  >
                    <Plus className="h-3.5 w-3.5" /> Post certificate
                  </button>
                </div>
              </div>

              {dbCertificates.length === 0 ? (
                <p className="p-8 text-center text-sm text-[var(--soft)]">
                  No certificates stored in the database yet. Starter preview items remain shown on
                  the public page until you seed or post your own.
                </p>
              ) : (
                <div className="divide-y divide-[var(--line)]">
                  {dbCertificates.map((cert) => (
                    <div
                      key={cert.id}
                      className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
                    >
                      <div className="min-w-0">
                        <p className="font-display text-base font-bold text-[var(--ink)]">
                          {cert.title}
                        </p>
                        <p className="text-xs text-[var(--soft)]">
                          {cert.issuer} · {cert.type} · {cert.date} ·{' '}
                          {cert.published ? 'Published' : 'Draft'}
                          {cert.featured ? ' · Featured' : ''}
                          {cert.hasUploadedImage ? ' · Uploaded scan' : ''}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCert(cert);
                            setCertModalOpen(true);
                          }}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-[var(--line)] px-3 font-semibold"
                        >
                          <Pencil className="h-3 w-3" /> Edit
                        </button>
                        {confirmDeleteCertId === cert.id ? (
                          <>
                            <button
                              type="button"
                              onClick={async () => {
                                await deleteCertificate(cert.id);
                                setConfirmDeleteCertId(null);
                                await onRefreshPublic();
                                onNotify('Certificate deleted.', 'success');
                              }}
                              className="rounded-full bg-rose-600 px-3 py-1 font-semibold text-white"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteCertId(null)}
                              className="text-[var(--soft)]"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteCertId(cert.id)}
                            aria-label={`Delete ${cert.title}`}
                            className="grid h-[34px] w-[34px] place-items-center rounded-full border border-[var(--line)] text-rose-600 dark:text-rose-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* PROJECTS TAB */}
          {tab === 'projects' && (
            <div className="glass-surface overflow-hidden rounded-[26px]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] p-5">
                <p className="text-sm font-semibold text-[var(--ink)]">
                  Portfolio projects in Firestore
                </p>
                <div className="flex flex-wrap gap-2">
                  {dbProjects.length === 0 && (
                    <button
                      type="button"
                      onClick={async () => {
                        await seedStarterProjects(user.uid);
                        await onRefreshPublic();
                        onNotify('Starter projects saved to database.', 'success');
                      }}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[var(--line-strong)] px-4 text-xs font-semibold"
                    >
                      <Database className="h-3.5 w-3.5" /> Seed starter 6
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProj(null);
                      setProjModalOpen(true);
                    }}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[var(--ink)] px-4 text-xs font-semibold text-[var(--bg)]"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add project
                  </button>
                </div>
              </div>

              {dbProjects.length === 0 ? (
                <p className="p-8 text-center text-sm text-[var(--soft)]">
                  Built-in portfolio projects are currently shown. Click &ldquo;Seed starter 6&rdquo;
                  to customize them in Firestore, or add a new project directly.
                </p>
              ) : (
                <div className="divide-y divide-[var(--line)]">
                  {dbProjects.map((p) => (
                    <div
                      key={p.id}
                      className="flex flex-wrap items-center justify-between gap-4 px-5 py-4"
                    >
                      <div className="min-w-0">
                        <p className="font-display text-base font-bold text-[var(--ink)]">
                          {p.title}
                        </p>
                        <p className="text-xs text-[var(--soft)]">
                          {p.tag} · {p.year} · {p.stack.join(', ')} ·{' '}
                          {p.published ? 'Published' : 'Draft'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingProj(p);
                            setProjModalOpen(true);
                          }}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-[var(--line)] px-3 font-semibold"
                        >
                          <Pencil className="h-3 w-3" /> Edit
                        </button>
                        {confirmDeleteProjId === p.id ? (
                          <>
                            <button
                              type="button"
                              onClick={async () => {
                                await deleteProject(p.id);
                                setConfirmDeleteProjId(null);
                                await onRefreshPublic();
                                onNotify('Project deleted.', 'success');
                              }}
                              className="rounded-full bg-rose-600 px-3 py-1 font-semibold text-white"
                            >
                              Confirm
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteProjId(null)}
                              className="text-[var(--soft)]"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteProjId(p.id)}
                            aria-label={`Delete ${p.title}`}
                            className="grid h-[34px] w-[34px] place-items-center rounded-full border border-[var(--line)] text-rose-600 dark:text-rose-300"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* INQUIRIES TAB */}
          {tab === 'inquiries' && (
            <div className="glass-surface overflow-hidden rounded-[26px]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] p-5">
                <p className="text-sm font-semibold text-[var(--ink)]">
                  Messages & call requests
                </p>
                <div className="flex flex-wrap gap-1 rounded-lg bg-[var(--surface-subtle)] p-1 text-xs">
                  {(['all', 'new', 'read', 'replied', 'archived'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setInqStatusFilter(st)}
                      className={`rounded-md px-3 py-1 font-semibold capitalize transition ${
                        inqStatusFilter === st
                          ? 'bg-[var(--ink)] text-[var(--bg)]'
                          : 'text-[var(--soft)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              {filteredInquiries.length === 0 ? (
                <p className="p-8 text-center text-sm text-[var(--soft)]">
                  No inquiries in this view yet.
                </p>
              ) : (
                <div className="divide-y divide-[var(--line)]">
                  {filteredInquiries.map((inq) => (
                    <div key={inq.id} className="space-y-2 px-5 py-4 text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-semibold text-[var(--ink)]">
                          {inq.name} ({inq.email}) ·{' '}
                          <span className="capitalize text-[var(--link)]">{inq.status}</span> ·{' '}
                          {inq.budget}
                        </p>
                        <div className="flex items-center gap-2">
                          <a
                            href={`mailto:${inq.email}?subject=${encodeURIComponent(
                              'Re: Your message on Tha Leapheng portfolio',
                            )}`}
                            className="rounded-full border border-[var(--line)] px-3 py-1 font-semibold text-[var(--ink)] no-underline"
                          >
                            Reply email
                          </a>
                          <button
                            type="button"
                            onClick={() => setEditingInq(inq)}
                            className="rounded-full bg-[var(--ink)] px-3 py-1 font-semibold text-[var(--bg)]"
                          >
                            Update status
                          </button>
                          {confirmDeleteInqId === inq.id ? (
                            <button
                              type="button"
                              onClick={async () => {
                                await adminDeleteInquiry(inq.id);
                                setConfirmDeleteInqId(null);
                                await loadAdminData();
                                onNotify('Inquiry deleted.');
                              }}
                              className="rounded-full bg-rose-600 px-3 py-1 font-semibold text-white"
                            >
                              Confirm
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteInqId(inq.id)}
                              aria-label="Delete inquiry"
                              className="grid h-7 w-7 place-items-center rounded-full border border-[var(--line)] text-rose-600 dark:text-rose-300"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-sm leading-relaxed text-[var(--soft)]">{inq.message}</p>
                      {inq.adminNote && (
                        <p className="text-[var(--ink)]">
                          <strong>Saved note:</strong> {inq.adminNote}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SITE SETTINGS TAB */}
          {tab === 'settings' && (
            <form
              onSubmit={handleSaveSettings}
              className="glass-surface max-w-xl space-y-4 rounded-[26px] p-6 sm:p-8"
            >
              <h2 className="font-display text-xl font-bold text-[var(--ink)]">
                Public portfolio highlights
              </h2>
              <div>
                <label htmlFor="ss-avail" className="mb-1 block text-xs font-semibold">
                  Hero availability line
                </label>
                <input
                  id="ss-avail"
                  required
                  maxLength={LIMITS.SETTINGS_AVAIL_MAX}
                  value={settingsDraft.availabilityText}
                  onChange={(e) =>
                    setSettingsDraft((s) => ({ ...s, availabilityText: e.target.value }))
                  }
                  className="min-h-[42px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-solid)] px-3.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="ss-now" className="mb-1 block text-xs font-semibold">
                  &ldquo;Now working on&rdquo; bento headline
                </label>
                <input
                  id="ss-now"
                  required
                  maxLength={LIMITS.SETTINGS_NOW_MAX}
                  value={settingsDraft.nowWorkingOn}
                  onChange={(e) =>
                    setSettingsDraft((s) => ({ ...s, nowWorkingOn: e.target.value }))
                  }
                  className="min-h-[42px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-solid)] px-3.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="ss-photo" className="mb-1 block text-xs font-semibold">
                  Profile portrait HTTPS URL (optional)
                </label>
                <input
                  id="ss-photo"
                  type="url"
                  maxLength={LIMITS.IMAGE_URL_MAX}
                  value={settingsDraft.profilePhotoUrl}
                  onChange={(e) =>
                    setSettingsDraft((s) => ({ ...s, profilePhotoUrl: e.target.value }))
                  }
                  placeholder="Leave blank to show the built-in studio frame"
                  className="min-h-[42px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-solid)] px-3.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="ss-cv" className="mb-1 block text-xs font-semibold">
                  External CV / Resume PDF HTTPS URL (optional)
                </label>
                <input
                  id="ss-cv"
                  type="url"
                  maxLength={LIMITS.URL_MAX}
                  value={settingsDraft.cvUrl}
                  onChange={(e) => setSettingsDraft((s) => ({ ...s, cvUrl: e.target.value }))}
                  placeholder="Leave blank to auto-download generated HTML resume"
                  className="min-h-[42px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-solid)] px-3.5 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={savingSettings}
                className="min-h-[42px] rounded-full bg-[var(--ink)] px-6 text-xs font-semibold text-[var(--bg)]"
              >
                {savingSettings ? 'Saving...' : 'Save site settings'}
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Modals */}
      <CertificateFormModal
        open={certModalOpen}
        editing={editingCert}
        authorUid={user.uid}
        onClose={() => setCertModalOpen(false)}
        onSaved={async (msg) => {
          await onRefreshPublic();
          onNotify(msg, 'success');
        }}
      />

      {editingUser && (
        <UserEditModal
          target={editingUser}
          adminUid={user.uid}
          onClose={() => setEditingUser(null)}
          onSaved={async () => {
            setEditingUser(null);
            await loadAdminData();
            onNotify('User updated.', 'success');
          }}
          onError={(msg) => onNotify(msg, 'error')}
        />
      )}

      {projModalOpen && (
        <ProjectFormModal
          editing={editingProj}
          authorUid={user.uid}
          onClose={() => setProjModalOpen(false)}
          onSaved={async (msg) => {
            setProjModalOpen(false);
            await onRefreshPublic();
            onNotify(msg, 'success');
          }}
        />
      )}

      {editingInq && (
        <InquiryEditModal
          inquiry={editingInq}
          onClose={() => setEditingInq(null)}
          onSaved={async () => {
            setEditingInq(null);
            await loadAdminData();
            onNotify('Inquiry status updated.', 'success');
          }}
          onError={(msg) => onNotify(msg, 'error')}
        />
      )}
    </div>
  );
}

/* ---------- User Management Edit Modal ---------- */
function UserEditModal({
  target,
  adminUid,
  onClose,
  onSaved,
  onError,
}: {
  target: UserProfile;
  adminUid: string;
  onClose: () => void;
  onSaved: () => Promise<void>;
  onError: (msg: string) => void;
}) {
  const isPrimary = target.email === BOOTSTRAP_ADMIN_EMAIL;
  const [displayName, setDisplayName] = useState(target.displayName);
  const [headline, setHeadline] = useState(target.headline || '');
  const [organization, setOrganization] = useState(target.organization || '');
  const [location, setLocation] = useState(target.location || '');
  const [bio, setBio] = useState(target.bio || '');
  const [role, setRole] = useState<UserRole>(target.role);
  const [status, setStatus] = useState<UserStatus>(target.status);
  const [adminNotes, setAdminNotes] = useState(target.adminNotes || '');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminUpdateUser(target, adminUid, {
        displayName,
        headline,
        organization,
        location,
        bio,
        role,
        status,
        adminNotes,
      });
      await onSaved();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Could not update user.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-xs" onClick={onClose} />
      <form
        onSubmit={handleSubmit}
        className="relative z-10 max-h-[90vh] w-full max-w-[500px] space-y-3.5 overflow-y-auto rounded-[28px] border border-[var(--line)] bg-[var(--surface-solid)] p-6 text-[var(--ink)] shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-bold">Manage user</h2>
            <p className="text-xs text-[var(--soft)]">{target.email}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-full border border-[var(--line)]">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold">Display name</label>
          <input required maxLength={LIMITS.DISPLAY_NAME_MAX} value={displayName} onChange={(e) => setDisplayName(e.target.value)} className="min-h-[40px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] px-3 text-sm" />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">Role</label>
            <select disabled={isPrimary} value={role} onChange={(e) => setRole(e.target.value as UserRole)} className="min-h-[40px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] px-3 text-sm disabled:opacity-50">
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Status</label>
            <select disabled={isPrimary} value={status} onChange={(e) => setStatus(e.target.value as UserStatus)} className="min-h-[40px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] px-3 text-sm disabled:opacity-50">
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">Headline</label>
            <input maxLength={LIMITS.HEADLINE_MAX} value={headline} onChange={(e) => setHeadline(e.target.value)} className="min-h-[40px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] px-3 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Organization</label>
            <input maxLength={LIMITS.ORG_MAX} value={organization} onChange={(e) => setOrganization(e.target.value)} className="min-h-[40px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] px-3 text-sm" />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">Location</label>
          <input maxLength={LIMITS.LOCATION_MAX} value={location} onChange={(e) => setLocation(e.target.value)} className="min-h-[40px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] px-3 text-sm" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">Bio</label>
          <textarea rows={2} maxLength={LIMITS.BIO_MAX} value={bio} onChange={(e) => setBio(e.target.value)} className="w-full rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] p-3 text-sm" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">Private admin notes</label>
          <textarea rows={2} maxLength={LIMITS.ADMIN_NOTES_MAX} value={adminNotes} onChange={(e) => setAdminNotes(e.target.value)} placeholder="Internal note visible only to owner/admin" className="w-full rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] p-3 text-sm" />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="min-h-[40px] rounded-full border border-[var(--line)] px-4 text-xs font-semibold">Cancel</button>
          <button type="submit" disabled={saving} className="min-h-[40px] rounded-full bg-[var(--ink)] px-5 text-xs font-semibold text-[var(--bg)]">
            {saving ? 'Saving...' : 'Save user'}
          </button>
        </div>
      </form>
    </div>
  );
}

/* ---------- Project Add/Edit Modal ---------- */
function ProjectFormModal({
  editing,
  authorUid,
  onClose,
  onSaved,
}: {
  editing: ProjectItem | null;
  authorUid: string;
  onClose: () => void;
  onSaved: (msg: string) => Promise<void>;
}) {
  const isEdit = Boolean(editing && editing.source === 'db');
  const [title, setTitle] = useState(editing?.title || '');
  const [cat, setCat] = useState<ProjectCategory>(editing?.cat || 'web');
  const [year, setYear] = useState(editing?.year || 2026);
  const [tag, setTag] = useState(editing?.tag || 'Web design');
  const [accent, setAccent] = useState<ProjectAccent>(editing?.accent || 'ocean');
  const [previewKey, setPreviewKey] = useState<ProjectPreviewKey>(editing?.previewKey || 'responsive');
  const [stackText, setStackText] = useState(editing?.stack.join(', ') || 'HTML, CSS, Tailwind CSS');
  const [summary, setSummary] = useState(editing?.summary || '');
  const [challenge, setChallenge] = useState(editing?.challenge || '');
  const [approach, setApproach] = useState(editing?.approach || '');
  const [result, setResult] = useState(editing?.result || '');
  const [demoUrl, setDemoUrl] = useState(editing?.demoUrl || '');
  const [repoUrl, setRepoUrl] = useState(editing?.repoUrl || '');
  const [coverUrl, setCoverUrl] = useState(editing?.coverUrl || '');
  const [featured, setFeatured] = useState(editing?.featured ?? false);
  const [published, setPublished] = useState(editing?.published ?? true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      await saveProject(
        {
          id: isEdit ? editing?.id : undefined,
          title,
          cat,
          year: Number(year),
          tag,
          accent,
          previewKey,
          stack: stackText.split(',').map((s) => s.trim()).filter(Boolean),
          summary,
          challenge,
          approach,
          result,
          demoUrl,
          repoUrl,
          coverUrl,
          stat1Value: editing?.stat1Value || String(year),
          stat1Label: editing?.stat1Label || 'Year built',
          stat2Value: editing?.stat2Value || tag,
          stat2Label: editing?.stat2Label || 'Focus',
          stat3Value: editing?.stat3Value || 'Responsive',
          stat3Label: editing?.stat3Label || 'Layout',
          featured,
          published,
        },
        authorUid,
        isEdit,
      );
      await onSaved(isEdit ? 'Project updated.' : 'Project added.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save project.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-xs" onClick={onClose} />
      <form
        onSubmit={handleSubmit}
        className="relative z-10 max-h-[90vh] w-full max-w-[640px] space-y-3.5 overflow-y-auto rounded-[28px] border border-[var(--line)] bg-[var(--surface-solid)] p-6 text-[var(--ink)] shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">{isEdit ? 'Edit project' : 'Add project'}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-full border border-[var(--line)]">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold">Title *</label>
            <input required minLength={2} maxLength={LIMITS.PROJ_TITLE_MAX} value={title} onChange={(e) => setTitle(e.target.value)} className="min-h-[40px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] px-3 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Short tag *</label>
            <input required minLength={2} maxLength={LIMITS.PROJ_TAG_MAX} value={tag} onChange={(e) => setTag(e.target.value)} className="min-h-[40px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] px-3 text-sm" />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-semibold">Category</label>
            <select value={cat} onChange={(e) => setCat(e.target.value as ProjectCategory)} className="min-h-[40px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] px-2.5 text-xs">
              <option value="web">Web</option>
              <option value="design">UI design</option>
              <option value="javascript">JavaScript</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Year</label>
            <input type="number" min={2018} max={2040} value={year} onChange={(e) => setYear(Number(e.target.value))} className="min-h-[40px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] px-3 text-xs font-mono" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Color theme</label>
            <select value={accent} onChange={(e) => setAccent(e.target.value as ProjectAccent)} className="min-h-[40px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] px-2.5 text-xs">
              <option value="ocean">Ocean</option>
              <option value="sunset">Sunset</option>
              <option value="mint">Mint</option>
              <option value="violet">Violet</option>
              <option value="berry">Berry</option>
              <option value="amber">Amber</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Preview preset</label>
            <select value={previewKey} onChange={(e) => setPreviewKey(e.target.value as ProjectPreviewKey)} className="min-h-[40px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] px-2.5 text-xs">
              <option value="responsive">Responsive grid</option>
              <option value="figma">Figma canvas</option>
              <option value="interactive">JS playground</option>
              <option value="campus">Club landing</option>
              <option value="cafe">Café menu</option>
              <option value="tracker">Task checklist</option>
              <option value="custom">Custom / URL</option>
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold">Tools / stack (comma-separated) *</label>
          <input required value={stackText} onChange={(e) => setStackText(e.target.value)} className="min-h-[40px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] px-3 text-sm" />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">Summary *</label>
          <input required minLength={4} maxLength={LIMITS.PROJ_SUMMARY_MAX} value={summary} onChange={(e) => setSummary(e.target.value)} className="min-h-[40px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] px-3 text-sm" />
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold">Challenge *</label>
            <textarea required rows={3} minLength={4} maxLength={LIMITS.PROJ_CHALLENGE_MAX} value={challenge} onChange={(e) => setChallenge(e.target.value)} className="w-full rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] p-2.5 text-xs" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Approach *</label>
            <textarea required rows={3} minLength={4} maxLength={LIMITS.PROJ_APPROACH_MAX} value={approach} onChange={(e) => setApproach(e.target.value)} className="w-full rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] p-2.5 text-xs" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Result *</label>
            <textarea required rows={3} minLength={4} maxLength={LIMITS.PROJ_RESULT_MAX} value={result} onChange={(e) => setResult(e.target.value)} className="w-full rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] p-2.5 text-xs" />
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold">Live demo URL</label>
            <input type="url" value={demoUrl} onChange={(e) => setDemoUrl(e.target.value)} placeholder="https://..." className="min-h-[38px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] px-3 text-xs" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">GitHub URL</label>
            <input type="url" value={repoUrl} onChange={(e) => setRepoUrl(e.target.value)} placeholder="https://..." className="min-h-[38px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] px-3 text-xs" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Cover image URL</label>
            <input type="url" value={coverUrl} onChange={(e) => setCoverUrl(e.target.value)} placeholder="https://..." className="min-h-[38px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] px-3 text-xs" />
          </div>
        </div>

        <div className="flex flex-wrap gap-6 text-xs pt-1">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} className="h-4 w-4 accent-[var(--violet)]" />
            Published
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} className="h-4 w-4 accent-[var(--violet)]" />
            Featured on Home
          </label>
        </div>

        {error && <p className="text-xs font-medium text-rose-500">{error}</p>}

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="min-h-[40px] rounded-full border border-[var(--line)] px-4 text-xs font-semibold">Cancel</button>
          <button type="submit" disabled={saving} className="min-h-[40px] rounded-full bg-[var(--ink)] px-5 text-xs font-semibold text-[var(--bg)]">
            {saving ? 'Saving...' : isEdit ? 'Save changes' : 'Add project'}
          </button>
        </div>
      </form>
    </div>
  );
}

/* ---------- Inquiry Status Modal ---------- */
function InquiryEditModal({
  inquiry,
  onClose,
  onSaved,
  onError,
}: {
  inquiry: InquiryItem;
  onClose: () => void;
  onSaved: () => Promise<void>;
  onError: (msg: string) => void;
}) {
  const [status, setStatus] = useState<InquiryStatus>(inquiry.status);
  const [note, setNote] = useState(inquiry.adminNote || '');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminUpdateInquiry(inquiry.id, status, note);
      await onSaved();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Could not update inquiry.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="no-print fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-xs" onClick={onClose} />
      <form
        onSubmit={handleSubmit}
        className="relative z-10 w-full max-w-[460px] space-y-4 rounded-[28px] border border-[var(--line)] bg-[var(--surface-solid)] p-6 text-[var(--ink)] shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">Update inquiry</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-full border border-[var(--line)]">
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="text-xs text-[var(--soft)]">
          From <strong className="text-[var(--ink)]">{inquiry.name}</strong> ({inquiry.email})
        </p>
        <div>
          <label className="mb-1 block text-xs font-semibold">Status</label>
          <select value={status} onChange={(e) => setStatus(e.target.value as InquiryStatus)} className="min-h-[42px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] px-3 text-sm capitalize">
            <option value="new">New</option>
            <option value="read">Read</option>
            <option value="replied">Replied</option>
            <option value="archived">Archived</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold">Note visible to sender in their account</label>
          <textarea rows={3} maxLength={LIMITS.ADMIN_NOTES_MAX} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Thanks! Sent a quote to your email." className="w-full rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] p-3 text-sm" />
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="min-h-[40px] rounded-full border border-[var(--line)] px-4 text-xs font-semibold">Cancel</button>
          <button type="submit" disabled={saving} className="min-h-[40px] rounded-full bg-[var(--ink)] px-5 text-xs font-semibold text-[var(--bg)]">
            {saving ? 'Saving...' : 'Save update'}
          </button>
        </div>
      </form>
    </div>
  );
}
