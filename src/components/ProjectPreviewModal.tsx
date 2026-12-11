import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Bookmark,
  ExternalLink,
  Monitor,
  Smartphone,
  SlidersHorizontal,
  Tablet,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PROJECT_GRADIENTS } from '../data/portfolioData';
import { ProjectItem } from '../types';
import { InteractiveProjectPreview, PreviewViewport } from './ProjectArtwork';

interface ProjectPreviewModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onOpenCaseStudy: (id: string) => void;
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void;
}

export function ProjectPreviewModal({
  project,
  onClose,
  onOpenCaseStudy,
  onNotify,
}: ProjectPreviewModalProps) {
  const { savedIds, toggleSaveProject } = useAuth();
  const [viewport, setViewport] = useState<PreviewViewport>('desktop');
  const [mode, setMode] = useState<'interactive' | 'compare'>('interactive');
  const [comparePos, setComparePos] = useState(56);

  const prevIdRef = useRef<string | undefined>(project?.id);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (prevIdRef.current === project?.id) return;
    prevIdRef.current = project?.id;
    setViewport('desktop');
    setMode('interactive');
    setComparePos(56);
  }, [project?.id]);

  const isOpen = Boolean(project);
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen]);

  const saved = project ? savedIds.has(project.id) : false;

  const handleSave = async () => {
    if (!project) return;
    try {
      const added = await toggleSaveProject(project.id, project.title);
      onNotify(added ? `Saved: ${project.title}` : 'Removed from saved projects.', 'success');
    } catch {
      onNotify('Could not sync bookmark right now.', 'error');
    }
  };

  const frameWidth =
    viewport === 'mobile' ? 'max-w-[375px]' : viewport === 'tablet' ? 'max-w-[680px]' : 'max-w-full';

  return (
    <AnimatePresence>
      {project && (
        <div
          key="project-preview-modal"
          className="no-print fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`Preview ${project.title}`}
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
            transition={{ duration: 0.2 }}
            className="relative z-10 flex max-h-[90vh] w-full max-w-[960px] flex-col overflow-hidden rounded-[28px] border border-[var(--line)] bg-[var(--surface-solid)] text-[var(--ink)] shadow-2xl"
          >
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] px-6 py-4">
              <div className="min-w-0">
                <p className="text-xs font-medium text-[var(--soft)]">
                  {project.tag} · {project.year}
                </p>
                <h2 className="truncate font-display text-xl font-bold sm:text-2xl">
                  {project.title}
                </h2>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSave}
                  className={`inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-xs font-semibold transition ${
                    saved
                      ? 'border-[var(--coral)] bg-[var(--coral)] text-white'
                      : 'border-[var(--line)] text-[var(--ink)] hover:border-[var(--line-strong)]'
                  }`}
                >
                  <Bookmark className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
                  {saved ? 'Saved' : 'Save'}
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close preview"
                  className="grid h-10 w-10 place-items-center rounded-full border border-[var(--line)] text-[var(--ink)] transition hover:bg-[var(--surface-subtle)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Preview Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] bg-[var(--surface-subtle)] px-6 py-2.5">
              <div className="flex items-center gap-1 rounded-lg bg-[var(--surface-solid)] p-1 border border-[var(--line)]">
                <button
                  type="button"
                  onClick={() => setMode('interactive')}
                  className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                    mode === 'interactive'
                      ? 'bg-[var(--ink)] text-[var(--bg)]'
                      : 'text-[var(--soft)] hover:text-[var(--ink)]'
                  }`}
                >
                  Interactive preview
                </button>
                <button
                  type="button"
                  onClick={() => setMode('compare')}
                  className={`inline-flex items-center gap-1 rounded-md px-3 py-1 text-xs font-semibold transition ${
                    mode === 'compare'
                      ? 'bg-[var(--ink)] text-[var(--bg)]'
                      : 'text-[var(--soft)] hover:text-[var(--ink)]'
                  }`}
                >
                  <SlidersHorizontal className="h-3 w-3" /> Before / After
                </button>
              </div>

              {mode === 'interactive' && (
                <div className="flex items-center gap-1 rounded-lg bg-[var(--surface-solid)] p-1 border border-[var(--line)]">
                  {(
                    [
                      { id: 'desktop', label: 'Desktop', icon: Monitor },
                      { id: 'tablet', label: 'Tablet', icon: Tablet },
                      { id: 'mobile', label: 'Mobile', icon: Smartphone },
                    ] as const
                  ).map(({ id, label, icon: Icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setViewport(id)}
                      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition ${
                        viewport === id
                          ? 'bg-[var(--violet)] text-white'
                          : 'text-[var(--soft)] hover:text-[var(--ink)]'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">{label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto bg-[var(--surface-subtle)] p-5 sm:p-6">
              {mode === 'interactive' ? (
                <div
                  className={`mx-auto w-full overflow-hidden rounded-2xl border border-[var(--line-strong)] bg-white shadow-lg transition-all duration-300 ${frameWidth}`}
                >
                  <div className="flex items-center justify-between border-b border-slate-200 bg-slate-100 px-4 py-2">
                    <div className="flex gap-1.5">
                      <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                      <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                      <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                    </div>
                    <span className="truncate font-mono text-[11px] text-slate-500">
                      preview/{project.id} · {viewport}
                    </span>
                    <span className="w-8" />
                  </div>
                  <InteractiveProjectPreview project={project} viewport={viewport} />
                </div>
              ) : (
                <div className="mx-auto max-w-3xl space-y-3">
                  <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-[var(--line)]">
                    {/* Before wireframe */}
                    <div className="absolute inset-0 flex flex-col justify-between bg-slate-200 p-6 text-slate-700">
                      <span className="font-mono text-xs font-semibold uppercase tracking-wider">
                        Before · Initial wireframe
                      </span>
                      <div className="grid grid-cols-3 gap-3 opacity-70">
                        <div className="h-24 rounded-lg border-2 border-dashed border-slate-400" />
                        <div className="h-24 rounded-lg border-2 border-dashed border-slate-400" />
                        <div className="h-24 rounded-lg border-2 border-dashed border-slate-400" />
                      </div>
                      <div className="h-4 w-40 rounded bg-slate-400/60" />
                    </div>
                    {/* After polished surface */}
                    <div
                      className="absolute inset-0 flex flex-col justify-between p-6 text-white"
                      style={{
                        background: PROJECT_GRADIENTS[project.accent] || PROJECT_GRADIENTS.ocean,
                        clipPath: `inset(0 ${100 - comparePos}% 0 0)`,
                      }}
                    >
                      <span className="font-mono text-xs font-semibold uppercase tracking-wider text-white/90">
                        After · Final build
                      </span>
                      <div>
                        <p className="font-display text-2xl font-bold sm:text-3xl">
                          {project.title}
                        </p>
                        <p className="mt-1 max-w-md text-sm text-white/90">{project.result}</p>
                      </div>
                      <span className="font-mono text-xs text-white/85">
                        {project.stack.join(' · ')}
                      </span>
                    </div>
                    {/* Divider line */}
                    <div
                      className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow"
                      style={{ left: `${comparePos}%` }}
                    />
                  </div>
                  <label className="flex items-center gap-3 text-xs font-medium text-[var(--soft)]">
                    <span>Wireframe</span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={comparePos}
                      onChange={(e) => setComparePos(Number(e.target.value))}
                      aria-label="Compare wireframe and final project build"
                      className="portfolio-range flex-1"
                    />
                    <span>Final</span>
                  </label>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--line)] px-6 py-4">
              <p className="text-xs text-[var(--soft)]">{project.stack.join(' · ')}</p>
              <div className="flex flex-wrap items-center gap-2.5">
                {project.demoUrl && (
                  <a
                    href={project.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--line)] px-4 text-xs font-semibold text-[var(--ink)] no-underline hover:border-[var(--line-strong)]"
                  >
                    Live URL <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenCaseStudy(project.id);
                  }}
                  className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--ink)] px-5 text-xs font-semibold text-[var(--bg)] transition hover:opacity-90"
                >
                  Open full case study <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
