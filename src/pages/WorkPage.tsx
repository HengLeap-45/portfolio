import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Bookmark,
  Eye,
  LayoutGrid,
  List,
  RotateCcw,
  Search,
} from 'lucide-react';
import { CtaBanner } from '../components/CtaBanner';
import { ProjectThumbnail } from '../components/ProjectArtwork';
import { SpotlightCard } from '../components/SpotlightCard';
import { useAuth } from '../context/AuthContext';
import { ProjectCategory, ProjectItem } from '../types';

interface WorkPageProps {
  projects: ProjectItem[];
  initialTool?: string;
  onNavigate: (hash: string) => void;
  onPreviewProject: (project: ProjectItem) => void;
  onNotify: (text: string, tone?: 'default' | 'success' | 'error') => void;
}

type CatFilter = 'all' | ProjectCategory | 'saved';
type SortMode = 'newest' | 'oldest' | 'az';

export function WorkPage({
  projects,
  initialTool = 'all',
  onNavigate,
  onPreviewProject,
  onNotify,
}: WorkPageProps) {
  const { savedIds, toggleSaveProject } = useAuth();
  const [cat, setCat] = useState<CatFilter>('all');
  const [tool, setTool] = useState<string>(initialTool);
  const [year, setYear] = useState<string>('all');
  const [sort, setSort] = useState<SortMode>('newest');
  const [search, setSearch] = useState('');
  const [layoutMode, setLayoutMode] = useState<'grid' | 'list'>('grid');

  const allTools = useMemo(() => {
    const counts = new Map<string, number>();
    projects.forEach((p) =>
      p.stack.forEach((s) => counts.set(s, (counts.get(s) || 0) + 1)),
    );
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([name]) => name);
  }, [projects]);

  const allYears = useMemo(
    () => [...new Set(projects.map((p) => p.year))].sort((a, b) => b - a),
    [projects],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects
      .filter((p) => {
        if (cat === 'saved' && !savedIds.has(p.id)) return false;
        if (cat !== 'all' && cat !== 'saved' && p.cat !== cat) return false;
        if (tool !== 'all' && !p.stack.some((s) => s.toLowerCase() === tool.toLowerCase())) {
          return false;
        }
        if (year !== 'all' && String(p.year) !== year) return false;
        if (q) {
          const hay = `${p.title} ${p.tag} ${p.summary} ${p.stack.join(' ')}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sort === 'az') return a.title.localeCompare(b.title);
        if (sort === 'oldest') return a.year - b.year;
        return b.year - a.year;
      });
  }, [projects, cat, tool, year, sort, search, savedIds]);

  const hasFilters = cat !== 'all' || tool !== 'all' || year !== 'all' || search.trim() !== '';

  const resetFilters = () => {
    setCat('all');
    setTool('all');
    setYear('all');
    setSearch('');
    setSort('newest');
  };

  const handleToggleSave = async (project: ProjectItem) => {
    try {
      const added = await toggleSaveProject(project.id, project.title);
      onNotify(added ? `Saved: ${project.title}` : 'Removed from saved projects.', 'success');
    } catch {
      onNotify('Could not sync bookmark.', 'error');
    }
  };

  const categories: { id: CatFilter; label: string }[] = [
    { id: 'all', label: `All (${projects.length})` },
    { id: 'web', label: 'Web' },
    { id: 'design', label: 'UI design' },
    { id: 'javascript', label: 'JavaScript' },
    { id: 'saved', label: `Saved (${savedIds.size})` },
  ];

  return (
    <div>
      <section className="pb-8 pt-12 sm:pt-16">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-6">
          <p className="text-sm font-semibold" style={{ color: 'var(--coral)' }}>
            Selected work
          </p>
          <h1 className="font-display mt-2 text-4xl font-extrabold tracking-tight text-[var(--ink)] sm:text-5xl">
            Projects & interactive previews
          </h1>
          <p className="mt-4 max-w-[54ch] text-base text-[var(--soft)] sm:text-lg">
            Filter by discipline, tool, or year. Launch a live responsive preview right inside the
            page or open the full case study.
          </p>
        </div>
      </section>

      <section className="pb-14">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-6">
          {/* Interactive Filter Toolbar */}
          <div className="glass-surface mb-8 space-y-4 rounded-[26px] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                role="group"
                aria-label="Filter projects by category"
                className="flex flex-wrap items-center gap-1 rounded-xl bg-[var(--surface-subtle)] p-1"
              >
                {categories.map((c) => {
                  const active = cat === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setCat(c.id)}
                      className={`min-h-[36px] whitespace-nowrap rounded-lg px-3.5 text-xs font-semibold transition ${
                        active
                          ? 'bg-[var(--ink)] text-[var(--bg)] shadow-xs'
                          : 'text-[var(--soft)] hover:text-[var(--ink)]'
                      }`}
                    >
                      {c.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative min-w-[200px] flex-1 sm:w-[220px] sm:flex-none">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--soft)]" />
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search projects..."
                    aria-label="Search projects"
                    className="min-h-[38px] w-full rounded-full border border-[var(--line)] bg-[var(--surface-solid)] pl-9 pr-3.5 text-xs text-[var(--ink)] placeholder:text-[var(--soft)]"
                  />
                </div>

                <select
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  aria-label="Filter by year"
                  className="min-h-[38px] rounded-full border border-[var(--line)] bg-[var(--surface-solid)] px-3.5 text-xs font-medium text-[var(--ink)]"
                >
                  <option value="all">All years</option>
                  {allYears.map((y) => (
                    <option key={y} value={String(y)}>
                      {y}
                    </option>
                  ))}
                </select>

                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as SortMode)}
                  aria-label="Sort projects"
                  className="min-h-[38px] rounded-full border border-[var(--line)] bg-[var(--surface-solid)] px-3.5 text-xs font-medium text-[var(--ink)]"
                >
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                  <option value="az">Title A to Z</option>
                </select>

                <div className="hidden items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--surface-solid)] p-0.5 sm:flex">
                  <button
                    type="button"
                    onClick={() => setLayoutMode('grid')}
                    aria-label="Grid layout"
                    aria-pressed={layoutMode === 'grid'}
                    className={`grid h-8 w-8 place-items-center rounded-full transition ${
                      layoutMode === 'grid'
                        ? 'bg-[var(--ink)] text-[var(--bg)]'
                        : 'text-[var(--soft)] hover:text-[var(--ink)]'
                    }`}
                  >
                    <LayoutGrid className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLayoutMode('list')}
                    aria-label="Showcase list layout"
                    aria-pressed={layoutMode === 'list'}
                    className={`grid h-8 w-8 place-items-center rounded-full transition ${
                      layoutMode === 'list'
                        ? 'bg-[var(--ink)] text-[var(--bg)]'
                        : 'text-[var(--soft)] hover:text-[var(--ink)]'
                    }`}
                  >
                    <List className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Tool filter row */}
            <div className="flex flex-wrap items-center gap-1.5 border-t border-[var(--line)] pt-3">
              <span className="mr-1 text-xs font-medium text-[var(--soft)]">Tool:</span>
              <button
                type="button"
                aria-pressed={tool === 'all'}
                onClick={() => setTool('all')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                  tool === 'all'
                    ? 'bg-[var(--violet)] text-white'
                    : 'text-[var(--soft)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]'
                }`}
              >
                All tools
              </button>
              {allTools.map((t) => {
                const active = tool.toLowerCase() === t.toLowerCase();
                return (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setTool(active ? 'all' : t)}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition ${
                      active
                        ? 'bg-[var(--violet)] text-white'
                        : 'text-[var(--soft)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {t}
                  </button>
                );
              })}
              {hasFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="ml-auto inline-flex items-center gap-1 text-xs font-semibold hover:underline"
                  style={{ color: 'var(--link)' }}
                >
                  <RotateCcw className="h-3 w-3" /> Reset filters
                </button>
              )}
            </div>
          </div>

          {/* Result summary */}
          <p className="mb-5 text-xs font-medium text-[var(--soft)] tabular-nums">
            Showing {filtered.length} of {projects.length} projects
          </p>

          {filtered.length === 0 ? (
            <div className="glass-surface rounded-[26px] p-12 text-center">
              <p className="font-display text-xl font-bold text-[var(--ink)]">No matching projects</p>
              <p className="mt-2 text-sm text-[var(--soft)]">
                Try clearing a filter or searching with a different keyword.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[var(--ink)] px-5 text-xs font-semibold text-[var(--bg)]"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Show all projects
              </button>
            </div>
          ) : (
            <div
              className={
                layoutMode === 'grid'
                  ? 'grid gap-6 md:grid-cols-2 lg:grid-cols-3'
                  : 'grid gap-5'
              }
            >
              {filtered.map((project) => {
                const saved = savedIds.has(project.id);
                return (
                  <motion.div
                    key={project.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                  >
                      <SpotlightCard
                        className={`glass-surface group h-full overflow-hidden rounded-[26px] p-4 ${
                          layoutMode === 'list'
                            ? 'grid items-center gap-6 md:grid-cols-[360px_1fr]'
                            : 'flex flex-col'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => onPreviewProject(project)}
                          aria-label={`Preview ${project.title}`}
                          className="block w-full p-0 text-left"
                        >
                          <ProjectThumbnail
                            project={project}
                            className="aspect-[4/3] w-full"
                          />
                        </button>

                        <div className="flex h-full flex-col p-2 pt-3 md:p-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-medium text-[var(--soft)]">
                              {project.tag} · {project.year}
                              {!project.published ? ' · Draft' : ''}
                            </p>
                            <button
                              type="button"
                              onClick={() => handleToggleSave(project)}
                              aria-label={saved ? `Remove ${project.title} from saved` : `Save ${project.title}`}
                              aria-pressed={saved}
                              className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-[var(--soft)] transition hover:bg-[var(--surface-subtle)] hover:text-[var(--coral)]"
                            >
                              <Bookmark
                                className={`h-4 w-4 ${saved ? 'fill-[var(--coral)] text-[var(--coral)]' : ''}`}
                              />
                            </button>
                          </div>

                          <h2 className="font-display mt-1 text-2xl font-bold text-[var(--ink)]">
                            {project.title}
                          </h2>
                          <p className="mt-2 text-sm leading-relaxed text-[var(--soft)]">
                            {project.summary}
                          </p>

                          <p className="mb-5 mt-3 text-xs text-[var(--soft)]">
                            {project.stack.join(' · ')}
                          </p>

                          <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-4">
                            <button
                              type="button"
                              onClick={() => onPreviewProject(project)}
                              className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-full bg-[var(--ink)] px-4 text-xs font-semibold text-[var(--bg)] transition hover:opacity-90"
                            >
                              <Eye className="h-3.5 w-3.5" /> Live preview
                            </button>
                            <button
                              type="button"
                              onClick={() => onNavigate(`#/work/${project.id}`)}
                              className="inline-flex items-center gap-1 text-xs font-semibold hover:underline"
                              style={{ color: 'var(--link)' }}
                            >
                              Full story <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </SpotlightCard>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <CtaBanner onNavigate={onNavigate} />
    </div>
  );
}
