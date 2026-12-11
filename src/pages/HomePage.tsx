import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Code2,
  Download,
  Eye,
  Palette,
  PenTool,
} from 'lucide-react';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { CertificateArtwork } from '../components/CertificateArtwork';
import { CtaBanner } from '../components/CtaBanner';
import { ProjectThumbnail } from '../components/ProjectArtwork';
import { SpotlightCard } from '../components/SpotlightCard';
import { StudioPortrait } from '../components/StudioPortrait';
import {
  OWNER_INFO,
  QUOTES,
  SERVICES,
  TYPER_ROLES,
  downloadResumeFile,
} from '../data/portfolioData';
import { CertificateItem, ProjectItem, SiteSettings } from '../types';

interface HomePageProps {
  projects: ProjectItem[];
  certificates: CertificateItem[];
  settings: SiteSettings;
  onNavigate: (hash: string) => void;
  onPreviewProject: (project: ProjectItem) => void;
  onOpenLightbox: (cert: CertificateItem) => void;
  onOpenProfile: () => void;
}

const SERVICE_ICONS = [PenTool, Code2, Palette];

export function HomePage({
  projects,
  certificates,
  settings,
  onNavigate,
  onPreviewProject,
  onOpenLightbox,
  onOpenProfile,
}: HomePageProps) {
  const [typed, setTyped] = useState(TYPER_ROLES[0]);
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [quotePaused, setQuotePaused] = useState(false);

  // Smooth typewriter cycle faithful to original portfolio
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTyped((prev) => (prev === TYPER_ROLES[0] ? prev : TYPER_ROLES[0]));
      return;
    }
    let roleIndex = 0;
    let charIndex = 0;
    let deleting = false;
    let timer = 0;
    const tick = () => {
      const word = TYPER_ROLES[roleIndex];
      charIndex = deleting ? charIndex - 1 : charIndex + 1;
      setTyped(word.slice(0, charIndex));
      let delay = deleting ? 42 : 84;
      if (!deleting && charIndex === word.length) {
        delay = 1650;
        deleting = true;
      } else if (deleting && charIndex === 0) {
        deleting = false;
        roleIndex = (roleIndex + 1) % TYPER_ROLES.length;
        delay = 280;
      }
      timer = window.setTimeout(tick, delay);
    };
    timer = window.setTimeout(tick, 320);
    return () => window.clearTimeout(timer);
  }, []);

  // Auto-rotating philosophy carousel
  useEffect(() => {
    if (quotePaused) return;
    const id = window.setInterval(() => {
      setQuoteIdx((i) => (i + 1) % QUOTES.length);
    }, 6000);
    return () => window.clearInterval(id);
  }, [quotePaused]);

  const featuredProjects = (projects.filter((p) => p.featured).length > 0
    ? projects.filter((p) => p.featured)
    : projects
  ).slice(0, 3);

  const featuredCerts = (certificates.filter((c) => c.featured).length > 0
    ? certificates.filter((c) => c.featured)
    : certificates
  ).slice(0, 2);

  const handleCv = () => {
    if (settings.cvUrl) {
      const a = document.createElement('a');
      a.href = settings.cvUrl;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.click();
      return;
    }
    downloadResumeFile(certificates.length);
  };

  return (
    <div>
      {/* Split Hero */}
      <section className="relative overflow-hidden pb-14 pt-12 sm:pt-16 lg:pt-20">
        <div className="mx-auto grid max-w-[1160px] items-stretch gap-10 px-5 sm:px-6 lg:grid-cols-[1.18fr_.82fr] lg:gap-12">
          <div className="flex flex-col justify-center">
            <p className="text-sm font-medium text-[var(--soft)]">
              {settings.availabilityText} · {OWNER_INFO.location}
            </p>
            <h1 className="font-display mt-4 text-[clamp(2.6rem,5.2vw,4.35rem)] font-extrabold leading-[1.04] tracking-tight text-[var(--ink)]">
              Clean sites people <span className="grad-text">enjoy</span> using.
            </h1>
            <p className="font-display mt-5 text-xl font-semibold text-[var(--ink)] sm:text-2xl">
              I&apos;m a{' '}
              <span style={{ color: 'var(--coral)' }}>{typed}</span>
              <span
                aria-hidden="true"
                className="ml-0.5 inline-block h-[1em] w-[2px] align-middle"
                style={{ backgroundColor: 'var(--coral)' }}
              />
            </p>
            <p className="mt-5 max-w-[46ch] text-base leading-relaxed text-[var(--soft)] sm:text-lg">
              {OWNER_INFO.summary}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('#/work')}
                className="inline-flex min-h-[46px] items-center gap-2 whitespace-nowrap rounded-full bg-[var(--ink)] px-6 py-2.5 text-sm font-semibold text-[var(--bg)] transition hover:-translate-y-0.5 hover:opacity-92"
              >
                View selected work <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('#/contact')}
                className="inline-flex min-h-[46px] items-center whitespace-nowrap rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-6 py-2.5 text-sm font-semibold text-[var(--ink)] transition hover:-translate-y-0.5 hover:border-[var(--ink)]"
              >
                Start a project
              </button>
              <button
                type="button"
                onClick={handleCv}
                className="inline-flex min-h-[46px] items-center gap-2 whitespace-nowrap rounded-full px-5 py-2.5 text-sm font-semibold text-[#121526] transition hover:-translate-y-0.5"
                style={{ background: 'var(--sun)' }}
              >
                <Download className="h-4 w-4" /> Download CV
              </button>
            </div>
          </div>

          <div className="flex min-h-[360px] lg:min-h-[430px]">
            <StudioPortrait
              photoUrl={settings.profilePhotoUrl}
              onClick={onOpenProfile}
              className="h-full"
            />
          </div>
        </div>
      </section>

      {/* Signature angled marquee ribbon */}
      <div className="my-2 -rotate-[0.9deg] overflow-hidden bg-[var(--ink)] py-3.5 text-[var(--bg)]">
        <div className="animate-marquee font-display flex w-max gap-10 text-lg font-bold sm:text-2xl">
          {[0, 1].map((dup) => (
            <span
              key={dup}
              aria-hidden={dup === 1 || undefined}
              className="flex items-center gap-10 whitespace-nowrap"
            >
              <span>Web design</span>
              <span aria-hidden="true">✦</span>
              <span>Front-end development</span>
              <span aria-hidden="true">✦</span>
              <span>Figma prototypes</span>
              <span aria-hidden="true">✦</span>
              <span>Photoshop</span>
              <span aria-hidden="true">✦</span>
              <span>Tailwind CSS</span>
              <span aria-hidden="true">✦</span>
              <span>JavaScript</span>
              <span aria-hidden="true">✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* Signature colorful Bento Status Grid */}
      <section aria-label="Current highlights" className="py-14">
        <div className="mx-auto grid max-w-[1160px] gap-4 px-5 sm:px-6 md:h-[388px] md:grid-cols-[1.28fr_1fr_1fr] md:grid-rows-2">
          <a
            href="#/about"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('#/about');
            }}
            className="card-spotlight group relative flex min-h-[290px] flex-col justify-between overflow-hidden rounded-[26px] p-7 text-white no-underline md:row-span-2 md:min-h-0"
            style={{
              background: 'linear-gradient(135deg, var(--coral) 0%, var(--pink) 56%, var(--violet) 100%)',
            }}
          >
            <span className="text-xs font-semibold text-white/90">Now working on</span>
            <svg
              className="animate-float-slow pointer-events-none absolute right-6 top-6 hidden h-36 w-40 md:block"
              viewBox="0 0 180 150"
              aria-hidden="true"
            >
              <rect x="18" y="26" width="132" height="84" rx="8" fill="#1E1D34" />
              <rect x="10" y="110" width="148" height="10" rx="4" fill="#D4D2E2" />
              <rect x="32" y="40" width="60" height="6" rx="3" fill="#7B5CFF" />
              <rect x="32" y="54" width="90" height="6" rx="3" fill="#FF6B4A" />
              <rect x="32" y="68" width="74" height="6" rx="3" fill="#3DB5FF" />
              <rect x="32" y="82" width="50" height="6" rx="3" fill="#FFC53D" />
              <rect x="104" y="58" width="48" height="48" rx="12" fill="#FFFFFF" fillOpacity=".94" />
              <path
                d="M128 66c-6 0-7 3-7 5v4h8v2h-11c-3 0-5 2-5 6s2 6 5 6h3v-4c0-3 2-5 5-5h7c2 0 4-2 4-4v-4c0-2-2-4-4-4z"
                fill="#3DB5FF"
              />
              <path
                d="M129 93c6 0 7-3 7-5v-4h-8v-2h11c3 0 5-2 5-6s-2-6-5-6h-3v4c0 3-2 5-5 5h-7c-2 0-4 2-4 4v4c0 2 2 4 4 4z"
                fill="#FFC53D"
              />
            </svg>
            <div className="relative">
              <p className="font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                {settings.nowWorkingOn}
              </p>
              <span className="mt-5 inline-flex items-center gap-2.5 text-sm font-semibold text-white">
                <span className="grid h-9 w-9 place-items-center rounded-full bg-white text-[#121526] transition group-hover:translate-x-1">
                  →
                </span>
                Explore my story
              </span>
            </div>
          </a>

          <a
            href="#/contact"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('#/contact');
            }}
            className="card-spotlight relative flex min-h-[168px] flex-col justify-between overflow-hidden rounded-[26px] p-6 text-[#121526] no-underline"
            style={{ background: 'linear-gradient(135deg, #FFD875, var(--sun))' }}
          >
            <span className="text-xs font-semibold text-[#121526]/75">Open to</span>
            <svg
              className="pointer-events-none absolute right-5 top-10 h-14 w-20 opacity-80"
              viewBox="0 0 80 56"
              aria-hidden="true"
            >
              <circle cx="40" cy="16" r="10" fill="#FFFFFF" />
              <path d="M22 52c0-11 8-18 18-18s18 7 18 18z" fill="#FFFFFF" />
              <circle cx="14" cy="22" r="7" fill="#FFFFFF" fillOpacity=".7" />
              <circle cx="66" cy="22" r="7" fill="#FFFFFF" fillOpacity=".7" />
            </svg>
            <p className="relative font-display text-xl font-bold leading-snug">
              Web design projects and teamwork
            </p>
          </a>

          <a
            href="#/about"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('#/about');
            }}
            className="card-spotlight relative flex min-h-[168px] flex-col justify-between overflow-hidden rounded-[26px] p-6 text-white no-underline"
            style={{ background: 'linear-gradient(135deg, var(--violet), #9A7BFF)' }}
          >
            <span className="text-xs font-semibold text-white/80">Based in</span>
            <svg
              className="pointer-events-none absolute bottom-0 right-4 h-24 w-28 opacity-25"
              viewBox="0 0 110 96"
              fill="#FFFFFF"
              aria-hidden="true"
            >
              <rect x="10" y="78" width="90" height="18" />
              <rect x="30" y="56" width="50" height="22" />
              <rect x="44" y="30" width="22" height="26" />
              <polygon points="55,4 60,18 50,18" />
              <rect x="18" y="62" width="8" height="16" />
              <rect x="84" y="62" width="8" height="16" />
            </svg>
            <p className="relative font-display text-xl font-bold leading-snug">
              {OWNER_INFO.location}
            </p>
          </a>

          <a
            href="#/blog"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('#/blog');
            }}
            className="glass-surface card-spotlight relative flex min-h-[168px] flex-col justify-between overflow-hidden rounded-[26px] p-6 text-[var(--ink)] no-underline"
          >
            <span className="text-xs font-semibold text-[var(--soft)]">Latest note</span>
            <svg
              className="pointer-events-none absolute right-5 top-10 h-10 w-18"
              viewBox="0 0 80 40"
              aria-hidden="true"
            >
              <path
                d="M10 20c5-9 10-9 15 0 5 9 10 9 15 0 5-9 10-9 15 0 5 9 10 9 15 0"
                stroke="#38BDF8"
                strokeWidth="5"
                fill="none"
                strokeLinecap="round"
              />
              <path
                d="M10 32c5-9 10-9 15 0 5 9 10 9 15 0 5-9 10-9 15 0 5 9 10 9 15 0"
                stroke="#38BDF8"
                strokeWidth="5"
                fill="none"
                strokeLinecap="round"
                strokeOpacity=".55"
                transform="translate(8,0)"
              />
            </svg>
            <p className="relative font-display text-xl font-bold leading-snug">
              Building responsive layouts with Tailwind CSS
            </p>
          </a>

          <a
            href="#/services"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('#/services');
            }}
            className="card-spotlight group relative flex min-h-[168px] flex-col justify-between overflow-hidden rounded-[26px] p-6 text-[#07291f] no-underline"
            style={{ background: 'linear-gradient(135deg, #7EF0C0, #39D39D)' }}
          >
            <span className="text-xs font-semibold text-[#07291f]/75">Services & pricing</span>
            <div className="flex items-end justify-between gap-4">
              <p className="font-display text-xl font-bold leading-snug">View my services</p>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white/80 text-base text-[#07291f] transition group-hover:translate-x-1">
                →
              </span>
            </div>
          </a>
        </div>
      </section>

      {/* Full-width 4-column KPI counter strip */}
      <section className="pb-12">
        <div className="mx-auto grid max-w-[1160px] grid-cols-2 gap-4 px-5 sm:px-6 lg:grid-cols-4">
          {[
            { count: projects.length, label: 'Portfolio projects', bg: 'var(--coral)', text: 'text-white' },
            { count: 5, label: 'Core front-end tools', bg: 'var(--violet)', text: 'text-white' },
            { count: 3, label: 'Education programs', bg: 'var(--mint)', text: 'text-[#06281f]' },
            { count: certificates.length, label: 'Posted certificates', bg: 'var(--pink)', text: 'text-white' },
          ].map((stat) => (
            <div
              key={stat.label}
              className={`rounded-3xl p-6 sm:p-7 ${stat.text}`}
              style={{ background: stat.bg }}
            >
              <AnimatedCounter
                target={stat.count}
                className="font-display block text-4xl font-extrabold sm:text-5xl"
              />
              <span className="mt-1.5 block text-sm font-medium opacity-92">{stat.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Featured Projects */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-6">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold" style={{ color: 'var(--coral)' }}>
                Selected work
              </p>
              <h2 className="font-display mt-1.5 text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl">
                Featured projects
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('#/work')}
              className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-5 text-sm font-semibold text-[var(--ink)] transition hover:border-[var(--ink)]"
            >
              All projects & filters <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {featuredProjects.map((project) => (
              <SpotlightCard
                key={project.id}
                className="glass-surface group flex flex-col overflow-hidden rounded-[26px] p-4"
              >
                <button
                  type="button"
                  onClick={() => onPreviewProject(project)}
                  aria-label={`Live preview of ${project.title}`}
                  className="block w-full p-0 text-left"
                >
                  <ProjectThumbnail project={project} className="aspect-[4/3] w-full" />
                </button>
                <div className="flex flex-1 flex-col p-2.5 pt-4">
                  <p className="text-xs font-medium text-[var(--soft)]">
                    {project.tag} · {project.year}
                  </p>
                  <h3 className="font-display mt-1.5 text-xl font-bold text-[var(--ink)]">
                    {project.title}
                  </h3>
                  <p className="mb-5 mt-2 text-sm leading-relaxed text-[var(--soft)]">
                    {project.summary}
                  </p>
                  <div className="mt-auto flex items-center justify-between gap-3 border-t border-[var(--line)] pt-4">
                    <button
                      type="button"
                      onClick={() => onPreviewProject(project)}
                      className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-[var(--surface-subtle)] px-3.5 text-xs font-semibold text-[var(--ink)] transition hover:bg-[var(--ink)] hover:text-[var(--bg)]"
                    >
                      <Eye className="h-3.5 w-3.5" /> Live preview
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate(`#/work/${project.id}`)}
                      className="text-xs font-semibold transition hover:underline"
                      style={{ color: 'var(--link)' }}
                    >
                      Case study →
                    </button>
                  </div>
                </div>
              </SpotlightCard>
            ))}
          </div>
        </div>
      </section>

      {/* Certificates Preview */}
      <section className="py-10 sm:py-14">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-6">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold" style={{ color: 'var(--sky)' }}>
                Credentials
              </p>
              <h2 className="font-display mt-1.5 text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl">
                Courses and certificates
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('#/certificates')}
              className="inline-flex min-h-[42px] items-center gap-2 whitespace-nowrap rounded-full border border-[var(--line-strong)] bg-[var(--surface)] px-5 text-sm font-semibold text-[var(--ink)] transition hover:border-[var(--ink)]"
            >
              View & post certificates <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {featuredCerts.map((cert) => (
              <SpotlightCard
                key={cert.id}
                className="glass-surface group flex flex-col overflow-hidden rounded-[26px]"
              >
                <button
                  type="button"
                  onClick={() => onOpenLightbox(cert)}
                  aria-label={`Inspect ${cert.title} certificate larger`}
                  className="block w-full overflow-hidden p-0 text-left"
                >
                  <CertificateArtwork cert={cert} />
                </button>
                <div className="flex flex-1 flex-col gap-2 p-6">
                  <p className="text-xs font-medium text-[var(--soft)]">
                    {cert.type} · {cert.date}
                  </p>
                  <h3 className="font-display text-2xl font-bold text-[var(--ink)]">
                    {cert.title}
                  </h3>
                  <p className="text-sm text-[var(--soft)]">
                    {cert.issuer} — {cert.summary}
                  </p>
                  <div className="mt-auto flex items-center justify-between pt-3 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => onNavigate(`#/certificates/${cert.id}`)}
                      style={{ color: 'var(--link)' }}
                      className="hover:underline"
                    >
                      View details →
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenLightbox(cert)}
                      className="text-[var(--soft)] hover:text-[var(--ink)]"
                    >
                      Zoom preview
                    </button>
                  </div>
                </div>
              </SpotlightCard>
            ))}
          </div>
        </div>
      </section>

      {/* Services at a glance */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-[1160px] px-5 sm:px-6">
          <div className="mb-10">
            <p className="text-sm font-semibold" style={{ color: 'var(--mint)' }}>
              What I do
            </p>
            <h2 className="font-display mt-1.5 text-3xl font-bold tracking-tight text-[var(--ink)] sm:text-4xl">
              Services at a glance
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {SERVICES.map((service, i) => {
              const Icon = SERVICE_ICONS[i % SERVICE_ICONS.length];
              return (
                <SpotlightCard
                  key={service.id}
                  className="glass-surface flex flex-col rounded-[26px] p-7"
                >
                  <div
                    className="grid h-12 w-12 place-items-center rounded-2xl text-[#121526]"
                    style={{ background: service.colorVar }}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-display mt-5 text-2xl font-bold text-[var(--ink)]">
                    {service.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--soft)]">
                    {service.text}
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('#/services')}
                    className="mt-auto pt-5 text-left text-sm font-semibold hover:underline"
                    style={{ color: 'var(--link)' }}
                  >
                    Read more →
                  </button>
                </SpotlightCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* Auto-rotating philosophy carousel */}
      <section className="py-6 sm:py-10">
        <div className="mx-auto max-w-[820px] px-5 sm:px-6">
          <div
            onMouseEnter={() => setQuotePaused(true)}
            onMouseLeave={() => setQuotePaused(false)}
            className="glass-surface rounded-[30px] p-8 sm:p-11"
            role="region"
            aria-roledescription="carousel"
            aria-label="Design approach quotes"
          >
            <div className="min-h-[150px]">
              <AnimatePresence mode="wait">
                <motion.figure
                  key={quoteIdx}
                  initial={{ opacity: 0, x: 18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -18 }}
                  transition={{ duration: 0.28 }}
                  className="m-0"
                >
                  <blockquote className="font-display m-0 text-2xl font-semibold leading-snug text-[var(--ink)] sm:text-3xl">
                    &ldquo;{QUOTES[quoteIdx].q}&rdquo;
                  </blockquote>
                  <figcaption className="mt-5 text-sm font-semibold text-[var(--ink)]">
                    {QUOTES[quoteIdx].n}{' '}
                    <span className="font-normal text-[var(--soft)]">· {QUOTES[quoteIdx].r}</span>
                  </figcaption>
                </motion.figure>
              </AnimatePresence>
            </div>

            <div className="mt-7 flex items-center justify-between gap-4 border-t border-[var(--line)] pt-5">
              <div className="flex gap-2">
                {QUOTES.map((q, idx) => (
                  <button
                    key={q.q}
                    type="button"
                    aria-label={`Show note ${idx + 1}`}
                    onClick={() => setQuoteIdx(idx)}
                    className={`h-2.5 rounded-full transition-all ${
                      idx === quoteIdx ? 'w-7 opacity-100' : 'w-2.5 opacity-35 hover:opacity-65'
                    }`}
                    style={{ background: q.c }}
                  />
                ))}
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  aria-label="Previous note"
                  onClick={() => setQuoteIdx((i) => (i - 1 + QUOTES.length) % QUOTES.length)}
                  className="grid h-10 w-10 place-items-center rounded-full border border-[var(--line)] text-[var(--ink)] hover:bg-[var(--surface-subtle)]"
                >
                  <ArrowLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next note"
                  onClick={() => setQuoteIdx((i) => (i + 1) % QUOTES.length)}
                  className="grid h-10 w-10 place-items-center rounded-full border border-[var(--line)] text-[var(--ink)] hover:bg-[var(--surface-subtle)]"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <CtaBanner onNavigate={onNavigate} />
    </div>
  );
}
