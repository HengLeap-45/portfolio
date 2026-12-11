import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AuthModal, OnboardingModal } from './components/AuthModal';
import { CommandSearchModal } from './components/CommandSearchModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { CertificateLightbox, ProfileModal } from './components/LightboxAndProfileModals';
import { Navbar } from './components/Navbar';
import { ProjectPreviewModal } from './components/ProjectPreviewModal';
import { QuickHelperWidget } from './components/QuickHelperWidget';
import { SettingsDrawer } from './components/SettingsDrawer';
import { SpaceBackground } from './components/SpaceBackground';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import {
  DEFAULT_CERTIFICATES,
  DEFAULT_PROJECTS,
  DEFAULT_SITE_SETTINGS,
  OWNER_INFO,
} from './data/portfolioData';
import {
  fetchCertificates,
  fetchProjects,
  fetchSiteSettings,
} from './services/firestoreService';
import { isQuotaError } from './firebase';
import { AccountPage } from './pages/AccountPage';
import { AdminPage } from './pages/AdminPage';
import { CaseStudyPage } from './pages/CaseStudyPage';
import { CertificateDetailPage, CertificatesPage } from './pages/CertificatesPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { AboutPage, BlogPage, PricingPage, ServicesPage } from './pages/SecondaryPages';
import { WorkPage } from './pages/WorkPage';
import {
  CertificateItem,
  ParsedRoute,
  ProjectItem,
  RoutePage,
  SiteSettings,
  ToastMessage,
} from './types';

const VALID_PAGES: RoutePage[] = [
  'home',
  'work',
  'certificates',
  'services',
  'about',
  'pricing',
  'blog',
  'contact',
  'account',
  'admin',
];

function parseHash(): ParsedRoute {
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  const parts = raw.split('/').filter(Boolean);
  const candidate = (parts[0] || 'home') as RoutePage;
  const page = VALID_PAGES.includes(candidate) ? candidate : 'home';
  return { page, id: parts[1] };
}

