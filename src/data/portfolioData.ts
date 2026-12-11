import {
  CertCategory,
  CertColor,
  CertificateItem,
  NotePost,
  PaletteName,
  ProjectAccent,
  ProjectItem,
  ServiceItem,
  SiteSettings,
} from '../types';

export const OWNER_INFO = {
  name: 'Tha Leapheng',
  initials: 'TL',
  role: 'Web designer and front-end developer',
  school: 'SETECH Institute',
  degree: 'Bachelor of Management Information Systems (Year 1)',
  location: 'Phnom Penh, Cambodia',
  email: 'heng334466@gmail.com',
  summary:
    "I'm Tha Leapheng, a Management Information System student in Phnom Penh. I build clean, responsive websites with HTML, CSS, Tailwind CSS and Bootstrap.",
};

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  availabilityText: 'Open to web design projects',
  profilePhotoUrl: '/assets/profile.png',
  nowWorkingOn: 'Learning Python and new web projects',
  cvUrl: '',
};

export const TYPER_ROLES = [
  'web designer.',
  'front-end developer.',
  'UI prototyper.',
  'lifelong learner.',
];

export const PALETTE_OPTIONS: {
  id: PaletteName;
  label: string;
  swatches: [string, string, string, string];
}[] = [
  { id: 'sunset', label: 'Sunset', swatches: ['#FF6B4A', '#EF4B95', '#7B5CFF', '#FFC53D'] },
  { id: 'ocean', label: 'Ocean', swatches: ['#0EA5E9', '#3B5BFD', '#14B8A6', '#F5B73B'] },
  { id: 'forest', label: 'Forest', swatches: ['#16A34A', '#0D9488', '#EAB308', '#F97316'] },
  { id: 'berry', label: 'Berry', swatches: ['#E11D74', '#8B5CF6', '#10B981', '#FBBF24'] },
];

export const PROJECT_GRADIENTS: Record<ProjectAccent, string> = {
  ocean: 'linear-gradient(135deg, #2DA8F6 0%, #6A5CFF 100%)',
  sunset: 'linear-gradient(135deg, #FF6B4A 0%, #FFC53D 100%)',
  mint: 'linear-gradient(135deg, #19B890 0%, #2DA8F6 100%)',
  violet: 'linear-gradient(135deg, #7B5CFF 0%, #EF4B95 100%)',
  berry: 'linear-gradient(135deg, #E11D74 0%, #FF784F 100%)',
  amber: 'linear-gradient(135deg, #F59E0B 0%, #EF4444 100%)',
};

export const CERT_COLOR_MAP: Record<
  CertColor,
  { css: string; gradient: string; label: string; darkText?: boolean }
> = {
  coral: {
    css: 'var(--coral)',
    gradient: 'linear-gradient(135deg, #FF6B4A 0%, #F04E98 100%)',
    label: 'Coral',
  },
  violet: {
    css: 'var(--violet)',
    gradient: 'linear-gradient(135deg, #6B4EFF 0%, #A16BFF 100%)',
    label: 'Violet',
  },
  mint: {
    css: 'var(--mint)',
    gradient: 'linear-gradient(135deg, #10B981 0%, #0EA5E9 100%)',
    label: 'Mint',
  },
  sky: {
    css: 'var(--sky)',
    gradient: 'linear-gradient(135deg, #0EA5E9 0%, #4F46E5 100%)',
    label: 'Sky',
  },
  sun: {
    css: 'var(--sun)',
    gradient: 'linear-gradient(135deg, #F59E0B 0%, #F97316 100%)',
    label: 'Amber',
  },
  pink: {
    css: 'var(--pink)',
    gradient: 'linear-gradient(135deg, #EC4899 0%, #8B5CF6 100%)',
    label: 'Rose',
  },
};

export const CERT_CATEGORIES: CertCategory[] = [
  'Web Design',
  'Graphic Design',
  'Programming',
  'Short course',
  'Achievement',
];

