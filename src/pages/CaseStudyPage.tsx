import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  ExternalLink,
  Monitor,
  Smartphone,
  Tablet,
} from 'lucide-react';
import { CtaBanner } from '../components/CtaBanner';
import { InteractiveProjectPreview, PreviewViewport } from '../components/ProjectArtwork';
import { useAuth } from '../context/AuthContext';
import { PROJECT_GRADIENTS } from '../data/portfolioData';
import { ProjectItem } from '../types';

interface CaseStudyPageProps {
  projectId: string;
  projects: ProjectItem[];
  onNavigate: (hash: string) => void;
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void;
}

type TabKey = 'overview' | 'approach' | 'compare' | 'results';

export function CaseStudyPage({
  projectId,
  projects,
  onNavigate,
  onNotify,
}: CaseStudyPageProps) {
  const { savedIds, toggleSaveProject } = useAuth();
  const [tab, setTab] = useState<TabKey>('overview');
  const [viewport, setViewport] = useState<PreviewViewport>('desktop');
  const [comparePos, setComparePos] = useState(55);

  const prevProjectIdRef = useRef(projectId);

  useEffect(() => {
    if (prevProjectIdRef.current === projectId) return;
    prevProjectIdRef.current = projectId;
    setTab('overview');
    setViewport('desktop');
    setComparePos(55);
  }, [projectId]);

  const idx = projects.findIndex((p) => p.id === projectId);
  const project = idx >= 0 ? projects[idx] : null;

  if (!project) {
    return (
      <section className="mx-auto max-w-[1160px] px-5 py-20 sm:px-6">
        <h1 className="font-display text-4xl font-bold">Project not found</h1>
        <p className="mt-3 text-[var(--soft)]">That case study may have been moved or removed.</p>
        <button
          type="button"
          onClick={() => onNavigate('#/work')}
          className="mt-6 inline-flex min-h-[42px] items-center gap-2 rounded-full bg-[var(--ink)] px-5 text-sm font-semibold text-[var(--bg)]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to projects
        </button>
      </section>
    );
  }

  const prev = projects[(idx - 1 + projects.length) % projects.length];
  const next = projects[(idx + 1) % projects.length];
  const saved = savedIds.has(project.id);
  const grad = PROJECT_GRADIENTS[project.accent] || PROJECT_GRADIENTS.ocean;

  const stats = [
    [project.stat1Value, project.stat1Label],
    [project.stat2Value, project.stat2Label],
    [project.stat3Value, project.stat3Label],
  ].filter(([v, l]) => v && l) as [string, string][];

  const handleSave = async () => {
    try {
      const added = await toggleSaveProject(project.id, project.title);
      onNotify(added ? `Saved: ${project.title}` : 'Removed from saved projects.', 'success');
    } catch {
      onNotify('Could not sync bookmark.', 'error');
    }
  };

  const frameWidth =
    viewport === 'mobile' ? 'max-w-[375px]' : viewport === 'tablet' ? 'max-w-[700px]' : 'max-w-full';

  return (
    <div>
      <section className="pb-10 pt-10 sm:pt-14">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-6">
          <div className="mb-6 flex items-center gap-2 text-xs text-[var(--soft)]">
            <button
              type="button"
              onClick={() => onNavigate('#/work')}
              className="hover:text-[var(--ink)] hover:underline"
            >
              Work
            </button>
            <span aria-hidden="true">/</span>
            <span className="font-medium text-[var(--ink)]">{project.title}</span>
          </div>

          {/* Colorful case study hero card */}
          <div className="rounded-[32px] p-8 text-white shadow-xl sm:p-12" style={{ background: grad }}>
            <p className="text-xs font-semibold text-white/90">
              {project.tag} · {project.year}
            </p>
            <h1 className="font-display mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">
              {project.title}
            </h1>
            <p className="mt-4 max-w-[52ch] text-base text-white/92 sm:text-lg">
              {project.summary}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={handleSave}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-full bg-white px-5 text-xs font-semibold text-[#121526] transition hover:opacity-92"
              >
                <Bookmark className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
                {saved ? 'Saved project' : 'Save project'}
              </button>
              {project.demoUrl && (
                <a
                  href={project.demoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-white/70 px-5 text-xs font-semibold text-white no-underline hover:bg-white/15"
                >
                  Open live demo <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
              {project.repoUrl && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-full border border-white/70 px-5 text-xs font-semibold text-white no-underline hover:bg-white/15"
                >
                  View source <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>

          {/* Embedded live responsive sandbox */}
          <div className="glass-surface mt-8 overflow-hidden rounded-[28px]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] px-5 py-3">
              <span className="text-xs font-semibold text-[var(--ink)]">Interactive preview</span>
              <div className="flex items-center gap-1 rounded-lg bg-[var(--surface-subtle)] p-1">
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
                        ? 'bg-[var(--ink)] text-[var(--bg)]'
                        : 'text-[var(--soft)] hover:text-[var(--ink)]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" /> {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="bg-[var(--surface-subtle)] p-4 sm:p-6">
              <div
                className={`mx-auto w-full overflow-hidden rounded-2xl border border-[var(--line)] bg-white shadow-md transition-all duration-300 ${frameWidth}`}
              >
                <InteractiveProjectPreview project={project} viewport={viewport} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Case study tabs */}
      <section className="py-8 sm:py-12">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-6">
          <div
            role="tablist"
            className="mb-8 inline-flex flex-wrap gap-1 rounded-xl bg-[var(--surface-subtle)] p-1"
          >
            {(
              [
                { id: 'overview', label: 'Overview' },
                { id: 'approach', label: 'Approach' },
                { id: 'compare', label: 'Before and after' },
                { id: 'results', label: 'Results' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`min-h-[38px] whitespace-nowrap rounded-lg px-4 text-xs font-semibold transition ${
                  tab === t.id
                    ? 'bg-[var(--ink)] text-[var(--bg)] shadow-xs'
                    : 'text-[var(--soft)] hover:text-[var(--ink)]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <motion.div
            key={tab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="glass-surface rounded-[28px] p-7 sm:p-10"
          >
            {tab === 'overview' && (
              <div className="grid gap-8 lg:grid-cols-2">
                <div>
                  <h2 className="font-display text-2xl font-bold text-[var(--ink)] sm:text-3xl">
                    The challenge
                  </h2>
                  <p className="mt-3 text-base leading-relaxed text-[var(--soft)]">
                    {project.challenge}
                  </p>
                </div>
                <div>
                  <h2 className="font-display text-2xl font-bold text-[var(--ink)] sm:text-3xl">
                    Tools and skills
                  </h2>
                  <p className="mt-3 text-base leading-relaxed text-[var(--ink)]">
                    {project.stack.join(' · ')}
                  </p>
                </div>
              </div>
            )}

            {tab === 'approach' && (
              <div className="max-w-[66ch]">
                <h2 className="font-display text-2xl font-bold text-[var(--ink)] sm:text-3xl">
                  How I approached it
                </h2>
                <p className="mt-3 text-base leading-relaxed text-[var(--soft)]">
                  {project.approach}
                </p>
              </div>
            )}

            {tab === 'compare' && (
              <div>
                <h2 className="font-display text-2xl font-bold text-[var(--ink)] sm:text-3xl">
                  Before and after
                </h2>
                <p className="mt-2 text-sm text-[var(--soft)]">
                  Drag the slider to compare the earlier wireframe layout with the finished visual build.
                </p>
                <div className="relative mt-5 aspect-[16/9] overflow-hidden rounded-2xl border border-[var(--line)]">
                  <div className="absolute inset-0 flex flex-col justify-between bg-slate-200 p-8 text-slate-700">
                    <span className="font-mono text-xs font-semibold">Before · Wireframe</span>
                    <p className="font-display text-2xl font-bold opacity-70 sm:text-3xl">
                      Plain structure & spacing draft
                    </p>
                    <span className="font-mono text-xs">Unstyled blocks</span>
                  </div>
                  <div
                    className="absolute inset-0 flex flex-col justify-between p-8 text-white"
                    style={{
                      background: grad,
                      clipPath: `inset(0 ${100 - comparePos}% 0 0)`,
                    }}
                  >
                    <span className="font-mono text-xs font-semibold">After · Finished UI</span>
                    <p className="font-display text-2xl font-bold sm:text-3xl">{project.title}</p>
                    <span className="font-mono text-xs">{project.stack.join(' · ')}</span>
                  </div>
                  <div
                    className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow"
                    style={{ left: `${comparePos}%` }}
                  />
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={comparePos}
                  onChange={(e) => setComparePos(Number(e.target.value))}
                  aria-label="Compare before and after"
                  className="portfolio-range mt-4 w-full"
                />
              </div>
            )}

            {tab === 'results' && (
              <div>
                <h2 className="font-display text-2xl font-bold text-[var(--ink)] sm:text-3xl">
                  The result
                </h2>
                <p className="mt-3 max-w-[66ch] text-base leading-relaxed text-[var(--soft)]">
                  {project.result}
                </p>
                {stats.length > 0 && (
                  <div className="mt-7 grid gap-4 sm:grid-cols-3">
                    {stats.map(([val, label]) => (
                      <div
                        key={label}
                        className="rounded-2xl bg-[var(--surface-subtle)] p-6 text-center"
                      >
                        <b
                          className="font-display block text-3xl font-extrabold tabular-nums sm:text-4xl"
                          style={{ color: 'var(--violet)' }}
                        >
                          {val}
                        </b>
                        <span className="mt-1 block text-xs text-[var(--soft)]">{label}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </motion.div>

          {/* Previous / Next navigation */}
          {projects.length > 1 && (
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => onNavigate(`#/work/${prev.id}`)}
                className="glass-surface card-spotlight rounded-3xl p-6 text-left text-[var(--ink)]"
              >
                <span className="inline-flex items-center gap-1.5 text-xs text-[var(--soft)]">
                  <ArrowLeft className="h-3.5 w-3.5" /> Previous project
                </span>
                <span className="font-display mt-1.5 block text-2xl font-bold">{prev.title}</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate(`#/work/${next.id}`)}
                className="glass-surface card-spotlight rounded-3xl p-6 text-right text-[var(--ink)]"
              >
                <span className="inline-flex items-center gap-1.5 text-xs text-[var(--soft)]">
                  Next project <ArrowRight className="h-3.5 w-3.5" />
                </span>
                <span className="font-display mt-1.5 block text-2xl font-bold">{next.title}</span>
              </button>
            </div>
          )}
        </div>
      </section>

      <CtaBanner title="Want to work together?" onNavigate={onNavigate} />
    </div>
  );
}
