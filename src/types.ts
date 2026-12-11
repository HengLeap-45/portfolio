export type ThemeMode = 'light' | 'dark' | 'system';
export type PaletteName = 'sunset' | 'ocean' | 'forest' | 'berry';
export type CertColor = 'coral' | 'violet' | 'mint' | 'sky' | 'sun' | 'pink';
export type CertCategory =
  | 'Web Design'
  | 'Graphic Design'
  | 'Programming'
  | 'Short course'
  | 'Achievement';
export type ProjectCategory = 'web' | 'design' | 'javascript';
export type ProjectAccent = 'ocean' | 'sunset' | 'mint' | 'violet' | 'berry' | 'amber';
export type ProjectPreviewKey =
  | 'responsive'
  | 'figma'
  | 'interactive'
  | 'campus'
  | 'cafe'
  | 'tracker'
  | 'custom';
export type UserRole = 'member' | 'admin';
export type UserStatus = 'active' | 'suspended';
export type InquiryKind = 'message' | 'call';
export type InquiryStatus = 'new' | 'read' | 'replied' | 'archived';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export interface ProjectItem {
  id: string;
  title: string;
  cat: ProjectCategory;
  year: number;
  tag: string;
  accent: ProjectAccent;
  previewKey: ProjectPreviewKey;
  summary: string;
  challenge: string;
  approach: string;
  result: string;
  stack: string[];
  demoUrl?: string;
  repoUrl?: string;
  coverUrl?: string;
  stat1Value?: string;
  stat1Label?: string;
  stat2Value?: string;
  stat2Label?: string;
  stat3Value?: string;
  stat3Label?: string;
  featured: boolean;
  published: boolean;
  authorId?: string;
  source?: 'default' | 'db';
  createdAtMs?: number;
  updatedAtMs?: number;
}

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  category: CertCategory;
  type: string;
  date: string;
  color: CertColor;
  summary: string;
  about: string;
  imageUrl?: string;
  credentialId?: string;
  verifyUrl?: string;
  featured: boolean;
  published: boolean;
  hasUploadedImage: boolean;
  order?: number;
  authorId?: string;
  source?: 'default' | 'db';
  createdAtMs?: number;
  updatedAtMs?: number;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  status: UserStatus;
  photoURL?: string;
  headline?: string;
  organization?: string;
  location?: string;
  bio?: string;
  adminNotes?: string;
  createdAtMs?: number;
  updatedAtMs?: number;
}

export interface InquiryItem {
  id: string;
  userId: string;
  kind: InquiryKind;
  name: string;
  email: string;
  company?: string;
  budget: string;
  services: string[];
  message: string;
  requestedSlot?: string;
  status: InquiryStatus;
  adminNote?: string;
  createdAtMs?: number;
  updatedAtMs?: number;
}

export interface SiteSettings {
  availabilityText: string;
  profilePhotoUrl: string;
  nowWorkingOn: string;
  cvUrl: string;
}

export interface ServiceItem {
  id: string;
  colorVar: string;
  title: string;
  text: string;
  items: string[];
  price: string;
}

export interface NotePost {
  id: string;
  cat: 'Web' | 'Design' | 'Tools';
  colorVar: string;
  title: string;
  read: number;
  date: string;
  excerpt: string;
  body: string[];
}

export interface ToastMessage {
  id: number;
  text: string;
  tone?: 'default' | 'success' | 'error';
}

export type RoutePage =
  | 'home'
  | 'work'
  | 'certificates'
  | 'services'
  | 'about'
  | 'pricing'
  | 'blog'
  | 'contact'
  | 'account'
  | 'admin';

export interface ParsedRoute {
  page: RoutePage;
  id?: string;
}

// Validation limits synchronized verbatim with firebase-blueprint.json & firestore.rules
export const LIMITS = {
  ID_MAX: 128,
  ID_PATTERN: /^[a-zA-Z0-9_-]+$/,
  URL_PATTERN: /^https?:\/\/.+/,
  DISPLAY_NAME_MAX: 80,
  HEADLINE_MAX: 120,
  ORG_MAX: 120,
  LOCATION_MAX: 100,
  BIO_MAX: 500,
  ADMIN_NOTES_MAX: 500,
  URL_MAX: 600,
  IMAGE_URL_MAX: 1000,
  CERT_TITLE_MAX: 120,
  CERT_ISSUER_MAX: 120,
  CERT_TYPE_MAX: 80,
  CERT_DATE_MAX: 60,
  CERT_SUMMARY_MAX: 260,
  CERT_ABOUT_MAX: 1500,
  CERT_CREDENTIAL_MAX: 80,
  CERT_DATA_URL_MAX: 380000,
  PROJ_TITLE_MAX: 120,
  PROJ_TAG_MAX: 48,
  PROJ_SUMMARY_MAX: 280,
  PROJ_CHALLENGE_MAX: 1000,
  PROJ_APPROACH_MAX: 1200,
  PROJ_RESULT_MAX: 1000,
  PROJ_STACK_MAX: 10,
  PROJ_STACK_ITEM_MAX: 40,
  INQ_NAME_MAX: 100,
  INQ_COMPANY_MAX: 120,
  INQ_MESSAGE_MAX: 2000,
  INQ_SLOT_MAX: 120,
  SETTINGS_AVAIL_MAX: 120,
  SETTINGS_NOW_MAX: 140,
} as const;

export const BOOTSTRAP_ADMIN_EMAIL = 'heng334466@gmail.com';
