import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Database,
  ExternalLink,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { CertificateArtwork } from '../components/CertificateArtwork';
import { CertificateFormModal } from '../components/CertificateFormModal';
import { CtaBanner } from '../components/CtaBanner';
import { SpotlightCard } from '../components/SpotlightCard';
import { useAuth } from '../context/AuthContext';
import { CERT_CATEGORIES, OWNER_INFO } from '../data/portfolioData';
import { deleteCertificate, seedStarterCertificates } from '../services/firestoreService';
import { CertCategory, CertificateItem } from '../types';

interface CertificatesPageProps {
  certificates: CertificateItem[];
  hasDbCertificates: boolean;
  loading: boolean;
  onRefresh: () => Promise<void>;
  onNavigate: (hash: string) => void;
  onOpenLightbox: (cert: CertificateItem) => void;
  onOpenAuth: (reason?: string) => void;
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void;
}

export function CertificatesPage({
  certificates,
  hasDbCertificates,
  loading,
  onRefresh,
  onNavigate,
  onOpenLightbox,
  onOpenAuth,
  onNotify,
}: CertificatesPageProps) {
  const { user, isAdmin } = useAuth();
  const [category, setCategory] = useState<'All' | CertCategory>('All');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<'recent' | 'az'>('recent');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<CertificateItem | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return certificates
      .filter((c) => {
        if (category !== 'All' && c.category !== category) return false;
        if (q) {
          const hay = `${c.title} ${c.issuer} ${c.type} ${c.category} ${c.summary} ${c.credentialId || ''}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => (sort === 'az' ? a.title.localeCompare(b.title) : (b.createdAtMs || 0) - (a.createdAtMs || 0)));
  }, [certificates, category, search, sort]);

  const handleOpenPost = () => {
    if (!user) {
      onOpenAuth('Sign in with the portfolio owner account to post and manage certificates.');
      return;
    }
    if (!isAdmin) {
      onNotify('Only the portfolio owner or an admin can publish official certificates.', 'error');
      return;
    }
    setEditing(null);
    setFormOpen(true);
  };

  const handleSeed = async () => {
    if (!user || !isAdmin) return;
    setSeeding(true);
    try {
      await seedStarterCertificates(user.uid);
      await onRefresh();
      onNotify('Starter certificates saved to your database.', 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Could not save starter certificates.', 'error');
    } finally {
      setSeeding(false);
    }
  };

  const handleDelete = async (certId: string) => {
    try {
      await deleteCertificate(certId);
      setConfirmDeleteId(null);
      await onRefresh();
      onNotify('Certificate removed.', 'success');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Could not remove certificate.', 'error');
    }
  };

  return (
    <div>
      <section className="pb-8 pt-12 sm:pt-16">
        <div className="mx-auto flex max-w-[1160px] flex-wrap items-end justify-between gap-6 px-5 sm:px-6">
          <div>
            <p className="text-sm font-semibold" style={{ color: 'var(--sky)' }}>
              Credentials
            </p>
            <h1 className="font-display mt-2 text-4xl font-extrabold tracking-tight text-[var(--ink)] sm:text-5xl">
              Certificates and courses
            </h1>
            <p className="mt-4 max-w-[54ch] text-base text-[var(--soft)] sm:text-lg">
              Completed short courses, verified training, and design awards. Tap any certificate to
              zoom in, or post new achievements directly from here.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {isAdmin && !hasDbCertificates && (
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeed}
                className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-5 text-xs font-semibold text-[var(--ink)] transition hover:border-[var(--ink)] disabled:opacity-50"
              >
                <Database className="h-4 w-4" />
                {seeding ? 'Saving...' : 'Save starter items to DB'}
              </button>
            )}
            <button
              type="button"
              onClick={handleOpenPost}
              className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full bg-[var(--ink)] px-5 text-sm font-semibold text-[var(--bg)] transition hover:-translate-y-0.5 hover:opacity-92"
            >
              <Plus className="h-4 w-4" /> Post certificate
            </button>
          </div>
        </div>
      </section>

      <section className="pb-14">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-6">
          {/* Filter & Search bar */}
          <div className="glass-surface mb-8 flex flex-wrap items-center justify-between gap-3 rounded-[24px] p-4">
            <div
              role="group"
              aria-label="Filter certificates by category"
              className="flex flex-wrap gap-1 rounded-xl bg-[var(--surface-subtle)] p-1"
            >
              {(['All', ...CERT_CATEGORIES] as const).map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setCategory(cat)}
                    className={`min-h-[36px] whitespace-nowrap rounded-lg px-3 text-xs font-semibold transition ${
                      active
                        ? 'bg-[var(--ink)] text-[var(--bg)]'
                        : 'text-[var(--soft)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="flex w-full items-center gap-2 sm:w-auto">
              <div className="relative min-w-0 flex-1 sm:w-[220px]">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--soft)]" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search certificates..."
                  aria-label="Search certificates"
                  className="min-h-[38px] w-full rounded-full border border-[var(--line)] bg-[var(--surface-solid)] pl-9 pr-3.5 text-xs text-[var(--ink)]"
                />
              </div>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as 'recent' | 'az')}
                aria-label="Sort certificates"
                className="min-h-[38px] rounded-full border border-[var(--line)] bg-[var(--surface-solid)] px-3.5 text-xs font-medium text-[var(--ink)]"
              >
                <option value="recent">Recent first</option>
                <option value="az">Title A to Z</option>
              </select>
            </div>
          </div>

          <p className="mb-5 text-xs font-medium text-[var(--soft)] tabular-nums">
            {loading
              ? 'Loading certificates...'
              : `${filtered.length} ${filtered.length === 1 ? 'certificate' : 'certificates'}`}
          </p>

          {filtered.length === 0 ? (
            <div className="glass-surface rounded-[26px] p-12 text-center">
              <p className="font-display text-xl font-bold text-[var(--ink)]">
                No certificates match
              </p>
              <p className="mt-2 text-sm text-[var(--soft)]">
                Try another keyword or clear the category filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategory('All');
                  setSearch('');
                }}
                className="mt-5 min-h-[40px] rounded-full bg-[var(--ink)] px-5 text-xs font-semibold text-[var(--bg)]"
              >
                Reset filters
              </button>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {filtered.map((cert) => (
                <motion.div
                  key={cert.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                >
                    <SpotlightCard className="glass-surface group flex h-full flex-col overflow-hidden rounded-[28px]">
                      <button
                        type="button"
                        onClick={() => onOpenLightbox(cert)}
                        aria-label={`View ${cert.title} certificate larger`}
                        className="block w-full overflow-hidden p-0 text-left"
                      >
                        <CertificateArtwork cert={cert} />
                      </button>

                      <div className="flex flex-1 flex-col gap-2 p-6">
                        <p className="text-xs font-medium text-[var(--soft)]">
                          {cert.type} · {cert.date}
                          {cert.category ? ` · ${cert.category}` : ''}
                          {!cert.published ? ' · Draft' : ''}
                        </p>
                        <h2 className="font-display text-2xl font-bold leading-tight text-[var(--ink)]">
                          {cert.title}
                        </h2>
                        <p className="mb-2 text-sm leading-relaxed text-[var(--soft)]">
                          {cert.issuer}. {cert.summary}
                        </p>

                        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-4">
                          <button
                            type="button"
                            onClick={() => onNavigate(`#/certificates/${cert.id}`)}
                            className="inline-flex items-center gap-1 text-xs font-semibold hover:underline"
                            style={{ color: 'var(--link)' }}
                          >
                            View details <ArrowRight className="h-3.5 w-3.5" />
                          </button>

                          {isAdmin && cert.source === 'db' ? (
                            confirmDeleteId === cert.id ? (
                              <div className="flex items-center gap-2 text-xs">
                                <button
                                  type="button"
                                  onClick={() => handleDelete(cert.id)}
                                  className="rounded-full bg-rose-600 px-3 py-1 font-semibold text-white"
                                >
                                  Confirm delete
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(null)}
                                  className="text-[var(--soft)] hover:text-[var(--ink)]"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditing(cert);
                                    setFormOpen(true);
                                  }}
                                  aria-label={`Edit ${cert.title}`}
                                  className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-[var(--line)] px-3 text-xs font-semibold text-[var(--ink)] hover:border-[var(--line-strong)]"
                                >
                                  <Pencil className="h-3 w-3" /> Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(cert.id)}
                                  aria-label={`Delete ${cert.title}`}
                                  className="grid h-[34px] w-[34px] place-items-center rounded-full border border-[var(--line)] text-rose-600 hover:border-rose-400 dark:text-rose-300"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            )
                          ) : (
                            <button
                              type="button"
                              onClick={() => onOpenLightbox(cert)}
                              className="text-xs font-medium text-[var(--soft)] hover:text-[var(--ink)]"
                            >
                              Tap preview to zoom
                            </button>
                          )}
                        </div>
                      </div>
                    </SpotlightCard>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {user && isAdmin && (
        <CertificateFormModal
          open={formOpen}
          editing={editing}
          authorUid={user.uid}
          onClose={() => setFormOpen(false)}
          onSaved={async (msg) => {
            await onRefresh();
            onNotify(msg, 'success');
          }}
        />
      )}

      <CtaBanner title="Want to work together or verify a credential?" onNavigate={onNavigate} />
    </div>
  );
}