export const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    id: 'responsive',
    title: 'Responsive websites',
    cat: 'web',
    year: 2026,
    tag: 'Web design',
    accent: 'ocean',
    previewKey: 'responsive',
    summary:
      'Clean, user-friendly websites built with HTML, CSS, Tailwind CSS and Bootstrap.',
    challenge:
      'Make each page clear, balanced, and easy to read across both phones and widescreen computers without cluttered horizontal scrolling.',
    approach:
      'I designed the page layouts, navigation bars, cards and buttons with a mobile-first grid, then coded every breakpoint cleanly in HTML, CSS, Tailwind CSS and Bootstrap.',
    result:
      'Adaptive layouts that reflow effortlessly between desktop, tablet, and phone screens while preserving visual rhythm.',
    stack: ['HTML', 'CSS', 'Tailwind CSS', 'Bootstrap'],
    stat1Value: '4',
    stat1Label: 'Core tools',
    stat2Value: 'Figma',
    stat2Label: 'Planned first',
    stat3Value: 'GitHub',
    stat3Label: 'Shared code',
    featured: true,
    published: true,
    source: 'default',
  },
  {
    id: 'figma',
    title: 'Figma page prototypes',
    cat: 'design',
    year: 2026,
    tag: 'UI design',
    accent: 'sunset',
    previewKey: 'figma',
    summary:
      'Page layouts, navigation, cards and buttons planned in Figma before any code is written.',
    challenge:
      'Plan a clear information hierarchy and reusable button/card styles before writing code so final pages stay easy to follow.',
    approach:
      'I assembled structured wireframes, auto-layout grids, spacing tokens, and interactive clickable flows in Figma for rapid feedback.',
    result:
      'A crisp visual blueprint that sped up implementation and kept typography and spacing consistent across screens.',
    stack: ['Figma', 'Layouts', 'Prototyping'],
    stat1Value: 'Figma',
    stat1Label: 'Design tool',
    stat2Value: '3+',
    stat2Label: 'Page concepts',
    stat3Value: '1',
    stat3Label: 'Clear plan',
    featured: true,
    published: true,
    source: 'default',
  },
  {
    id: 'interactive',
    title: 'Interactive web features',
    cat: 'javascript',
    year: 2025,
    tag: 'JavaScript',
    accent: 'mint',
    previewKey: 'interactive',
    summary:
      'Interactive JavaScript patterns that let web pages respond smoothly to visitor actions.',
    challenge:
      'Turn static student HTML pages into helpful, engaging experiences with clear visual feedback on click, filter, and input.',
    approach:
      'I added modular JavaScript interactions including live filters, theme toggles, toast messages, calculators, and smooth transitions.',
    result:
      'Pages that feel lively, predictable, and welcoming across desktop keyboards and touch devices.',
    stack: ['JavaScript', 'HTML', 'CSS'],
    stat1Value: 'JS',
    stat1Label: 'Core language',
    stat2Value: 'UX',
    stat2Label: 'Primary focus',
    stat3Value: '60 fps',
    stat3Label: 'Smooth feedback',
    featured: true,
    published: true,
    source: 'default',
  },
  {
    id: 'campus-guide',
    title: 'Student club landing kit',
    cat: 'web',
    year: 2026,
    tag: 'Tailwind CSS',
    accent: 'violet',
    previewKey: 'campus',
    summary:
      'A multi-section club showcase with event dates, announcements, and responsive cards.',
    challenge:
      'Help classmates discover workshop schedules and registration details on their phones in under 10 seconds.',
    approach:
      'Structured the landing flow into a high-contrast hero, scannable weekly timetable cards, and quick contact links styled with Tailwind CSS.',
    result:
      'Faster browsing for students and reusable HTML sections any teammate can update on GitHub.',
    stack: ['Tailwind CSS', 'HTML', 'Figma', 'GitHub'],
    stat1Value: '3',
    stat1Label: 'Breakpoints',
    stat2Value: '5',
    stat2Label: 'Reusable blocks',
    stat3Value: '100%',
    stat3Label: 'Mobile ready',
    featured: false,
    published: true,
    source: 'default',
  },
  {
    id: 'cafe-poster-web',
    title: 'Café promo poster & menu UI',
    cat: 'design',
    year: 2026,
    tag: 'Photoshop & UI',
    accent: 'berry',
    previewKey: 'cafe',
    summary:
      'Matching Photoshop promotional artwork paired with a clean digital drink menu layout.',
    challenge:
      'Keep print poster typography and mobile menu colors aligned so both look like one recognizable local brand.',
    approach:
      'Composed hero visuals and seasonal banners in Photoshop, then translated the exact color swatch set into a lightweight Figma and CSS menu concept.',
    result:
      'Cohesive warm visual identity ready for social posts and QR-code phone menus.',
    stack: ['Photoshop', 'Figma', 'CSS'],
    stat1Value: '2',
    stat1Label: 'Formats matched',
    stat2Value: '12',
    stat2Label: 'Menu items laid out',
    stat3Value: 'C1',
    stat3Label: 'Course skill set',
    featured: false,
    published: true,
    source: 'default',
  },
  {
    id: 'study-planner',
    title: 'Coursework focus checklist',
    cat: 'javascript',
    year: 2025,
    tag: 'Front-end UI',
    accent: 'amber',
    previewKey: 'tracker',
    summary:
      'A lightweight browser task tracker built to organize MIS assignments by subject.',
    challenge:
      'Keep homework deadlines, filter states, and completion counts clear without overwhelming menus.',
    approach:
      'Built an interactive Bootstrap and JavaScript checklist supporting instant task creation, subject filters, and live progress feedback.',
    result:
      'A handy everyday study companion demonstrating DOM state management and accessible form controls.',
    stack: ['JavaScript', 'Bootstrap', 'CSS'],
    stat1Value: '4',
    stat1Label: 'Subject views',
    stat2Value: '0s',
    stat2Label: 'Reload friction',
    stat3Value: 'Local',
    stat3Label: 'Instant preview',
    featured: false,
    published: true,
    source: 'default',
  },
];

