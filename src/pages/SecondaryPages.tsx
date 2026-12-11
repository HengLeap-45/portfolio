import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Code2,
  Palette,
  PenTool,
  Search,
  X,
} from 'lucide-react';
import { CtaBanner } from '../components/CtaBanner';
import { SpotlightCard } from '../components/SpotlightCard';
import { StudioPortrait } from '../components/StudioPortrait';
import {
  FAQS,
  NOTES,
  OWNER_INFO,
  PLANS,
  PROCESS_STEPS,
  SERVICES,
  SKILL_GROUPS,
  TIMELINE,
  VALUES,
} from '../data/portfolioData';
import { CertificateItem, NotePost } from '../types';

const SERVICE_ICONS = [PenTool, Code2, Palette];

/* ==================== SERVICES PAGE ==================== */
export function ServicesPage({ onNavigate }: { onNavigate: (hash: string) => void }) {
  const [openIdx, setOpenIdx] = useState<number>(0);

  return (
    <div>
      <section className="pb-10 pt-12 sm:pt-16">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-6">
          <p className="text-sm font-semibold" style={{ color: 'var(--mint)' }}>
            What I do
          </p>
          <h1 className="font-display mt-2 text-4xl font-extrabold tracking-tight text-[var(--ink)] sm:text-5xl">
            Services built around your goals
          </h1>
          <p className="mt-4 max-w-[54ch] text-base text-[var(--soft)] sm:text-lg">
            Choose one service or combine them. Each project starts with clear structure, timeline,
            and deliverables.
          </p>
        </div>
      </section>

      <section className="pb-14">
        <div className="mx-auto grid max-w-[1160px] gap-6 px-5 sm:px-6 md:grid-cols-3">
          {SERVICES.map((service, i) => {
            const Icon = SERVICE_ICONS[i % SERVICE_ICONS.length];
            return (
              <SpotlightCard
                key={service.id}
                className="glass-surface flex flex-col rounded-[28px] p-7"
              >
                <div
                  className="grid h-13 w-13 place-items-center rounded-2xl text-[#121526]"
                  style={{ background: service.colorVar }}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="font-display mt-5 text-2xl font-bold text-[var(--ink)]">
                  {service.title}
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--soft)]">{service.text}</p>
                <p className="font-display mt-auto pt-6 text-xl font-bold text-[var(--ink)]">
                  {service.price}
                </p>
              </SpotlightCard>
            );
          })}
        </div>
      </section>

      <section className="py-10">
        <div className="mx-auto grid max-w-[1160px] gap-12 px-5 sm:px-6 lg:grid-cols-2">
          <div>
            <p className="text-sm font-semibold" style={{ color: 'var(--violet)' }}>
              Details
            </p>
            <h2 className="font-display mt-1.5 text-3xl font-bold text-[var(--ink)]">
              What is included
            </h2>
            <div className="glass-surface mt-6 divide-y divide-[var(--line)] overflow-hidden rounded-[26px]">
              {SERVICES.map((service, i) => {
                const open = openIdx === i;
                return (
                  <div key={service.id}>
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => setOpenIdx(open ? -1 : i)}
                      className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left font-display text-lg font-bold text-[var(--ink)] transition hover:bg-[var(--surface-subtle)]"
                    >
                      <span>{service.title}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[var(--soft)] transition-transform duration-200 ${
                          open ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {open && (
                        <motion.div
                          key={`service-panel-${service.id}`}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <ul className="space-y-2.5 px-6 pb-5 text-sm text-[var(--soft)]">
                            {service.items.map((item) => (
                              <li key={item} className="flex items-start gap-2.5">
                                <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--mint)]" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
            <button
              type="button"
              onClick={() => onNavigate('#/pricing')}
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
              style={{ color: 'var(--link)' }}
            >
              Try the interactive budget guide <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div>
            <p className="text-sm font-semibold" style={{ color: 'var(--sky)' }}>
              Process
            </p>
            <h2 className="font-display mt-1.5 text-3xl font-bold text-[var(--ink)]">
              How a project runs
            </h2>
            <ol className="mt-6 grid list-none gap-4 p-0">
              {PROCESS_STEPS.map((step) => (
                <li
                  key={step.num}
                  className="glass-surface flex items-start gap-5 rounded-2xl p-5"
                >
                  <span
                    className="font-display shrink-0 text-3xl font-extrabold tabular-nums"
                    style={{ color: step.color }}
                  >
                    {step.num}.
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-bold text-[var(--ink)]">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-sm text-[var(--soft)]">{step.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <CtaBanner onNavigate={onNavigate} />
    </div>
  );
}

/* ==================== ABOUT PAGE ==================== */
interface AboutPageProps {
  photoUrl?: string;
  onNavigate: (hash: string, toolFilter?: string) => void;
  onOpenProfile: () => void;
}

export function AboutPage({ photoUrl, onNavigate, onOpenProfile }: AboutPageProps) {
  return (
    <div>
      <section className="pb-10 pt-12 sm:pt-16">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-6">
          <p className="text-sm font-semibold" style={{ color: 'var(--violet)' }}>
            About me
          </p>
          <h1 className="font-display mt-2 text-4xl font-extrabold tracking-tight text-[var(--ink)] sm:text-5xl">
            Small team spirit, big curiosity
          </h1>
          <p className="mt-4 max-w-[54ch] text-base text-[var(--soft)] sm:text-lg">
            I plan layouts thoughtfully in Figma and build responsive pages with HTML, CSS, Tailwind
            CSS, Bootstrap, and JavaScript.
          </p>
        </div>
      </section>

      <section className="pb-14">
        <div className="mx-auto grid max-w-[1160px] gap-12 px-5 sm:px-6 lg:grid-cols-2">
          <div className="glass-surface rounded-[28px] p-7 sm:p-9">
            <h2 className="font-display text-3xl font-bold text-[var(--ink)]">My story</h2>
            <div className="mt-5 space-y-4 text-base leading-relaxed text-[var(--soft)]">
              <p>
                I am a Management Information System student at SETECH Institute in Phnom Penh with
                a strong passion for web design and front-end development.
              </p>
              <p>
                I enjoy learning new technologies, crafting interfaces that feel intuitive on both
                phones and desktops, and collaborating with classmates on team builds.
              </p>
              <p>
                Outside class, I continue practicing Python, graphic design in Photoshop, and clean
                project workflows on GitHub.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('#/certificates')}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[var(--ink)] px-5 text-xs font-semibold text-[var(--bg)]"
              >
                View certificates <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('#/blog')}
                className="inline-flex min-h-[40px] items-center rounded-full border border-[var(--line-strong)] px-5 text-xs font-semibold text-[var(--ink)]"
              >
                Read learning notes
              </button>
            </div>
          </div>

          <div>
            <h2 className="font-display text-3xl font-bold text-[var(--ink)]">Education & path</h2>
            <ol className="relative mt-6 space-y-7 pl-7 before:absolute before:bottom-2 before:left-[7px] before:top-2 before:w-px before:bg-[var(--line-strong)]">
              {TIMELINE.map((item) => (
                <li key={item.title} className="relative">
                  <span
                    className="absolute -left-7 top-1.5 h-3.5 w-3.5 rounded-full ring-4 ring-[var(--bg)]"
                    style={{ background: item.color }}
                  />
                  <p className="font-mono text-xs font-semibold tabular-nums" style={{ color: item.color }}>
                    {item.period}
                  </p>
                  <h3 className="font-display mt-1 text-xl font-bold text-[var(--ink)]">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-[var(--soft)]">{item.desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="py-10">
        <div className="mx-auto grid max-w-[1160px] gap-12 px-5 sm:px-6 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-3xl font-bold text-[var(--ink)]">Strengths & tools</h2>
            <p className="mt-2 text-sm text-[var(--soft)]">
              Click any tool to filter matching portfolio projects.
            </p>
            <div className="mt-6 space-y-5">
              {SKILL_GROUPS.map((group) => (
                <div key={group.label} className="glass-surface rounded-2xl p-5">
                  <p className="text-xs font-semibold" style={{ color: group.color }}>
                    {group.label}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {group.items.map((skill) => (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => onNavigate('#/work', skill)}
                        className="rounded-lg border border-[var(--line)] bg-[var(--surface-solid)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] transition hover:border-[var(--ink)] hover:-translate-y-0.5"
                      >
                        {skill}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="font-display text-3xl font-bold text-[var(--ink)]">Values</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {VALUES.map((val) => (
                <SpotlightCard key={val.title} className="glass-surface rounded-[24px] p-6">
                  <span
                    className="mb-3 block h-1.5 w-10 rounded-full"
                    style={{ background: val.color }}
                  />
                  <h3 className="font-display text-xl font-bold text-[var(--ink)]">{val.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--soft)]">{val.desc}</p>
                </SpotlightCard>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="py-12">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-6">
          <p className="text-sm font-semibold" style={{ color: 'var(--pink)' }}>
            Profile
          </p>
          <h2 className="font-display mt-1.5 text-3xl font-bold text-[var(--ink)]">Who I am</h2>
          <div className="mt-6 max-w-[380px]">
            <StudioPortrait
              photoUrl={photoUrl}
              onClick={onOpenProfile}
              className="aspect-square"
            />
          </div>
        </div>
      </section>

      <CtaBanner onNavigate={onNavigate} />
    </div>
  );
}

/* ==================== PRICING PAGE ==================== */
interface PricingPageProps {
  certificates: CertificateItem[];
  onNavigate: (hash: string) => void;
}

export function PricingPage({ certificates, onNavigate }: PricingPageProps) {
  const [billing, setBilling] = useState<'project' | 'retainer'>('project');
  const [pages, setPages] = useState(5);
  const [features, setFeatures] = useState(2);
  const [weeks, setWeeks] = useState(6);
  const [faqQuery, setFaqQuery] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  const daysLeft = useMemo(() => {
    const now = new Date();
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    return Math.ceil((nextMonth.getTime() - now.getTime()) / 86400000);
  }, []);

  const { low, high } = useMemo(() => {
    const base = 800 + pages * 180 + features * 350 + weeks * 60;
    const multiplier = billing === 'retainer' ? 0.45 : 1;
    return {
      low: Math.round((base * multiplier * 0.9) / 50) * 50,
      high: Math.round((base * multiplier * 1.15) / 50) * 50,
    };
  }, [pages, features, weeks, billing]);

  const filteredFaqs = useMemo(() => {
    const q = faqQuery.trim().toLowerCase();
    return FAQS.filter(([question, answer]) =>
      !q ? true : `${question} ${answer}`.toLowerCase().includes(q),
    );
  }, [faqQuery]);

  return (
    <div>
      <section className="pb-10 pt-12 sm:pt-16">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-6">
          <p className="text-sm font-semibold" style={{ color: 'var(--pink)' }}>
            Pricing
          </p>
          <h1 className="font-display mt-2 text-4xl font-extrabold tracking-tight text-[var(--ink)] sm:text-5xl">
            Services and budget guide
          </h1>
          <p className="mt-4 max-w-[54ch] text-base text-[var(--soft)] sm:text-lg">
            Every project is different, so I share an exact quote after discussing your scope and
            deadline. Open for new web design projects — {daysLeft}{' '}
            {daysLeft === 1 ? 'day' : 'days'} left this month.
          </p>

          <div
            role="group"
            aria-label="Billing period"
            className="mt-7 inline-flex rounded-xl bg-[var(--surface-subtle)] p-1"
          >
            {(
              [
                { id: 'project', label: 'Per project' },
                { id: 'retainer', label: 'Monthly support' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={billing === opt.id}
                onClick={() => setBilling(opt.id)}
                className={`min-h-[38px] whitespace-nowrap rounded-lg px-4 text-xs font-semibold transition ${
                  billing === opt.id
                    ? 'bg-[var(--ink)] text-[var(--bg)]'
                    : 'text-[var(--soft)] hover:text-[var(--ink)]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-14">
        <div className="mx-auto grid max-w-[1160px] items-stretch gap-6 px-5 sm:px-6 md:grid-cols-3">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={`flex flex-col rounded-[28px] p-8 ${
                plan.featured
                  ? 'text-white shadow-xl'
                  : 'glass-surface text-[var(--ink)]'
              }`}
              style={
                plan.featured
                  ? { background: 'linear-gradient(165deg, var(--violet), var(--pink))' }
                  : undefined
              }
            >
              <p
                className={`text-xs font-semibold ${
                  plan.featured ? 'text-white/85' : 'text-[var(--soft)]'
                }`}
              >
                {plan.featured ? 'Most popular' : 'Package'}
              </p>
              <h2 className="font-display mt-1 text-3xl font-bold">{plan.name}</h2>
              <p className={`mt-2 text-sm ${plan.featured ? 'text-white/90' : 'text-[var(--soft)]'}`}>
                {plan.desc}
              </p>
              <p className="font-display my-6 text-4xl font-extrabold">
                Custom
                <span className="ml-1.5 text-sm font-medium opacity-80">
                  {billing === 'retainer' ? '/ month' : '/ quote'}
                </span>
              </p>
              <ul className="mb-8 flex-1 space-y-2.5 text-sm">
                {plan.feats.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <Check className="mt-0.5 h-4 w-4 shrink-0" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() => onNavigate('#/contact')}
                className={`min-h-[44px] w-full rounded-full px-5 text-sm font-semibold transition hover:opacity-92 ${
                  plan.featured
                    ? 'bg-white text-[#121526]'
                    : 'border border-[var(--line-strong)] text-[var(--ink)] hover:border-[var(--ink)]'
                }`}
              >
                Choose {plan.name}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Budget guide sliders */}
      <section className="py-10">
        <div className="mx-auto grid max-w-[1160px] items-center gap-10 px-5 sm:px-6 lg:grid-cols-2">
          <div>
            <p className="text-sm font-semibold" style={{ color: 'var(--mint)' }}>
              Estimator
            </p>
            <h2 className="font-display mt-1.5 text-3xl font-bold text-[var(--ink)] sm:text-4xl">
              Interactive budget guide
            </h2>
            <p className="mt-3 max-w-[44ch] text-base text-[var(--soft)]">
              Adjust the sliders below for a rough planning range. Final quotes are tailored after we
              review your exact goals.
            </p>
          </div>
          <div className="glass-surface space-y-6 rounded-[30px] p-7 sm:p-9">
            <div>
              <label htmlFor="est-pages" className="mb-2 flex justify-between text-sm font-semibold">
                <span>Pages or screens</span>
                <span className="font-mono tabular-nums">{pages}</span>
              </label>
              <input
                id="est-pages"
                type="range"
                min={1}
                max={20}
                value={pages}
                onChange={(e) => setPages(Number(e.target.value))}
                className="portfolio-range w-full"
              />
            </div>
            <div>
              <label htmlFor="est-feat" className="mb-2 flex justify-between text-sm font-semibold">
                <span>Interactive features</span>
                <span className="font-mono tabular-nums">{features}</span>
              </label>
              <input
                id="est-feat"
                type="range"
                min={0}
                max={10}
                value={features}
                onChange={(e) => setFeatures(Number(e.target.value))}
                className="portfolio-range w-full"
              />
            </div>
            <div>
              <label htmlFor="est-weeks" className="mb-2 flex justify-between text-sm font-semibold">
                <span>Timeline (weeks)</span>
                <span className="font-mono tabular-nums">{weeks}</span>
              </label>
              <input
                id="est-weeks"
                type="range"
                min={2}
                max={16}
                value={weeks}
                onChange={(e) => setWeeks(Number(e.target.value))}
                className="portfolio-range w-full"
              />
            </div>
            <div
              className="rounded-2xl p-6 text-white"
              style={{ background: 'linear-gradient(135deg, var(--violet), var(--pink))' }}
            >
              <p className="text-xs font-semibold text-white/85">
                Estimated range ({billing === 'retainer' ? 'monthly retainer' : 'one-time project'})
              </p>
              <p className="font-display mt-1.5 text-3xl font-extrabold tabular-nums sm:text-4xl">
                ${low.toLocaleString()} – ${high.toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Searchable FAQ */}
      <section className="py-12">
        <div className="mx-auto grid max-w-[1160px] items-start gap-10 px-5 sm:px-6 lg:grid-cols-[.85fr_1.15fr]">
          <div>
            <p className="text-sm font-semibold" style={{ color: 'var(--sun)' }}>
              FAQ
            </p>
            <h2 className="font-display mt-1.5 text-3xl font-bold text-[var(--ink)]">
              Common questions
            </h2>
            <p className="mt-3 text-sm text-[var(--soft)]">
              Still wondering about something? Send a note anytime or browse{' '}
              <button
                type="button"
                onClick={() => onNavigate('#/certificates')}
                className="font-semibold underline"
                style={{ color: 'var(--link)' }}
              >
                {certificates.length} posted certificates
              </button>
              .
            </p>
          </div>
          <div>
            <div className="relative mb-4">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--soft)]" />
              <input
                type="search"
                value={faqQuery}
                onChange={(e) => setFaqQuery(e.target.value)}
                placeholder="Search questions..."
                aria-label="Search frequently asked questions"
                className="min-h-[44px] w-full rounded-full border border-[var(--line)] bg-[var(--surface-solid)] pl-11 pr-4 text-sm text-[var(--ink)]"
              />
            </div>
            {filteredFaqs.length === 0 ? (
              <p className="py-6 text-sm text-[var(--soft)]">No matching questions found.</p>
            ) : (
              <div className="glass-surface divide-y divide-[var(--line)] overflow-hidden rounded-[26px]">
                {filteredFaqs.map(([q, a], i) => {
                  const open = openFaq === i;
                  return (
                    <div key={q}>
                      <button
                        type="button"
                        aria-expanded={open}
                        onClick={() => setOpenFaq(open ? -1 : i)}
                        className="flex w-full items-center justify-between gap-4 px-6 py-4 text-left font-display text-base font-bold text-[var(--ink)] hover:bg-[var(--surface-subtle)]"
                      >
                        <span>{q}</span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-[var(--soft)] transition-transform ${
                            open ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                      {open && <p className="px-6 pb-5 text-sm leading-relaxed text-[var(--soft)]">{a}</p>}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      <CtaBanner onNavigate={onNavigate} />
    </div>
  );
}

/* ==================== BLOG / LEARNING NOTES PAGE ==================== */
export function BlogPage({ onNavigate }: { onNavigate: (hash: string) => void }) {
  const [cat, setCat] = useState<'All' | 'Web' | 'Design' | 'Tools'>('All');
  const [activePost, setActivePost] = useState<NotePost | null>(null);
  const [readProgress, setReadProgress] = useState(0);

  const visible = NOTES.filter((n) => cat === 'All' || n.cat === cat);

  return (
    <div>
      <section className="pb-10 pt-12 sm:pt-16">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-6">
          <p className="text-sm font-semibold" style={{ color: 'var(--sky)' }}>
            Insights
          </p>
          <h1 className="font-display mt-2 text-4xl font-extrabold tracking-tight text-[var(--ink)] sm:text-5xl">
            Learning notes
          </h1>
          <p className="mt-4 max-w-[54ch] text-base text-[var(--soft)] sm:text-lg">
            Short, practical notes from building web designs, responsive layouts, and GitHub team
            projects.
          </p>

          <div
            role="group"
            aria-label="Filter notes"
            className="mt-7 inline-flex flex-wrap gap-1 rounded-xl bg-[var(--surface-subtle)] p-1"
          >
            {(['All', 'Web', 'Design', 'Tools'] as const).map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={cat === c}
                onClick={() => setCat(c)}
                className={`min-h-[36px] rounded-lg px-4 text-xs font-semibold transition ${
                  cat === c
                    ? 'bg-[var(--ink)] text-[var(--bg)]'
                    : 'text-[var(--soft)] hover:text-[var(--ink)]'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-14">
        <div className="mx-auto grid max-w-[1160px] gap-6 px-5 sm:px-6 md:grid-cols-3">
          {visible.map((post) => (
            <button
              key={post.id}
              type="button"
              onClick={() => {
                setReadProgress(0);
                setActivePost(post);
              }}
              className="glass-surface card-spotlight flex flex-col gap-3 rounded-[26px] p-7 text-left text-[var(--ink)]"
            >
              <span className="text-xs font-semibold" style={{ color: post.colorVar }}>
                {post.cat} · {post.read} min read · {post.date}
              </span>
              <span className="font-display text-2xl font-bold leading-snug">{post.title}</span>
              <span className="text-sm leading-relaxed text-[var(--soft)]">{post.excerpt}</span>
              <span className="mt-auto pt-3 text-xs font-semibold" style={{ color: post.colorVar }}>
                Read article →
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Slide-over Reading Drawer */}
      <AnimatePresence>
        {activePost && (
          <div
            key={`article-drawer-${activePost.id}`}
            className="no-print fixed inset-0 z-50 flex justify-end"
            role="dialog"
            aria-modal="true"
            aria-label={activePost.title}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActivePost(null)}
              className="absolute inset-0 bg-black/50 backdrop-blur-xs"
            />
            <motion.article
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 34 }}
              className="relative z-10 flex h-full w-full max-w-[560px] flex-col bg-[var(--surface-solid)] text-[var(--ink)] shadow-2xl"
            >
              <div className="h-1 w-full bg-[var(--surface-subtle)]">
                <div
                  className="h-full transition-[width] duration-150"
                  style={{ width: `${readProgress}%`, background: activePost.colorVar }}
                />
              </div>
              <div className="flex items-start justify-between gap-4 border-b border-[var(--line)] px-6 py-5">
                <div>
                  <p className="text-xs font-semibold" style={{ color: activePost.colorVar }}>
                    {activePost.cat} · {activePost.read} min read · {activePost.date}
                  </p>
                  <h2 className="font-display mt-1 text-2xl font-bold leading-snug">
                    {activePost.title}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActivePost(null)}
                  aria-label="Close article"
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[var(--line)] hover:bg-[var(--surface-subtle)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div
                onScroll={(e) => {
                  const el = e.currentTarget;
                  const max = el.scrollHeight - el.clientHeight;
                  setReadProgress(max > 0 ? Math.min(100, (el.scrollTop / max) * 100) : 100);
                }}
                className="flex-1 space-y-5 overflow-y-auto px-6 py-7 text-base leading-relaxed text-[var(--soft)]"
              >
                {activePost.body.map((para) => (
                  <p key={para}>{para}</p>
                ))}
                <p className="border-t border-[var(--line)] pt-5 text-xs">
                  Written by {OWNER_INFO.name} · {OWNER_INFO.school}
                </p>
              </div>
            </motion.article>
          </div>
        )}
      </AnimatePresence>

      <CtaBanner title="Want to discuss a topic or project?" onNavigate={onNavigate} />
    </div>
  );
}