interface CertificateDetailPageProps {
  certId: string;
  certificates: CertificateItem[];
  onRefresh: () => Promise<void>;
  onNavigate: (hash: string) => void;
  onOpenLightbox: (cert: CertificateItem) => void;
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void;
}

export function CertificateDetailPage({
  certId,
  certificates,
  onRefresh,
  onNavigate,
  onOpenLightbox,
  onNotify,
}: CertificateDetailPageProps) {
  const { user, isAdmin } = useAuth();
  const [editOpen, setEditOpen] = useState(false);

  const idx = certificates.findIndex((c) => c.id === certId);
  const cert = idx >= 0 ? certificates[idx] : null;

  if (!cert) {
    return (
      <section className="mx-auto max-w-[1160px] px-5 py-20 sm:px-6">
        <h1 className="font-display text-4xl font-bold">Certificate not found</h1>
        <button
          type="button"
          onClick={() => onNavigate('#/certificates')}
          className="mt-6 inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[var(--ink)] px-5 text-sm font-semibold text-[var(--bg)]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to certificates
        </button>
      </section>
    );
  }

  const prev = certificates[(idx - 1 + certificates.length) % certificates.length];
  const next = certificates[(idx + 1) % certificates.length];

  const rows: [string, string][] = [
    ['Issued by', cert.issuer],
    ['Dates', cert.date],
    ['Program type', cert.type],
    ['Category', cert.category],
    ...(cert.credentialId ? [['Credential ID', cert.credentialId] as [string, string]] : []),
  ];

  return (
    <div>
      <section className="pb-12 pt-10 sm:pt-14">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-6">
          <div className="mb-6 flex items-center gap-2 text-xs text-[var(--soft)]">
            <button
              type="button"
              onClick={() => onNavigate('#/certificates')}
              className="hover:text-[var(--ink)] hover:underline"
            >
              Certificates
            </button>
            <span aria-hidden="true">/</span>
            <span className="font-medium text-[var(--ink)]">{cert.title}</span>
          </div>

          <div className="grid items-start gap-8 lg:grid-cols-[1.2fr_.8fr]">
            <button
              type="button"
              onClick={() => onOpenLightbox(cert)}
              aria-label={`Zoom ${cert.title} certificate`}
              className="group block w-full overflow-hidden rounded-[28px] p-0 text-left shadow-xl"
            >
              <CertificateArtwork cert={cert} size="detail" />
            </button>

            <div className="glass-surface rounded-[28px] p-7">
              <p className="text-xs font-semibold" style={{ color: 'var(--sky)' }}>
                {cert.type}
              </p>
              <h1 className="font-display mt-2 text-3xl font-extrabold text-[var(--ink)]">
                {cert.title}
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-[var(--soft)]">{cert.about}</p>

              <dl className="mt-6 space-y-3 border-t border-[var(--line)] pt-5 text-sm">
                {rows.map(([label, value]) => (
                  <div
                    key={label}
                    className="flex justify-between gap-4 border-b border-[var(--line)] pb-3 last:border-b-0 last:pb-0"
                  >
                    <dt className="text-[var(--soft)]">{label}</dt>
                    <dd className="m-0 text-right font-semibold text-[var(--ink)]">{value}</dd>
                  </div>
                ))}
              </dl>

              <div className="mt-7 flex flex-wrap gap-2.5">
                {cert.verifyUrl && (
                  <a
                    href={cert.verifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full bg-[var(--ink)] px-5 text-xs font-semibold text-[var(--bg)] no-underline hover:opacity-90"
                  >
                    Verify credential <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                <a
                  href={`mailto:${OWNER_INFO.email}?subject=${encodeURIComponent(
                    `Certificate copy request: ${cert.title}`,
                  )}`}
                  className="inline-flex min-h-[42px] items-center rounded-full border border-[var(--line-strong)] px-5 text-xs font-semibold text-[var(--ink)] no-underline hover:border-[var(--ink)]"
                >
                  Request a copy
                </a>
                {isAdmin && cert.source === 'db' && (
                  <button
                    type="button"
                    onClick={() => setEditOpen(true)}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[var(--line)] px-4 text-xs font-semibold text-[var(--ink)]"
                  >
                    <Pencil className="h-3.5 w-3.5" /> Edit
                  </button>
                )}
              </div>
            </div>
          </div>

          {certificates.length > 1 && (
            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => onNavigate(`#/certificates/${prev.id}`)}
                className="glass-surface card-spotlight rounded-3xl p-6 text-left text-[var(--ink)]"
              >
                <span className="inline-flex items-center gap-1.5 text-xs text-[var(--soft)]">
                  <ArrowLeft className="h-3.5 w-3.5" /> Previous certificate
                </span>
                <span className="font-display mt-1.5 block text-2xl font-bold">{prev.title}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate(`#/certificates/${next.id}`)}
                className="glass-surface card-spotlight rounded-3xl p-6 text-right text-[var(--ink)]"
              >
                <span className="inline-flex items-center gap-1.5 text-xs text-[var(--soft)]">
                  Next certificate <ArrowRight className="h-3.5 w-3.5" />
                </span>
                <span className="font-display mt-1.5 block text-2xl font-bold">{next.title}</span>
              </button>
            </div>
          )}
        </div>
      </section>

      {user && isAdmin && cert.source === 'db' && (
        <CertificateFormModal
          open={editOpen}
          editing={cert}
          authorUid={user.uid}
          onClose={() => setEditOpen(false)}
          onSaved={async (msg) => {
            await onRefresh();
            onNotify(msg, 'success');
          }}
        />
      )}

      <CtaBanner onNavigate={onNavigate} />
    </div>
  );
}