export const DEFAULT_CERTIFICATES: CertificateItem[] = [
  {
    id: 'photoshop',
    title: 'Design with Photoshop',
    issuer: 'NTTI Institute',
    category: 'Graphic Design',
    type: 'Short course (C1)',
    date: '03/2026 – 06/2026',
    color: 'coral',
    summary: 'Photo editing and visual design skills using Adobe Photoshop.',
    about:
      'Completed at NTTI Institute from March to June 2026. The course covered practical design work in Photoshop, including image retouching, masking, color balance, typography hierarchy, and poster layouts.',
    credentialId: 'NTTI-C1-2026',
    featured: true,
    published: true,
    hasUploadedImage: false,
    order: 1,
    source: 'default',
  },
  {
    id: 'web-design',
    title: 'Web Design',
    issuer: 'ISTAD Institute',
    category: 'Web Design',
    type: 'Short course (Pre-university)',
    date: '05/2025 – 08/2026',
    color: 'violet',
    summary: 'Web design fundamentals for planning and building responsive pages.',
    about:
      'Completed at ISTAD Institute between May 2025 and August 2026. The course covered the core foundations of modern web design, semantic HTML structure, responsive CSS grids, Tailwind CSS workflows, and interactive UI patterns.',
    credentialId: 'ISTAD-WD-2026',
    featured: true,
    published: true,
    hasUploadedImage: false,
    order: 2,
    source: 'default',
  },
  {
    id: 'cus-computer-fundamentals',
    title: 'Computer Fundamentals',
    issuer: 'Cambodia University for Specialties (CUS)',
    category: 'Short course',
    type: 'Computer Fundamentals course',
    date: 'Completed',
    color: 'sky',
    summary: 'Core computer knowledge and practical digital skills.',
    about:
      'Completed computer fundamentals training at Cambodia University for Specialties (CUS). The course covered essential computer concepts, basic hardware and software use, file management, and practical productivity skills.',
    imageUrl: '/assets/cus-computer-fundamentals.svg',
    featured: true,
    published: true,
    hasUploadedImage: false,
    order: 3,
    source: 'default',
  },
];

