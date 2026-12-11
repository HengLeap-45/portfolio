import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Trash2, Upload, X } from 'lucide-react';
import { CERT_CATEGORIES, CERT_COLOR_MAP } from '../data/portfolioData';
import {
  compressImageFile,
  fetchCertificateImage,
  saveCertificate,
} from '../services/firestoreService';
import { CertCategory, CertColor, CertificateItem, LIMITS } from '../types';
import { CertificateArtwork, primeCertificateImageCache } from './CertificateArtwork';

interface CertificateFormModalProps {
  open: boolean;
  editing: CertificateItem | null;
  authorUid: string;
  onClose: () => void;
  onSaved: (message: string) => void;
}

const COLORS: CertColor[] = ['coral', 'violet', 'mint', 'sky', 'sun', 'pink'];

export function CertificateFormModal({
  open,
  editing,
  authorUid,
  onClose,
  onSaved,
}: CertificateFormModalProps) {
  const isEditDb = Boolean(editing && editing.source === 'db');

  const [title, setTitle] = useState('');
  const [issuer, setIssuer] = useState('');
  const [category, setCategory] = useState<CertCategory>('Web Design');
  const [type, setType] = useState('Short course');
  const [date, setDate] = useState('');
  const [color, setColor] = useState<CertColor>('violet');
  const [credentialId, setCredentialId] = useState('');
  const [verifyUrl, setVerifyUrl] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [summary, setSummary] = useState('');
  const [about, setAbout] = useState('');
  const [featured, setFeatured] = useState(true);
  const [published, setPublished] = useState(true);

  const [uploadedImage, setUploadedImage] = useState<{
    dataUrl: string;
    mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  } | null>(null);
  const [existingUploadedPreview, setExistingUploadedPreview] = useState<string | null>(null);
  const [removeUploadedImage, setRemoveUploadedImage] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    let active = true;
    setError('');
    setUploadedImage(null);
    setRemoveUploadedImage(false);
    setExistingUploadedPreview(null);

    if (editing) {
      setTitle(editing.title);
      setIssuer(editing.issuer);
      setCategory(editing.category);
      setType(editing.type);
      setDate(editing.date);
      setColor(editing.color);
      setCredentialId(editing.credentialId || '');
      setVerifyUrl(editing.verifyUrl || '');
      setImageUrl(editing.imageUrl || '');
      setSummary(editing.summary);
      setAbout(editing.about);
      setFeatured(editing.featured);
      setPublished(editing.published);
      if (editing.hasUploadedImage && editing.source === 'db') {
        fetchCertificateImage(editing.id)
          .then((src) => {
            if (active) setExistingUploadedPreview(src);
          })
          .catch(() => {
            if (active) setExistingUploadedPreview(null);
          });
      }
    } else {
      setTitle('');
      setIssuer('');
      setCategory('Web Design');
      setType('Short course');
      setDate('2026');
      setColor('sky');
      setCredentialId('');
      setVerifyUrl('');
      setImageUrl('');
      setSummary('');
      setAbout('');
      setFeatured(true);
      setPublished(true);
    }
    return () => {
      active = false;
    };
  }, [open, editing]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    setCompressing(true);
    try {
      const compressed = await compressImageFile(file);
      setUploadedImage(compressed);
      setRemoveUploadedImage(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not process image.');
    } finally {
      setCompressing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const savedId = await saveCertificate(
        {
          id: isEditDb ? editing?.id : undefined,
          title,
          issuer,
          category,
          type,
          date,
          color,
          summary,
          about,
          imageUrl,
          credentialId,
          verifyUrl,
          featured,
          published,
          uploadedImage,
          removeUploadedImage,
          existingHasUploadedImage: isEditDb ? Boolean(editing?.hasUploadedImage) : false,
        },
        authorUid,
        isEditDb,
      );
      if (uploadedImage) {
        primeCertificateImageCache(savedId, uploadedImage.dataUrl);
      } else if (removeUploadedImage) {
        primeCertificateImageCache(savedId, null);
      }
      onSaved(isEditDb ? 'Certificate updated.' : 'Certificate posted to your portfolio.');
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save certificate.');
    } finally {
      setSaving(false);
    }
  };

  const previewCert: CertificateItem = {
    id: editing?.id || 'preview',
    title: title || 'Certificate Title',
    issuer: issuer || 'Institute Name',
    category,
    type: type || 'Short course',
    date: date || '2026',
    color,
    summary,
    about,
    imageUrl: imageUrl.trim(),
    credentialId: credentialId.trim(),
    verifyUrl: verifyUrl.trim(),
    featured,
    published,
    hasUploadedImage: false,
  };

  const previewOverride =
    uploadedImage?.dataUrl ??
    (!removeUploadedImage && existingUploadedPreview ? existingUploadedPreview : undefined);

  return (
    <AnimatePresence>
      {open && (
        <div
          key="certificate-form-modal"
          className="no-print fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={isEditDb ? 'Edit certificate' : 'Post a new certificate'}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className="relative z-10 flex max-h-[92vh] w-full max-w-[920px] flex-col overflow-hidden rounded-[28px] border border-[var(--line)] bg-[var(--surface-solid)] text-[var(--ink)] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[var(--line)] px-6 py-4">
              <div>
                <h2 className="font-display text-xl font-bold">
                  {isEditDb ? 'Edit certificate' : 'Post a new certificate'}
                </h2>
                <p className="text-xs text-[var(--soft)]">
                  Upload a scan, paste an image link, or use the built-in stylized certificate card.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close certificate form"
                className="grid h-10 w-10 place-items-center rounded-full border border-[var(--line)] hover:bg-[var(--surface-subtle)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="grid flex-1 gap-6 overflow-y-auto p-6 lg:grid-cols-[1.15fr_.85fr]"
            >
              <div className="space-y-4">
                <div className="grid gap-3.5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="cf-title" className="mb-1 block text-xs font-semibold">
                      Certificate title *
                    </label>
                    <input
                      id="cf-title"
                      required
                      minLength={2}
                      maxLength={LIMITS.CERT_TITLE_MAX}
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Responsive Web Design"
                      className="min-h-[42px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] px-3.5 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="cf-issuer" className="mb-1 block text-xs font-semibold">
                      Issued by *
                    </label>
                    <input
                      id="cf-issuer"
                      required
                      minLength={2}
                      maxLength={LIMITS.CERT_ISSUER_MAX}
                      value={issuer}
                      onChange={(e) => setIssuer(e.target.value)}
                      placeholder="e.g. ISTAD Institute"
                      className="min-h-[42px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] px-3.5 text-sm"
                    />
                  </div>
                </div>

                <div className="grid gap-3.5 sm:grid-cols-3">
                  <div>
                    <label htmlFor="cf-cat" className="mb-1 block text-xs font-semibold">
                      Category
                    </label>
                    <select
                      id="cf-cat"
                      value={category}
                      onChange={(e) => setCategory(e.target.value as CertCategory)}
                      className="min-h-[42px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] px-3 text-sm"
                    >
                      {CERT_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="cf-type" className="mb-1 block text-xs font-semibold">
                      Program type *
                    </label>
                    <input
                      id="cf-type"
                      required
                      minLength={2}
                      maxLength={LIMITS.CERT_TYPE_MAX}
                      value={type}
                      onChange={(e) => setType(e.target.value)}
                      placeholder="Short course (C1)"
                      className="min-h-[42px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] px-3.5 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="cf-date" className="mb-1 block text-xs font-semibold">
                      Date *
                    </label>
                    <input
                      id="cf-date"
                      required
                      minLength={2}
                      maxLength={LIMITS.CERT_DATE_MAX}
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      placeholder="03/2026 – 06/2026"
                      className="min-h-[42px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] px-3.5 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="cf-summary" className="mb-1 block text-xs font-semibold">
                    Short card summary *
                  </label>
                  <input
                    id="cf-summary"
                    required
                    minLength={4}
                    maxLength={LIMITS.CERT_SUMMARY_MAX}
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="One sentence highlighting what this course covered."
                    className="min-h-[42px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] px-3.5 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="cf-about" className="mb-1 block text-xs font-semibold">
                    Full description *
                  </label>
                  <textarea
                    id="cf-about"
                    required
                    rows={3}
                    minLength={4}
                    maxLength={LIMITS.CERT_ABOUT_MAX}
                    value={about}
                    onChange={(e) => setAbout(e.target.value)}
                    placeholder="Share key topics learned, projects completed, or honors received."
                    className="w-full rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] p-3.5 text-sm"
                  />
                </div>

                <div className="grid gap-3.5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="cf-cred" className="mb-1 block text-xs font-semibold">
                      Credential ID (optional)
                    </label>
                    <input
                      id="cf-cred"
                      maxLength={LIMITS.CERT_CREDENTIAL_MAX}
                      value={credentialId}
                      onChange={(e) => setCredentialId(e.target.value)}
                      placeholder="e.g. ISTAD-2026-042"
                      className="min-h-[42px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] px-3.5 text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label htmlFor="cf-verify" className="mb-1 block text-xs font-semibold">
                      Verification link (optional)
                    </label>
                    <input
                      id="cf-verify"
                      type="url"
                      maxLength={LIMITS.URL_MAX}
                      value={verifyUrl}
                      onChange={(e) => setVerifyUrl(e.target.value)}
                      placeholder="https://..."
                      className="min-h-[42px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] px-3.5 text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-2.5 rounded-2xl border border-[var(--line)] p-4">
                  <p className="text-xs font-semibold">Certificate image (optional)</p>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-full border border-[var(--line-strong)] px-4 text-xs font-semibold hover:bg-[var(--surface-subtle)]">
                      <Upload className="h-3.5 w-3.5" />
                      {compressing ? 'Optimizing...' : 'Upload photo / scan'}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleFileChange}
                        className="sr-only"
                      />
                    </label>
                    {(uploadedImage || (existingUploadedPreview && !removeUploadedImage)) && (
                      <button
                        type="button"
                        onClick={() => {
                          setUploadedImage(null);
                          setRemoveUploadedImage(true);
                        }}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-rose-600 hover:bg-rose-500/10 dark:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Remove scan
                      </button>
                    )}
                  </div>
                  <div>
                    <label htmlFor="cf-imgurl" className="mb-1 block text-[11px] text-[var(--soft)]">
                      Or paste an image HTTPS link
                    </label>
                    <input
                      id="cf-imgurl"
                      type="url"
                      maxLength={LIMITS.IMAGE_URL_MAX}
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="https://example.com/certificate.jpg"
                      className="min-h-[38px] w-full rounded-xl border border-[var(--line)] bg-[var(--surface-subtle)] px-3 text-xs"
                    />
                  </div>
                </div>
              </div>

              {/* Right column: Live preview & toggles */}
              <div className="flex flex-col gap-5">
                <div>
                  <p className="mb-2 text-xs font-semibold text-[var(--soft)]">Live card preview</p>
                  <div className="overflow-hidden rounded-2xl border border-[var(--line)] shadow-sm">
                    <CertificateArtwork cert={previewCert} overrideSrc={previewOverride} />
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs font-semibold">Accent theme</p>
                  <div className="flex flex-wrap gap-2">
                    {COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setColor(c)}
                        aria-label={`Accent ${CERT_COLOR_MAP[c].label}`}
                        className={`h-8 w-8 rounded-full transition ${
                          color === c ? 'scale-110 ring-2 ring-[var(--ink)] ring-offset-2 ring-offset-[var(--surface-solid)]' : ''
                        }`}
                        style={{ background: CERT_COLOR_MAP[c].gradient }}
                      />
                    ))}
                  </div>
                </div>

                <div className="space-y-3 rounded-2xl bg-[var(--surface-subtle)] p-4 text-xs">
                  <label className="flex cursor-pointer items-center justify-between gap-3">
                    <span>
                      <strong className="block text-[var(--ink)]">Published</strong>
                      <span className="text-[var(--soft)]">Visible to all portfolio visitors</span>
                    </span>
                    <input
                      type="checkbox"
                      checked={published}
                      onChange={(e) => setPublished(e.target.checked)}
                      className="h-4 w-4 accent-[var(--violet)]"
                    />
                  </label>
                  <label className="flex cursor-pointer items-center justify-between gap-3 border-t border-[var(--line)] pt-3">
                    <span>
                      <strong className="block text-[var(--ink)]">Featured on Home</strong>
                      <span className="text-[var(--soft)]">Highlight in the home showcase row</span>
                    </span>
                    <input
                      type="checkbox"
                      checked={featured}
                      onChange={(e) => setFeatured(e.target.checked)}
                      className="h-4 w-4 accent-[var(--violet)]"
                    />
                  </label>
                </div>

                {error && (
                  <p className="rounded-xl border border-rose-400/40 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-600 dark:text-rose-300">
                    {error}
                  </p>
                )}

                <div className="mt-auto flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="min-h-[42px] rounded-full border border-[var(--line)] px-5 text-xs font-semibold text-[var(--ink)]"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={saving || compressing}
                    className="min-h-[42px] rounded-full bg-[var(--ink)] px-6 text-xs font-semibold text-[var(--bg)] transition hover:opacity-90 disabled:opacity-50"
                  >
                    {saving
                      ? 'Saving...'
                      : isEditDb
                        ? 'Save changes'
                        : 'Publish certificate'}
                  </button>
                </div>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
