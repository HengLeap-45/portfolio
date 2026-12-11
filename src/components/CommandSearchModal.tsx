import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Search, X } from 'lucide-react';
import { NOTES } from '../data/portfolioData';
import { CertificateItem, ProjectItem } from '../types';

interface CommandSearchModalProps {
  open: boolean;
  onClose: () => void;
  projects: ProjectItem[];
  certificates: CertificateItem[];
  onNavigate: (hash: string) => void;
}

export function CommandSearchModal({
  open,
  onClose,
  projects,
  certificates,
  onNavigate,
}: CommandSearchModalProps) {
  const [queryText, setQueryText] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) {
      setQueryText((prev) => (prev === '' ? prev : ''));
      return;
    }
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const items = useMemo(() => {
    const base = [
      ...projects.map((p) => ({
        group: 'Project',
        title: p.title,
        subtitle: `${p.tag} · ${p.year} · ${p.stack.join(', ')}`,
        href: `#/work/${p.id}`,
      })),
      ...certificates.map((c) => ({
        group: 'Certificate',
        title: c.title,
        subtitle: `${c.issuer} · ${c.date}`,
        href: `#/certificates/${c.id}`,
      })),
      ...NOTES.map((n) => ({
        group: 'Note',
        title: n.title,
        subtitle: `${n.cat} · ${n.read} min read`,
        href: '#/blog',
      })),
      { group: 'Page', title: 'Services', subtitle: 'Web design, front-end development, design support', href: '#/services' },
      { group: 'Page', title: 'About me', subtitle: 'Story, education timeline, skills and values', href: '#/about' },
      { group: 'Page', title: 'Pricing & budget guide', subtitle: 'Packages, interactive estimator and FAQ', href: '#/pricing' },
      { group: 'Page', title: 'Contact', subtitle: 'Send a message or request a call slot', href: '#/contact' },
    ];
    const q = queryText.trim().toLowerCase();
    if (!q) return base.slice(0, 10);
    return base.filter((i) => `${i.group} ${i.title} ${i.subtitle}`.toLowerCase().includes(q));
  }, [projects, certificates, queryText]);

  return (
    <AnimatePresence>
      {open && (
        <div
          key="command-search-modal"
          className="no-print fixed inset-0 z-50 flex items-start justify-center p-4 pt-16 sm:pt-24"
          role="dialog"
          aria-modal="true"
          aria-label="Search portfolio"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/55 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ duration: 0.16 }}
            className="relative z-10 w-full max-w-[580px] overflow-hidden rounded-3xl border border-[var(--line)] bg-[var(--surface-solid)] text-[var(--ink)] shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-[var(--line)] px-5 py-4">
              <Search className="h-4 w-4 shrink-0 text-[var(--soft)]" />
              <input
                ref={inputRef}
                type="search"
                value={queryText}
                onChange={(e) => setQueryText(e.target.value)}
                placeholder="Search projects, certificates, notes, or pages..."
                className="min-w-0 flex-1 bg-transparent text-sm text-[var(--ink)] outline-none placeholder:text-[var(--soft)]"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="grid h-8 w-8 place-items-center rounded-full text-[var(--soft)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <ul className="max-h-[380px] overflow-y-auto p-2.5">
              {items.length === 0 ? (
                <li className="px-4 py-8 text-center text-sm text-[var(--soft)]">
                  No results match "{queryText}". Try another keyword.
                </li>
              ) : (
                items.map((item) => (
                  <li key={`${item.group}-${item.title}`}>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onNavigate(item.href);
                      }}
                      className="flex w-full items-center justify-between gap-4 rounded-2xl px-4 py-3 text-left transition hover:bg-[var(--surface-subtle)]"
                    >
                      <div className="min-w-0">
                        <p className="text-[11px] font-semibold text-[var(--link)]">{item.group}</p>
                        <p className="truncate text-sm font-semibold text-[var(--ink)]">
                          {item.title}
                        </p>
                        <p className="truncate text-xs text-[var(--soft)]">{item.subtitle}</p>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-[var(--soft)]" />
                    </button>
                  </li>
                ))
              )}
            </ul>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