export const SERVICES: ServiceItem[] = [
  {
    id: 'web-design',
    colorVar: 'var(--coral)',
    title: 'Web design',
    text: 'Clean layouts and user-friendly interfaces crafted for websites and student or small-business brands.',
    items: [
      'Page layouts and clear navigation architecture',
      'Cards, buttons and responsive design systems',
      'Clickable Figma prototypes before development',
    ],
    price: 'Ask for a quote',
  },
  {
    id: 'frontend-dev',
    colorVar: 'var(--violet)',
    title: 'Front-end development',
    text: 'Responsive pages coded cleanly with HTML, CSS, Tailwind CSS and Bootstrap, plus interactive JavaScript.',
    items: [
      'Semantic HTML, modern CSS and Tailwind CSS',
      'Responsive Bootstrap layout components',
      'Interactive JavaScript filters, toggles and animations',
    ],
    price: 'Ask for a quote',
  },
  {
    id: 'design-support',
    colorVar: 'var(--sun)',
    title: 'Design support',
    text: 'Promotional posters, event graphics and sharp visual layouts created with Photoshop and Figma.',
    items: [
      'Poster and banner design in Photoshop',
      'Figma component layouts and visual refreshes',
      'Consistent color palettes and simple graphics',
    ],
    price: 'Ask for a quote',
  },
];

export const PROCESS_STEPS = [
  { num: '01', title: 'Discover', desc: 'Goals, audience, timeline and what success looks like.', color: 'var(--coral)' },
  { num: '02', title: 'Design', desc: 'Sketches, wireframes and polished visual layouts in Figma.', color: 'var(--sun)' },
  { num: '03', title: 'Build', desc: 'Responsive code built with readability, accessibility and smooth motion.', color: 'var(--mint)' },
  { num: '04', title: 'Launch', desc: 'Cross-device checks, clean GitHub handover and helpful follow-up.', color: 'var(--pink)' },
];

export const NOTES: NotePost[] = [
  {
    id: 'p1',
    cat: 'Web',
    colorVar: 'var(--violet)',
    title: 'Building responsive layouts with Tailwind CSS',
    read: 4,
    date: 'June 2026',
    excerpt: 'Starting from the smallest phone screen makes every wider layout simpler and more consistent.',
    body: [
      'Utility classes help me keep spacing, typography and borders consistent across phone and desktop screens without fighting long stylesheet overrides.',
      'I start with the smallest screen first: single-column flow, comfortable tap targets and clear reading width. From there, I add tablet and desktop columns only when the content benefits from extra horizontal space.',
      'Checking each page across both narrow phone widths and wide monitors catches overflowing headlines, awkward image crops and uneven card alignment early.',
    ],
  },
  {
    id: 'p2',
    cat: 'Design',
    colorVar: 'var(--coral)',
    title: 'From a Figma sketch to a working page',
    read: 5,
    date: 'May 2026',
    excerpt: 'Planning navigation, cards and hierarchy visually saves hours once it is time to write code.',
    body: [
      'Before opening an editor, I sketch the structure of every page in Figma—navigation links, hero proportions, card spacing and primary button contrast.',
      'Auto-layout frames mirror how flexbox and CSS grid actually behave in the browser, which makes moving from wireframe to semantic HTML straightforward and accurate.',
      'Sharing a preview link early also invites clearer feedback on copy length, colors and flow before engineering effort is locked in.',
    ],
  },
  {
    id: 'p3',
    cat: 'Tools',
    colorVar: 'var(--mint)',
    title: 'Sharing project code with a team on GitHub',
    read: 3,
    date: 'April 2026',
    excerpt: 'Small commits and concise change descriptions keep student team projects calm and organized.',
    body: [
      'GitHub keeps project files organized and makes collaborating with classmates reliable instead of passing zipped folders back and forth.',
      'Grouping related edits into small, clearly named commits helps everyone trace why a component changed and roll back mistakes cleanly if needed.',
      'Pairing pull requests with quick screenshots of responsive layouts makes peer design reviews faster and much more helpful.',
    ],
  },
];

