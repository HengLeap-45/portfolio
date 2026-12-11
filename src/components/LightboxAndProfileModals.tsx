import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Download, Mail, MapPin, X, ZoomIn, ZoomOut } from 'lucide-react';
import { OWNER_INFO, SKILL_GROUPS, downloadResumeFile } from '../data/portfolioData';
import { CertificateItem } from '../types';
import { CertificateArtwork } from './CertificateArtwork';
import { StudioPortrait } from './StudioPortrait';

interface LightboxModalProps {
  cert: CertificateItem | null;
  onClose: () => void;
}

export function CertificateLightbox({ cert, onClose }: LightboxModalProps) {
  const [zoomed, setZoomed] = useState(false);

  const prevCertIdRef = useRef<string | undefined>(cert?.id);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (prevCertIdRef.current === cert?.id) return;
    prevCertIdRef.current = cert?.id;
    setZoomed(false);
  }, [cert?.id]);

  const isOpen = Boolean(cert);
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen]);

  return (
    <AnimatePresence>
      {cert && (
        <div
          key="certificate-lightbox"
          className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={`${cert.title} certificate preview`}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.18 }}
            className="relative z-10 flex max-h-[92vh] w-full max-w-[860px] flex-col gap-3"
          >
            <div className="flex items-center justify-between gap-4 text-white">
              <div className="min-w-0">
                <p className="truncate font-display text-lg font-bold">{cert.title}</p>
                <p className="truncate text-xs text-white/75">
                  {cert.issuer} · {cert.type} · {cert.date}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => setZoomed((z) => !z)}
                  aria-label={zoomed ? 'Reset zoom' : 'Zoom in'}
                  className="grid h-10 w-10 place-items-center rounded-full border border-white/25 bg-black/40 text-white hover:bg-white/15"
                >
                  {zoomed ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close lightbox"
                  className="grid h-10 w-10 place-items-center rounded-full border border-white/25 bg-black/40 text-white hover:bg-white/15"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="overflow-auto rounded-3xl shadow-2xl">
              <div className={`transition-transform duration-300 ${zoomed ? 'scale-125 origin-center' : 'scale-100'}`}>
                <CertificateArtwork cert={cert} size="detail" />
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

interface ProfileModalProps {
  open: boolean;
  onClose: () => void;
  photoUrl?: string;
  certCount: number;
  onNavigate: (hash: string) => void;
}

export function ProfileModal({
  open,
  onClose,
  photoUrl,
  certCount,
  onNavigate,
}: ProfileModalProps) {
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

  return (
    <AnimatePresence>
      {open && (
        <div
          key="profile-modal"
          className="no-print fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Profile of ${OWNER_INFO.name}`}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="relative z-10 grid max-h-[90vh] w-full max-w-[740px] overflow-y-auto rounded-[28px] border border-[var(--line)] bg-[var(--surface-solid)] text-[var(--ink)] shadow-2xl md:grid-cols-[.9fr_1.1fr]"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close profile dialog"
              className="absolute right-4 top-4 z-10 grid h-9 w-9 place-items-center rounded-full border border-[var(--line)] bg-[var(--surface-solid)] text-[var(--ink)]"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="min-h-[260px]">
              <StudioPortrait photoUrl={photoUrl} compact className="h-full rounded-none shadow-none" />
            </div>

            <div className="flex flex-col justify-between p-7">
              <div>
                <p className="text-xs font-medium text-[var(--link)]">{OWNER_INFO.school}</p>
                <h2 className="mt-1 font-display text-2xl font-bold">{OWNER_INFO.name}</h2>
                <p className="text-sm text-[var(--soft)]">{OWNER_INFO.role}</p>

                <p className="mt-4 text-sm leading-relaxed text-[var(--soft)]">
                  {OWNER_INFO.summary} Outside class, I practice Python, Photoshop poster layouts,
                  and collaborative GitHub workflows.
                </p>

                <div className="mt-4 space-y-1.5 text-xs text-[var(--soft)]">
                  <p className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-[var(--coral)]" />
                    {OWNER_INFO.location}
                  </p>
                  <p className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-[var(--violet)]" />
                    {OWNER_INFO.email}
                  </p>
                </div>

                <div className="mt-5 border-t border-[var(--line)] pt-4">
                  <p className="text-xs font-semibold text-[var(--ink)]">Core toolkit</p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[var(--soft)]">
                    {SKILL_GROUPS.flatMap((g) => g.items).join(' · ')}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigate('#/contact');
                  }}
                  className="min-h-[40px] rounded-full bg-[var(--ink)] px-5 text-xs font-semibold text-[var(--bg)] hover:opacity-90"
                >
                  Start a project
                </button>
                <button
                  type="button"
                  onClick={() => downloadResumeFile(certCount)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[var(--line-strong)] px-4 text-xs font-semibold text-[var(--ink)] hover:bg-[var(--surface-subtle)]"
                >
                  <Download className="h-3.5 w-3.5" /> Download CV
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
