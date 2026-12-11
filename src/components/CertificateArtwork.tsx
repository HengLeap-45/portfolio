import { useEffect, useRef, useState } from 'react';
import { Award } from 'lucide-react';
import { CERT_COLOR_MAP, OWNER_INFO } from '../data/portfolioData';
import { fetchCertificateImage } from '../services/firestoreService';
import { CertificateItem } from '../types';

const imageCache = new Map<string, string | null>();

export function primeCertificateImageCache(certId: string, dataUrl: string | null) {
  imageCache.set(certId, dataUrl);
}

export function getCachedCertificateImage(certId: string): string | null | undefined {
  return imageCache.get(certId);
}

interface CertificateArtworkProps {
  cert: CertificateItem;
  overrideSrc?: string | null;
  onResolvedSrc?: (src: string | null) => void;
  className?: string;
  size?: 'card' | 'detail';
}

export function CertificateArtwork({
  cert,
  overrideSrc,
  onResolvedSrc,
  className = '',
  size = 'card',
}: CertificateArtworkProps) {
  const [uploadedSrc, setUploadedSrc] = useState<string | null>(() =>
    cert.hasUploadedImage ? (imageCache.get(cert.id) ?? null) : null,
  );
  const [imgFailed, setImgFailed] = useState(false);

  const onResolvedSrcRef = useRef(onResolvedSrc);
  useEffect(() => {
    onResolvedSrcRef.current = onResolvedSrc;
  }, [onResolvedSrc]);

  useEffect(() => {
    setImgFailed((prev) => (prev ? false : prev));
    if (overrideSrc !== undefined) return;
    if (!cert.hasUploadedImage || cert.source === 'default') {
      setUploadedSrc((prev) => (prev === null ? prev : null));
      return;
    }
    if (imageCache.has(cert.id)) {
      const cached = imageCache.get(cert.id) ?? null;
      setUploadedSrc((prev) => (prev === cached ? prev : cached));
      onResolvedSrcRef.current?.(cached);
      return;
    }
    let active = true;
    fetchCertificateImage(cert.id)
      .then((dataUrl) => {
        imageCache.set(cert.id, dataUrl);
        if (active) {
          setUploadedSrc((prev) => (prev === dataUrl ? prev : dataUrl));
          onResolvedSrcRef.current?.(dataUrl);
        }
      })
      .catch(() => {
        if (active) setUploadedSrc((prev) => (prev === null ? prev : null));
      });
    return () => {
      active = false;
    };
  }, [cert.id, cert.hasUploadedImage, cert.source, overrideSrc]);

  const activeSrc = overrideSrc ?? uploadedSrc ?? (cert.imageUrl || null);
  const theme = CERT_COLOR_MAP[cert.color] || CERT_COLOR_MAP.violet;

  if (activeSrc && !imgFailed) {
    return (
      <div
        className={`relative aspect-[4/3] w-full overflow-hidden ${className}`}
        style={{ background: theme.gradient }}
      >
        <img
          src={activeSrc}
          alt={`${cert.title} certificate from ${cert.issuer}`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex aspect-[4/3] w-full flex-col justify-between overflow-hidden p-4 sm:p-6 ${className}`}
      style={{ background: theme.gradient }}
    >
      <div className="relative flex h-full w-full flex-col justify-between rounded-2xl border border-white/45 bg-white/95 p-5 text-[#14172a] shadow-inner sm:p-7">
        {/* Inner framing border */}
        <div
          className="pointer-events-none absolute inset-2.5 rounded-xl border border-dashed opacity-35"
          style={{ borderColor: theme.css }}
          aria-hidden="true"
        />

        <div className="relative flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold tracking-wide text-slate-500">
              {cert.issuer}
            </p>
            <p className="font-mono text-[10px] text-slate-400 tabular-nums">{cert.date}</p>
          </div>
          <div
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-white shadow-md"
            style={{ background: theme.gradient }}
          >
            <Award className="h-5 w-5" />
          </div>
        </div>

        <div className="relative my-auto py-3 text-center">
          <p className="text-[11px] font-medium text-slate-500">Certificate of completion</p>
          <h4
            className={`mt-1 font-display font-bold leading-tight text-slate-900 ${
              size === 'detail' ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
            }`}
          >
            {cert.title || 'Course Certificate'}
          </h4>
          <p className="mt-2 text-xs text-slate-600">
            Awarded to <span className="font-semibold text-slate-900">{OWNER_INFO.name}</span>
          </p>
        </div>

        <div className="relative flex items-end justify-between border-t border-slate-200/90 pt-2.5 text-[10px] text-slate-500">
          <span className="truncate font-medium">{cert.type}</span>
          <span className="shrink-0 font-mono tabular-nums">
            {cert.credentialId || cert.category}
          </span>
        </div>
      </div>
    </div>
  );
}