export const QUOTES = [
  {
    q: 'I enjoy learning new technologies, creating user-friendly websites, and working with others on projects.',
    n: 'Tha Leapheng',
    r: 'Management Information System student',
    c: 'var(--coral)',
  },
  {
    q: 'I want every page I build to be clear, responsive and easy to use on both phones and computers.',
    n: 'Tha Leapheng',
    r: 'Web designer and front-end developer',
    c: 'var(--violet)',
  },
  {
    q: 'Always growing across HTML, CSS, Tailwind CSS, Bootstrap, JavaScript, Python and Figma.',
    n: 'Tha Leapheng',
    r: 'Continuous learner · Phnom Penh',
    c: 'var(--mint)',
  },
];

export const PLANS = [
  {
    name: 'Starter',
    desc: 'A single responsive page or focused personal landing page.',
    project: null as number | null,
    retainer: null as number | null,
    feats: [
      'Responsive mobile-to-desktop layout',
      'HTML, CSS and Tailwind CSS',
      'Basic JavaScript interactions where needed',
    ],
    featured: false,
  },
  {
    name: 'Full site',
    desc: 'Several linked pages with navigation, previews and interactive components.',
    project: null as number | null,
    retainer: null as number | null,
    feats: [
      'Multiple connected pages',
      'Tailwind CSS or Bootstrap components',
      'Figma layout plan shared first',
    ],
    featured: true,
  },
  {
    name: 'Design support',
    desc: 'Posters, promotional graphics and clean interface layouts.',
    project: null as number | null,
    retainer: null as number | null,
    feats: [
      'Poster design in Photoshop',
      'Figma layouts and visual polish',
      'Revisions agreed in advance',
    ],
    featured: false,
  },
];

export const FAQS: [string, string][] = [
  [
    'How do I ask for a quote?',
    'Send a message on the Contact page (or email heng334466@gmail.com). Include a short description, your preferred deadline and any references you like.',
  ],
  [
    'Which tools do you use?',
    'HTML, CSS, Tailwind CSS, Bootstrap, JavaScript, Python, Figma, Photoshop, GitHub and Microsoft Office.',
  ],
  [
    'Can you work with a team?',
    'Yes. I collaborate with classmates on web projects, share code cleanly on GitHub and give thoughtful feedback on layouts.',
  ],
  [
    'Do I need an account to view this website?',
    'No—browsing projects, filters, previews, pricing and certificates is open to everyone. Creating an account is optional and lets you sync saved projects and track inquiries.',
  ],
  [
    'Who owns the final work?',
    'Ownership and usage terms are always agreed clearly in writing before a project begins.',
  ],
];

export const TIMELINE = [
  {
    period: 'Now',
    title: 'Bachelor of MIS, SETECH Institute',
    desc: 'Year 1. Developing core skills in web development, programming and management information systems.',
    color: 'var(--violet)',
  },
  {
    period: 'Completed',
    title: 'Computer Fundamentals, Cambodia University for Specialties (CUS)',
    desc: 'Core computer concepts, basic hardware and software use, file management and practical productivity skills.',
    color: 'var(--sky)',
  },
  {
    period: '03/2026 – 06/2026',
    title: 'Short Course (C1), NTTI Institute',
    desc: 'Design with Photoshop — photo editing, composition and poster layout fundamentals.',
    color: 'var(--mint)',
  },
  {
    period: '05/2025 – 08/2026',
    title: 'Short Course (Pre-university), ISTAD Institute',
    desc: 'Web design — HTML, CSS, responsive design patterns and interface foundations.',
    color: 'var(--coral)',
  },
];