function PortfolioShell() {
  const { isAdmin, authReady } = useAuth();
  const { toggleDarkMode, cyclePalette } = useTheme();

  const [route, setRoute] = useState<ParsedRoute>(parseHash);
  const [workToolFilter, setWorkToolFilter] = useState<string>('all');
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  const [dbProjects, setDbProjects] = useState<ProjectItem[]>([]);
  const [dbCertificates, setDbCertificates] = useState<CertificateItem[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [loadingData, setLoadingData] = useState(true);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [authModal, setAuthModal] = useState<{ open: boolean; reason?: string }>({ open: false });
  const [previewProject, setPreviewProject] = useState<ProjectItem | null>(null);
  const [lightboxCert, setLightboxCert] = useState<CertificateItem | null>(null);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const notify = useCallback((text: string, tone: ToastMessage['tone'] = 'default') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const refreshPublicData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [projRows, certRows, settings] = await Promise.all([
        fetchProjects(isAdmin),
        fetchCertificates(isAdmin),
        fetchSiteSettings(),
      ]);
      setDbProjects(projRows);
      setDbCertificates(certRows);
      setSiteSettings((prev) =>
        prev.availabilityText === settings.availabilityText &&
        prev.nowWorkingOn === settings.nowWorkingOn &&
        prev.profilePhotoUrl === settings.profilePhotoUrl &&
        prev.cvUrl === settings.cvUrl
          ? prev
          : settings,
      );
    } catch (err) {
      if (isQuotaError(err)) {
        notify('Daily database quota reached. Showing starter portfolio items.', 'error');
      }
    } finally {
      setLoadingData(false);
    }
  }, [isAdmin, notify]);

  useEffect(() => {
    if (!authReady) return;
    void refreshPublicData();
  }, [authReady, refreshPublicData]);

  // Display DB entries once saved; keep starter showcase visible beforehand
  const projects = useMemo(
    () => (dbProjects.length > 0 ? dbProjects : DEFAULT_PROJECTS),
    [dbProjects],
  );
  const certificates = useMemo(
    () => {
      if (dbCertificates.length === 0) return DEFAULT_CERTIFICATES;
      const dbIds = new Set(dbCertificates.map((cert) => cert.id));
      return [
        ...dbCertificates,
        ...DEFAULT_CERTIFICATES.filter((cert) => !dbIds.has(cert.id)),
      ];
    },
    [dbCertificates],
  );

  // Hash navigation
  useEffect(() => {
    if (!window.location.hash) {
      window.history.replaceState(null, '', '#/home');
    }
    const onHash = () => {
      setRoute(parseHash());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigate = useCallback((hash: string, toolFilter?: string) => {
    if (toolFilter) setWorkToolFilter(toolFilter);
    else if (!hash.startsWith('#/work')) setWorkToolFilter('all');

    if (window.location.hash === hash) {
      setRoute(parseHash());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.location.hash = hash;
    }
  }, []);

  // Scroll progress indicator (DOM ref updated directly to avoid re-rendering the entire tree on scroll)
  useEffect(() => {
    let rafId = 0;
    const update = () => {
      rafId = 0;
      const bar = progressBarRef.current;
      if (!bar) return;
      const doc = document.documentElement;
      const max = doc.scrollHeight - doc.clientHeight;
      const pct = max > 0 ? Math.min(100, (doc.scrollTop / max) * 100) : 0;
      bar.style.width = `${pct}%`;
    };
    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Global keyboard shortcuts preserved from original portfolio
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        target?.isContentEditable ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      ) {
        return;
      }
      if (e.key === '/') {
        e.preventDefault();
        setSearchOpen(true);
      } else if (e.key.toLowerCase() === 't') {
        toggleDarkMode();
        notify('Theme mode updated.');
      } else if (e.key.toLowerCase() === 'p') {
        const next = cyclePalette();
        notify(`Palette switched to ${next.charAt(0).toUpperCase() + next.slice(1)}.`);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggleDarkMode, cyclePalette, notify]);

  // Document title sync
  useEffect(() => {
    let prefix = '';
    if (route.page === 'work' && route.id) {
      prefix = `${projects.find((p) => p.id === route.id)?.title || 'Project'} · `;
    } else if (route.page === 'certificates' && route.id) {
      prefix = `${certificates.find((c) => c.id === route.id)?.title || 'Certificate'} · `;
    } else if (route.page !== 'home') {
      prefix = `${route.page.charAt(0).toUpperCase() + route.page.slice(1)} · `;
    }
    document.title = `${prefix}${OWNER_INFO.name} — Portfolio`;
  }, [route, projects, certificates]);

  const openAuth = useCallback((reason?: string) => {
    setAuthModal({ open: true, reason });
  }, []);
  const openAuthDefault = useCallback(() => setAuthModal({ open: true }), []);
  const closeAuth = useCallback(() => setAuthModal({ open: false }), []);
  const openSettings = useCallback(() => setSettingsOpen(true), []);
  const closeSettings = useCallback(() => setSettingsOpen(false), []);
  const openSearch = useCallback(() => setSearchOpen(true), []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);
  const closePreview = useCallback(() => setPreviewProject(null), []);
  const closeLightbox = useCallback(() => setLightboxCert(null), []);
  const openProfile = useCallback(() => setProfileModalOpen(true), []);
  const closeProfile = useCallback(() => setProfileModalOpen(false), []);
  const openCaseStudy = useCallback((id: string) => navigate(`#/work/${id}`), [navigate]);

  const routeKey = `${route.page}:${route.id || ''}`;

  return (
    <div className="relative min-h-screen text-[var(--ink)]">
      <SpaceBackground />

      {/* Top reading progress line */}
      <div
        ref={progressBarRef}
        aria-hidden="true"
        className="no-print pointer-events-none fixed left-0 top-0 z-50 h-[3px] transition-[width] duration-150"
        style={{ width: '0%', background: 'var(--accent-grad)' }}
      />

      <div className="relative z-10 flex min-h-screen flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[var(--ink)] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-[var(--bg)]"
        >
          Skip to main content
        </a>

        <Navbar
          currentPage={route.page}
          onNavigate={navigate}
          onOpenSettings={openSettings}
          onOpenSearch={openSearch}
          onOpenAuth={openAuthDefault}
        />

        <main id="main-content" className="flex-1">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={routeKey}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            >
              {route.page === 'home' && (
                <HomePage
                  projects={projects}
                  certificates={certificates}
                  settings={siteSettings}
                  onNavigate={navigate}
                  onPreviewProject={setPreviewProject}
                  onOpenLightbox={setLightboxCert}
                  onOpenProfile={openProfile}
                />
              )}

              {route.page === 'work' && !route.id && (
                <WorkPage
                  key={workToolFilter}
                  projects={projects}
                  initialTool={workToolFilter}
                  onNavigate={navigate}
                  onPreviewProject={setPreviewProject}
                  onNotify={notify}
                />
              )}

              {route.page === 'work' && route.id && (
                <CaseStudyPage
                  projectId={route.id}
                  projects={projects}
                  onNavigate={navigate}
                  onNotify={notify}
                />
              )}

              {route.page === 'certificates' && !route.id && (
                <CertificatesPage
                  certificates={certificates}
                  hasDbCertificates={dbCertificates.length > 0}
                  loading={loadingData}
                  onRefresh={refreshPublicData}
                  onNavigate={navigate}
                  onOpenLightbox={setLightboxCert}
                  onOpenAuth={openAuth}
                  onNotify={notify}
                />
              )}

              {route.page === 'certificates' && route.id && (
                <CertificateDetailPage
                  certId={route.id}
                  certificates={certificates}
                  onRefresh={refreshPublicData}
                  onNavigate={navigate}
                  onOpenLightbox={setLightboxCert}
                  onNotify={notify}
                />
              )}

              {route.page === 'services' && <ServicesPage onNavigate={navigate} />}

              {route.page === 'about' && (
                <AboutPage
                  photoUrl={siteSettings.profilePhotoUrl}
                  onNavigate={navigate}
                  onOpenProfile={openProfile}
                />
              )}

              {route.page === 'pricing' && (
                <PricingPage certificates={certificates} onNavigate={navigate} />
              )}

              {route.page === 'blog' && <BlogPage onNavigate={navigate} />}

              {route.page === 'contact' && (
                <ContactPage onOpenAuth={openAuth} onNavigate={navigate} onNotify={notify} />
              )}

              {route.page === 'account' && (
                <AccountPage
                  projects={projects}
                  onNavigate={navigate}
                  onOpenAuth={openAuthDefault}
                  onNotify={notify}
                />
              )}

              {route.page === 'admin' && (
                <AdminPage
                  dbCertificates={dbCertificates}
                  dbProjects={dbProjects}
                  siteSettings={siteSettings}
                  onRefreshPublic={refreshPublicData}
                  onOpenAuth={openAuth}
                  onNotify={notify}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        <Footer onNavigate={navigate} onNotify={notify} />
      </div>

      {/* Drawers & Modals */}
      <SettingsDrawer
        open={settingsOpen}
        onClose={closeSettings}
        projects={projects}
        onNavigate={navigate}
        onOpenAuth={openAuthDefault}
        onNotify={notify}
      />

      <ProjectPreviewModal
        project={previewProject}
        onClose={closePreview}
        onOpenCaseStudy={openCaseStudy}
        onNotify={notify}
      />

      <CertificateLightbox cert={lightboxCert} onClose={closeLightbox} />

      <ProfileModal
        open={profileModalOpen}
        onClose={closeProfile}
        photoUrl={siteSettings.profilePhotoUrl}
        certCount={certificates.length}
        onNavigate={navigate}
      />

      <CommandSearchModal
        open={searchOpen}
        onClose={closeSearch}
        projects={projects}
        certificates={certificates}
        onNavigate={navigate}
      />

      <AuthModal
        open={authModal.open}
        reason={authModal.reason}
        onClose={closeAuth}
        onNotify={notify}
      />

      <OnboardingModal onNotify={notify} />

      <QuickHelperWidget onNavigate={navigate} />

      {/* Toast notifications */}
      <div
        aria-live="polite"
        className="no-print pointer-events-none fixed bottom-5 left-1/2 z-50 flex w-full max-w-sm -translate-x-1/2 flex-col gap-2 px-4"
      >
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              className={`rounded-full px-5 py-2.5 text-center text-xs font-semibold shadow-xl ${
                t.tone === 'error'
                  ? 'bg-rose-600 text-white'
                  : t.tone === 'success'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[var(--ink)] text-[var(--bg)]'
              }`}
            >
              {t.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <PortfolioShell />
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
