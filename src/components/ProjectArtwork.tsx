import { useState } from 'react';
import { Check, ExternalLink, Heart, Layers, Menu, Plus, Sparkles } from 'lucide-react';
import { PROJECT_GRADIENTS } from '../data/portfolioData';
import { ProjectItem } from '../types';

export type PreviewViewport = 'desktop' | 'tablet' | 'mobile';

interface ProjectThumbnailProps {
  project: ProjectItem;
  className?: string;
}

export function ProjectThumbnail({ project, className = '' }: ProjectThumbnailProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const grad = PROJECT_GRADIENTS[project.accent] || PROJECT_GRADIENTS.ocean;

  if (project.coverUrl && !imgFailed) {
    return (
      <div
        className={`relative overflow-hidden rounded-2xl ${className}`}
        style={{ background: grad }}
      >
        <img
          src={project.coverUrl}
          alt={`${project.title} preview`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden rounded-2xl p-4 sm:p-5 ${className}`}
      style={{ background: grad }}
    >
      {/* Compact stylized mini browser / UI mockup */}
      <div className="flex h-full w-full flex-col overflow-hidden rounded-xl border border-white/30 bg-white/95 text-[#14172a] shadow-lg transition duration-300 group-hover:scale-[1.02]">
        <div className="flex items-center justify-between border-b border-slate-200/80 bg-slate-50 px-3 py-2">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-rose-400" />
            <span className="h-2 w-2 rounded-full bg-amber-400" />
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
          </div>
          <span className="font-mono text-[10px] text-slate-500">{project.tag}</span>
        </div>

        <div className="flex flex-1 flex-col justify-between gap-2.5 p-3.5">
          {project.previewKey === 'figma' ? (
            <div className="relative grid flex-1 grid-cols-12 gap-2 rounded-lg border border-dashed border-orange-300 bg-orange-50/40 p-2.5">
              <div className="col-span-4 space-y-1.5 rounded-md bg-white p-2 shadow-xs">
                <div className="h-2 w-10 rounded bg-slate-800" />
                <div className="h-1.5 w-full rounded bg-slate-200" />
                <div className="h-1.5 w-4/5 rounded bg-slate-200" />
                <div className="mt-2 h-4 w-full rounded bg-orange-500/85" />
              </div>
              <div className="col-span-8 flex flex-col gap-1.5 rounded-md border border-violet-300 bg-white p-2 shadow-xs">
                <div className="h-2 w-16 rounded bg-violet-600" />
                <div className="grid flex-1 grid-cols-2 gap-1.5">
                  <div className="rounded bg-amber-200/80" />
                  <div className="rounded bg-rose-200/80" />
                </div>
              </div>
            </div>
          ) : project.previewKey === 'interactive' ? (
            <div className="flex flex-1 flex-col justify-between gap-2">
              <div className="flex items-center justify-between rounded-lg bg-emerald-50 p-2.5">
                <div>
                  <div className="h-1.5 w-12 rounded bg-emerald-700/40" />
                  <div className="mt-1 font-mono text-sm font-bold text-emerald-700">128</div>
                </div>
                <div className="rounded-md bg-emerald-600 px-2.5 py-1 text-[10px] font-semibold text-white">
                  + Boost
                </div>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                <div className="h-7 rounded-md bg-slate-900" />
                <div className="h-7 rounded-md bg-slate-100" />
                <div className="h-7 rounded-md bg-sky-100" />
              </div>
            </div>
          ) : project.previewKey === 'cafe' ? (
            <div className="grid flex-1 grid-cols-5 gap-2">
              <div className="col-span-2 flex flex-col justify-end rounded-lg bg-gradient-to-b from-rose-500 to-orange-400 p-2 text-white">
                <span className="font-display text-[11px] font-bold leading-tight">Iced Latte</span>
                <span className="font-mono text-[9px] opacity-90">$2.50</span>
              </div>
              <div className="col-span-3 space-y-1.5">
                <div className="flex items-center justify-between rounded-md bg-slate-100 px-2 py-1.5 text-[10px] font-semibold">
                  <span>Matcha Oat</span>
                  <span className="font-mono">$3.00</span>
                </div>
                <div className="flex items-center justify-between rounded-md bg-slate-100 px-2 py-1.5 text-[10px] font-semibold">
                  <span>Palm Cold Brew</span>
                  <span className="font-mono">$2.80</span>
                </div>
                <div className="flex items-center justify-between rounded-md bg-slate-100 px-2 py-1.5 text-[10px] font-semibold">
                  <span>Jasmine Tea</span>
                  <span className="font-mono">$1.90</span>
                </div>
              </div>
            </div>
          ) : project.previewKey === 'tracker' ? (
            <div className="space-y-1.5">
              {['Tailwind grid homework', 'Figma wireframes v2', 'Python loops quiz'].map((row, idx) => (
                <div
                  key={row}
                  className="flex items-center gap-2 rounded-md border border-slate-200/80 px-2 py-1.5 text-[10px]"
                >
                  <span
                    className={`grid h-3.5 w-3.5 place-items-center rounded ${
                      idx === 0 ? 'bg-amber-500 text-white' : 'border border-slate-300'
                    }`}
                  >
                    {idx === 0 && <Check className="h-2.5 w-2.5" />}
                  </span>
                  <span className={idx === 0 ? 'text-slate-400 line-through' : 'font-medium text-slate-700'}>
                    {row}
                  </span>
                </div>
              ))}
            </div>
          ) : project.previewKey === 'campus' ? (
            <div className="flex flex-1 flex-col justify-between gap-2">
              <div className="rounded-lg bg-gradient-to-r from-violet-600 to-fuchsia-500 p-2.5 text-white">
                <div className="text-[10px] font-semibold opacity-85">SETECH Web Club</div>
                <div className="font-display text-xs font-bold">Saturday UI Workshop</div>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <div className="rounded-md bg-slate-100 p-2">
                  <div className="text-[9px] font-semibold text-violet-700">WED · 14:00</div>
                  <div className="mt-0.5 h-1.5 w-4/5 rounded bg-slate-400" />
                </div>
                <div className="rounded-md bg-slate-100 p-2">
                  <div className="text-[9px] font-semibold text-fuchsia-700">FRI · 16:00</div>
                  <div className="mt-0.5 h-1.5 w-3/4 rounded bg-slate-400" />
                </div>
              </div>
            </div>
          ) : (
            /* Default / responsive */
            <div className="flex flex-1 flex-col justify-between gap-2">
              <div className="flex items-center justify-between">
                <div className="h-2.5 w-14 rounded-full bg-slate-900" />
                <div className="flex gap-1.5">
                  <div className="h-1.5 w-6 rounded-full bg-slate-300" />
                  <div className="h-1.5 w-6 rounded-full bg-slate-300" />
                  <div className="h-1.5 w-6 rounded-full bg-sky-500" />
                </div>
              </div>
              <div className="rounded-lg bg-slate-900 p-2.5 text-white">
                <div className="h-2 w-24 rounded bg-white/90" />
                <div className="mt-1.5 h-1.5 w-36 rounded bg-white/50" />
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                <div className="h-9 rounded-md bg-sky-100" />
                <div className="h-9 rounded-md bg-violet-100" />
                <div className="h-9 rounded-md bg-emerald-100" />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface InteractiveProjectPreviewProps {
  project: ProjectItem;
  viewport: PreviewViewport;
}

export function InteractiveProjectPreview({
  project,
  viewport,
}: InteractiveProjectPreviewProps) {
  const isMobile = viewport === 'mobile';
  const isTablet = viewport === 'tablet';
  const [navOpen, setNavOpen] = useState(false);
  const [demoHue, setDemoHue] = useState('#3b82f6');
  const [showGuides, setShowGuides] = useState(true);
  const [selectedLayer, setSelectedLayer] = useState<'hero' | 'card' | 'button'>('card');
  const [counter, setCounter] = useState(12);
  const [demoTab, setDemoTab] = useState<'all' | 'ui' | 'code'>('all');
  const [clubDay, setClubDay] = useState<'Mon' | 'Wed' | 'Fri'>('Wed');
  const [rsvped, setRsvped] = useState(false);
  const [cafeCat, setCafeCat] = useState<'All' | 'Coffee' | 'Matcha'>('All');
  const [likedDrinks, setLikedDrinks] = useState<string[]>(['Iced Palm Latte']);
  const [tasks, setTasks] = useState([
    { id: 1, label: 'Build responsive navbar in Tailwind CSS', subject: 'Web', done: true },
    { id: 2, label: 'Share Figma landing frame with team', subject: 'Design', done: false },
    { id: 3, label: 'Practice Python lists and loops', subject: 'Python', done: false },
  ]);
  const [newTask, setNewTask] = useState('');

  const gridCols = isMobile ? 'grid-cols-1' : isTablet ? 'grid-cols-2' : 'grid-cols-3';

  if (project.previewKey === 'figma') {
    const specs = {
      hero: { name: 'Hero Frame', size: '1120 × 280', padding: '32px', radius: '16px' },
      card: { name: 'Feature Card', size: '340 × 180', padding: '20px', radius: '14px' },
      button: { name: 'Primary Button', size: '164 × 44', padding: '10px 22px', radius: '999px' },
    }[selectedLayer];

    return (
      <div className="bg-slate-100 p-4 text-slate-900 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 font-semibold">
            <Layers className="h-4 w-4 text-orange-500" />
            <span>Interactive prototype canvas — click a frame to inspect</span>
          </div>
          <button
            type="button"
            onClick={() => setShowGuides((v) => !v)}
            className={`rounded-md px-2.5 py-1 text-xs font-semibold transition ${
              showGuides ? 'bg-orange-500 text-white' : 'bg-white text-slate-700 border border-slate-300'
            }`}
          >
            {showGuides ? 'Grid guides: On' : 'Grid guides: Off'}
          </button>
        </div>

        <div className={`grid gap-4 ${isMobile ? 'grid-cols-1' : 'grid-cols-[1fr_200px]'}`}>
          <div
            className="space-y-3 rounded-xl bg-white p-4 shadow-sm"
            style={
              showGuides
                ? {
                    backgroundImage:
                      'linear-gradient(to right, rgba(255,107,74,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,107,74,0.12) 1px, transparent 1px)',
                    backgroundSize: '20px 20px',
                  }
                : undefined
            }
          >
            <button
              type="button"
              onClick={() => setSelectedLayer('hero')}
              className={`block w-full rounded-xl p-4 text-left transition ${
                selectedLayer === 'hero'
                  ? 'ring-2 ring-orange-500 bg-orange-50/90'
                  : 'border border-slate-200 bg-slate-50/80 hover:border-orange-300'
              }`}
            >
              <p className="text-xs font-semibold text-orange-600">Hero section</p>
              <p className="mt-1 font-display text-lg font-bold">Structured layout blueprint</p>
            </button>
            <button
              type="button"
              onClick={() => setSelectedLayer('card')}
              className={`grid w-full gap-2 rounded-xl p-3 text-left transition ${
                isMobile ? 'grid-cols-1' : 'grid-cols-2'
              } ${
                selectedLayer === 'card'
                  ? 'ring-2 ring-violet-500 bg-violet-50/90'
                  : 'border border-slate-200 bg-white hover:border-violet-300'
              }`}
            >
              <div className="rounded-lg bg-amber-100 p-3 text-xs font-semibold">Auto-layout A</div>
              <div className="rounded-lg bg-rose-100 p-3 text-xs font-semibold">Auto-layout B</div>
            </button>
            <button
              type="button"
              onClick={() => setSelectedLayer('button')}
              className={`inline-flex rounded-full px-5 py-2 text-xs font-semibold text-white transition ${
                selectedLayer === 'button' ? 'ring-2 ring-sky-500 ring-offset-2' : ''
              }`}
              style={{ background: demoHue }}
            >
              Primary CTA
            </button>
          </div>

          <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-3.5 text-xs">
            <p className="font-semibold text-slate-900">{specs.name}</p>
            <dl className="space-y-1.5 font-mono text-[11px] tabular-nums">
              <div className="flex justify-between">
                <dt className="text-slate-500">Size</dt>
                <dd>{specs.size}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Padding</dt>
                <dd>{specs.padding}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Radius</dt>
                <dd>{specs.radius}</dd>
              </div>
            </dl>
            <div className="border-t border-slate-200 pt-2.5">
              <p className="mb-1.5 text-slate-500">Button token</p>
              <div className="flex gap-1.5">
                {['#ff6b4a', '#7b5cff', '#1eb990', '#3b82f6'].map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Set swatch ${hex}`}
                    onClick={() => setDemoHue(hex)}
                    className={`h-6 w-6 rounded-full transition ${
                      demoHue === hex ? 'scale-110 ring-2 ring-slate-900 ring-offset-1' : ''
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (project.previewKey === 'interactive') {
    const cards = [
      { id: 'c1', type: 'ui', title: 'Live Theme Switch', desc: 'Instant dark and light palette swaps.' },
      { id: 'c2', type: 'code', title: 'Debounced Filter', desc: 'Fast matching without page reloads.' },
      { id: 'c3', type: 'ui', title: 'Spring Drawer', desc: 'Responsive off-canvas navigation panel.' },
    ].filter((c) => demoTab === 'all' || c.type === demoTab);

    return (
      <div className="space-y-4 bg-white p-5 text-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-emerald-50 p-4">
          <div>
            <p className="text-xs font-semibold text-emerald-700">Interactive state counter</p>
            <p className="font-mono text-2xl font-bold tabular-nums text-emerald-950">{counter} interactions</p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setCounter((n) => Math.max(0, n - 1))}
              className="rounded-lg border border-emerald-300 bg-white px-3 py-1.5 text-xs font-semibold hover:bg-emerald-100"
            >
              -1
            </button>
            <button
              type="button"
              onClick={() => setCounter((n) => n + 1)}
              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              +1 Click
            </button>
          </div>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 w-fit">
          {(['all', 'ui', 'code'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setDemoTab(tab)}
              className={`rounded-md px-3 py-1 text-xs font-semibold capitalize transition ${
                demoTab === tab ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className={`grid gap-3 ${gridCols}`}>
          {cards.map((item) => (
            <div key={item.id} className="rounded-xl border border-slate-200 p-3.5">
              <p className="font-display text-sm font-bold">{item.title}</p>
              <p className="mt-1 text-xs text-slate-600">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (project.previewKey === 'campus') {
    const schedule = {
      Mon: { time: '14:00 – 15:30', topic: 'HTML Semantics & Accessibility Basics', room: 'Lab 204' },
      Wed: { time: '15:00 – 16:45', topic: 'Tailwind CSS Grid & Card Systems', room: 'Lab 301' },
      Fri: { time: '16:00 – 17:30', topic: 'GitHub Pull Requests & Team Review', room: 'Hall B' },
    }[clubDay];

    return (
      <div className="space-y-4 bg-white p-5 text-slate-900">
        <div className="rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 p-5 text-white">
          <p className="text-xs font-medium text-white/85">SETECH Institute · Phnom Penh</p>
          <h4 className="mt-1 font-display text-xl font-bold">Student Web Design Club</h4>
          <p className="mt-1 text-xs text-white/90">Weekly peer workshops on layouts, CSS and teamwork.</p>
        </div>
        <div className="flex gap-2">
          {(['Mon', 'Wed', 'Fri'] as const).map((day) => (
            <button
              key={day}
              type="button"
              onClick={() => {
                setClubDay(day);
                setRsvped(false);
              }}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
                clubDay === day ? 'bg-violet-600 text-white' : 'bg-slate-100 text-slate-700'
              }`}
            >
              {day}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4">
          <div>
            <p className="font-mono text-xs text-violet-600 tabular-nums">
              {clubDay} · {schedule.time} · {schedule.room}
            </p>
            <p className="mt-1 font-display text-base font-bold">{schedule.topic}</p>
          </div>
          <button
            type="button"
            onClick={() => setRsvped((v) => !v)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              rsvped ? 'bg-emerald-600 text-white' : 'bg-slate-900 text-white'
            }`}
          >
            {rsvped ? 'Seat saved' : 'Reserve seat'}
          </button>
        </div>
      </div>
    );
  }

  if (project.previewKey === 'cafe') {
    const drinks = [
      { name: 'Iced Palm Latte', cat: 'Coffee', price: '$2.50', note: 'Roasted espresso with Kampot palm sugar' },
      { name: 'Ceremonial Matcha', cat: 'Matcha', price: '$3.10', note: 'Whisked Uji matcha over cold oat milk' },
      { name: 'Honey Cold Brew', cat: 'Coffee', price: '$2.80', note: '16-hour slow brew with wildflower honey' },
      { name: 'Strawberry Matcha', cat: 'Matcha', price: '$3.40', note: 'Layered berry puree and creamy green tea' },
    ].filter((d) => cafeCat === 'All' || d.cat === cafeCat);

    const toggleLike = (name: string) =>
      setLikedDrinks((prev) =>
        prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name],
      );

    return (
      <div className="space-y-4 bg-[#fffaf7] p-5 text-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-display text-lg font-bold text-rose-700">Mekong Roast Menu</p>
            <p className="text-xs text-slate-600">Favorites saved: {likedDrinks.length}</p>
          </div>
          <div className="flex gap-1.5">
            {(['All', 'Coffee', 'Matcha'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCafeCat(cat)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  cafeCat === cat ? 'bg-rose-600 text-white' : 'border border-rose-200 bg-white text-slate-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
        <div className={`grid gap-2.5 ${isMobile ? 'grid-cols-1' : 'grid-cols-2'}`}>
          {drinks.map((drink) => {
            const liked = likedDrinks.includes(drink.name);
            return (
              <div key={drink.name} className="flex items-start justify-between gap-2 rounded-xl border border-rose-100 bg-white p-3.5">
                <div>
                  <p className="font-display text-sm font-bold">{drink.name}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{drink.note}</p>
                  <p className="mt-1.5 font-mono text-xs font-semibold text-rose-600 tabular-nums">{drink.price}</p>
                </div>
                <button
                  type="button"
                  onClick={() => toggleLike(drink.name)}
                  aria-label={`Favorite ${drink.name}`}
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-slate-200 hover:border-rose-300"
                >
                  <Heart className={`h-3.5 w-3.5 ${liked ? 'fill-rose-500 text-rose-500' : 'text-slate-400'}`} />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (project.previewKey === 'tracker') {
    const doneCount = tasks.filter((t) => t.done).length;
    const handleAdd = (e: React.FormEvent) => {
      e.preventDefault();
      const trimmed = newTask.trim();
      if (!trimmed) return;
      setTasks((prev) => [{ id: Date.now(), label: trimmed, subject: 'Study', done: false }, ...prev]);
      setNewTask('');
    };
    return (
      <div className="space-y-3.5 bg-white p-5 text-slate-900">
        <div className="flex items-center justify-between">
          <p className="font-display text-base font-bold">MIS Assignment Checklist</p>
          <span className="font-mono text-xs text-amber-700 tabular-nums">
            {doneCount}/{tasks.length} complete
          </span>
        </div>
        <form onSubmit={handleAdd} className="flex gap-2">
          <input
            type="text"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            placeholder="Try adding a study task..."
            className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400"
          >
            <Plus className="h-3.5 w-3.5" /> Add
          </button>
        </form>
        <div className="space-y-1.5">
          {tasks.map((task) => (
            <button
              key={task.id}
              type="button"
              onClick={() =>
                setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, done: !t.done } : t)))
              }
              className="flex w-full items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2 text-left text-xs hover:bg-slate-50"
            >
              <span className="flex items-center gap-2.5">
                <span
                  className={`grid h-4 w-4 place-items-center rounded ${
                    task.done ? 'bg-emerald-500 text-white' : 'border border-slate-300'
                  }`}
                >
                  {task.done && <Check className="h-3 w-3" />}
                </span>
                <span className={task.done ? 'text-slate-400 line-through' : 'font-medium'}>
                  {task.label}
                </span>
              </span>
              <span className="text-[11px] text-slate-500">{task.subject}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (project.previewKey === 'custom' && project.demoUrl) {
    return (
      <div className="space-y-4 bg-white p-6 text-center text-slate-900">
        <ProjectThumbnail project={project} className="mx-auto aspect-[16/9] max-w-lg" />
        <p className="mx-auto max-w-md text-sm text-slate-600">{project.summary}</p>
        <a
          href={project.demoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2 text-xs font-semibold text-white no-underline hover:opacity-90"
        >
          Visit external preview <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    );
  }

  /* Responsive adaptive website demo */
  return (
    <div className="bg-white text-slate-900">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
        <span className="font-display text-sm font-bold">Leapheng Studio</span>
        {isMobile ? (
          <button
            type="button"
            onClick={() => setNavOpen((v) => !v)}
            aria-label="Toggle preview menu"
            className="grid h-8 w-8 place-items-center rounded-md border border-slate-200"
          >
            <Menu className="h-4 w-4" />
          </button>
        ) : (
          <div className="flex items-center gap-4 text-xs font-medium text-slate-600">
            <span>Home</span>
            <span>Layouts</span>
            <span>Components</span>
            <span
              className="rounded-full px-3 py-1 text-white"
              style={{ backgroundColor: demoHue }}
            >
              Contact
            </span>
          </div>
        )}
      </div>
      {isMobile && navOpen && (
        <div className="flex flex-col gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-medium">
          <span>Home</span>
          <span>Layouts</span>
          <span>Components</span>
        </div>
      )}
      <div className="space-y-4 p-5">
        <div
          className="rounded-2xl p-5 text-white transition-colors duration-300"
          style={{ background: `linear-gradient(135deg, ${demoHue}, #7b5cff)` }}
        >
          <p className="text-xs text-white/85">
            Active viewport: {viewport} ({isMobile ? '1 col' : isTablet ? '2 cols' : '3 cols'})
          </p>
          <h4 className="mt-1 font-display text-xl font-bold">Fluid responsive web grid</h4>
          <p className="mt-1 text-xs text-white/90">
            Switch Desktop, Tablet, or Mobile above to watch the navigation and grid adapt live.
          </p>
          <div className="mt-3 flex items-center gap-2">
            {['#2da8f6', '#ff6b4a', '#1eb990', '#ec4899'].map((c) => (
              <button
                key={c}
                type="button"
                aria-label={`Preview accent ${c}`}
                onClick={() => setDemoHue(c)}
                className={`h-5 w-5 rounded-full border-2 border-white transition ${
                  demoHue === c ? 'scale-125' : 'opacity-80'
                }`}
                style={{ backgroundColor: c }}
              />
            ))}
            <span className="ml-1 inline-flex items-center gap-1 text-[11px] text-white/90">
              <Sparkles className="h-3 w-3" /> Try colors
            </span>
          </div>
        </div>
        <div className={`grid gap-3 ${gridCols}`}>
          {[
            { t: 'Mobile-first flow', d: 'Comfortable spacing and single-line buttons on phones.' },
            { t: 'Tailwind utilities', d: 'Consistent typography scale and subtle borders.' },
            { t: 'Bootstrap ready', d: 'Clean cards, tabs and accessible accordions.' },
          ].map((b) => (
            <div key={b.t} className="rounded-xl border border-slate-200 p-3.5">
              <p className="font-display text-sm font-bold">{b.t}</p>
              <p className="mt-1 text-xs text-slate-600">{b.d}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