export const SKILL_GROUPS = [
  {
    label: 'Front-end',
    color: 'var(--violet)',
    items: ['HTML', 'CSS', 'Tailwind CSS', 'Bootstrap', 'JavaScript'],
  },
  {
    label: 'Design',
    color: 'var(--coral)',
    items: ['Figma', 'Photoshop', 'Layouts', 'Prototyping'],
  },
  {
    label: 'Tools & more',
    color: 'var(--mint)',
    items: ['GitHub', 'Python', 'Microsoft Office', 'Khmer & English typing'],
  },
];

export const VALUES = [
  { title: 'Learning', desc: 'Curious about modern web technologies and improving with each build.', color: 'var(--coral)' },
  { title: 'User-friendly', desc: 'Interfaces designed so visitors immediately find what matters.', color: 'var(--mint)' },
  { title: 'Teamwork', desc: 'Open communication, clear code sharing and welcoming design feedback.', color: 'var(--violet)' },
  { title: 'Problem solving', desc: 'Breaking tricky layout and interaction bugs into steady, practical steps.', color: 'var(--sun)' },
];

export const CALL_SLOTS = ['10:00', '11:00', '13:00', '14:30', '16:00'];

export const QUICK_HELP_TOPICS: Record<string, string> = {
  Pricing:
    'Every project is quoted based on scope. Try the Budget Guide on the Pricing page or send details on Contact.',
  Timeline:
    'Timelines depend on the number of pages and interactive features. Share your target date on the Contact page.',
  Availability:
    'I am open to web design projects, collaborations and student teamwork in Phnom Penh or remotely.',
  Certificates:
    'Visit the Certificates page to inspect completed short courses and verified credentials, click any to view larger.',
  'Dark mode':
    'Open the Settings drawer in the top navigation bar (or press the T key) to toggle Dark mode with the animated 3D Solar System.',
};

export function downloadResumeFile(certCount: number) {
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>CV — Tha Leapheng</title>
<style>
  body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; max-width: 760px; margin: 40px auto; padding: 0 24px; color: #14172a; line-height: 1.6; }
  h1 { margin: 0; font-size: 32px; }
  .sub { color: #525870; margin: 4px 0 20px; }
  h2 { font-size: 16px; text-transform: uppercase; letter-spacing: 0.08em; border-bottom: 1px solid #d9dce8; padding-bottom: 6px; margin-top: 28px; }
  ul { padding-left: 18px; }
</style>
</head>
<body>
  <h1>${OWNER_INFO.name}</h1>
  <p class="sub">${OWNER_INFO.role} · ${OWNER_INFO.location} · ${OWNER_INFO.email}</p>
  <p>${OWNER_INFO.summary}</p>
  <h2>Education & Courses (${certCount} posted certificates)</h2>
  <ul>
    ${TIMELINE.map((t) => `<li><strong>${t.title}</strong> (${t.period}) — ${t.desc}</li>`).join('')}
  </ul>
  <h2>Skills</h2>
  <ul>
    ${SKILL_GROUPS.map((g) => `<li><strong>${g.label}:</strong> ${g.items.join(', ')}</li>`).join('')}
  </ul>
  <h2>Selected Projects</h2>
  <ul>
    ${DEFAULT_PROJECTS.slice(0, 3).map((p) => `<li><strong>${p.title}</strong> (${p.year}) — ${p.summary}</li>`).join('')}
  </ul>
</body>
</html>`;
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Tha-Leapheng-CV.html';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
