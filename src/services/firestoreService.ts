import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { User } from 'firebase/auth';
import { db, handleFirestoreError } from '../firebase';
import {
  BOOTSTRAP_ADMIN_EMAIL,
  CertCategory,
  CertColor,
  CertificateItem,
  InquiryItem,
  InquiryKind,
  InquiryStatus,
  LIMITS,
  OperationType,
  ProjectAccent,
  ProjectCategory,
  ProjectItem,
  ProjectPreviewKey,
  SiteSettings,
  UserProfile,
  UserRole,
  UserStatus,
} from '../types';
import {
  DEFAULT_CERTIFICATES,
  DEFAULT_PROJECTS,
  DEFAULT_SITE_SETTINGS,
} from '../data/portfolioData';

function toMs(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (val && typeof val === 'object' && 'seconds' in val) {
    return Number((val as { seconds: number }).seconds) * 1000;
  }
  return 0;
}

function clampStr(value: string | undefined | null, maxLen: number): string {
  return (value ?? '').trim().slice(0, maxLen);
}

export function sanitizeUrl(value: string | undefined | null, maxLen: number): string {
  const trimmed = clampStr(value, maxLen);
  if (!trimmed) return '';
  if (!LIMITS.URL_PATTERN.test(trimmed)) {
    throw new Error('URLs must start with http:// or https://');
  }
  return trimmed;
}

export function makeSlugId(prefix: string, raw: string): string {
  const slug = raw
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  const suffix = Math.random().toString(36).slice(2, 8);
  const combined = `${prefix}-${slug || 'item'}-${suffix}`.slice(0, LIMITS.ID_MAX);
  return combined.replace(/[^a-zA-Z0-9_-]/g, '');
}

export async function compressImageFile(
  file: File,
): Promise<{ dataUrl: string; mimeType: 'image/jpeg' | 'image/png' | 'image/webp' }> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a JPG, PNG, or WebP image file.');
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not read the selected image.'));
      el.src = objectUrl;
    });

    const maxDims = [960, 760, 600];
    const qualities = [0.76, 0.62, 0.48, 0.36];
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas is unavailable in this browser.');

    for (const maxDim of maxDims) {
      const ratio = Math.min(1, maxDim / Math.max(img.width, img.height));
      canvas.width = Math.max(1, Math.round(img.width * ratio));
      canvas.height = Math.max(1, Math.round(img.height * ratio));
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      for (const q of qualities) {
        const dataUrl = canvas.toDataURL('image/jpeg', q);
        if (dataUrl.length <= 350000) {
          return { dataUrl, mimeType: 'image/jpeg' };
        }
      }
    }
    throw new Error('Image is still too large after compression. Try a smaller photo or use an HTTPS image link.');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

/* ==================== USERS & AUTH PROFILE ==================== */
function mapUserDoc(data: Record<string, unknown>, uid: string): UserProfile {
  return {
    uid: String(data.uid || uid),
    email: String(data.email || ''),
    displayName: String(data.displayName || 'User'),
    role: data.role === 'admin' ? 'admin' : 'member',
    status: data.status === 'suspended' ? 'suspended' : 'active',
    photoURL: typeof data.photoURL === 'string' ? data.photoURL : '',
    headline: typeof data.headline === 'string' ? data.headline : '',
    organization: typeof data.organization === 'string' ? data.organization : '',
    location: typeof data.location === 'string' ? data.location : '',
    bio: typeof data.bio === 'string' ? data.bio : '',
    adminNotes: typeof data.adminNotes === 'string' ? data.adminNotes : '',
    createdAtMs: toMs(data.createdAt),
    updatedAtMs: toMs(data.updatedAt),
  };
}

export async function checkIsUserAdmin(user: User): Promise<boolean> {
  if (!user.emailVerified) return false;
  if (user.email === BOOTSTRAP_ADMIN_EMAIL) return true;
  const path = `admins/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function ensureUserProfile(
  user: User,
): Promise<{ profile: UserProfile; isNew: boolean }> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return { profile: mapUserDoc(snap.data() as Record<string, unknown>, user.uid), isNew: false };
    }
    const isBootstrap = user.emailVerified && user.email === BOOTSTRAP_ADMIN_EMAIL;
    const safePhoto =
      user.photoURL && LIMITS.URL_PATTERN.test(user.photoURL)
        ? clampStr(user.photoURL, LIMITS.URL_MAX)
        : '';
    const payload = {
      uid: user.uid,
      email: clampStr(user.email || '', 160),
      displayName: clampStr(user.displayName || user.email?.split('@')[0] || 'Visitor', LIMITS.DISPLAY_NAME_MAX),
      role: (isBootstrap ? 'admin' : 'member') as UserRole,
      status: 'active' as UserStatus,
      photoURL: safePhoto,
      headline: isBootstrap ? 'Web designer and front-end developer' : '',
      organization: isBootstrap ? 'SETECH Institute' : '',
      location: isBootstrap ? 'Phnom Penh, Cambodia' : '',
      bio: '',
      adminNotes: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, payload);
    const createdSnap = await getDoc(ref);
    return {
      profile: mapUserDoc(
        (createdSnap.data() as Record<string, unknown>) || payload,
        user.uid,
      ),
      isNew: true,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateOwnProfile(
  uid: string,
  updates: {
    displayName: string;
    headline: string;
    organization: string;
    location: string;
    bio: string;
    photoURL?: string;
  },
): Promise<void> {
  const displayName = clampStr(updates.displayName, LIMITS.DISPLAY_NAME_MAX);
  if (!displayName) throw new Error('Display name is required.');
  const path = `users/${uid}`;
  try {
    const data: Record<string, unknown> = {
      displayName,
      headline: clampStr(updates.headline, LIMITS.HEADLINE_MAX),
      organization: clampStr(updates.organization, LIMITS.ORG_MAX),
      location: clampStr(updates.location, LIMITS.LOCATION_MAX),
      bio: clampStr(updates.bio, LIMITS.BIO_MAX),
      updatedAt: serverTimestamp(),
    };
    if (updates.photoURL !== undefined) {
      data.photoURL = sanitizeUrl(updates.photoURL, LIMITS.URL_MAX);
    }
    await updateDoc(doc(db, 'users', uid), data);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function listAllUsers(): Promise<UserProfile[]> {
  const path = 'users';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapUserDoc(d.data() as Record<string, unknown>, d.id))
      .sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminUpdateUser(
  target: UserProfile,
  adminUid: string,
  updates: {
    displayName: string;
    headline: string;
    organization: string;
    location: string;
    bio: string;
    role: UserRole;
    status: UserStatus;
    adminNotes: string;
  },
): Promise<void> {
  const displayName = clampStr(updates.displayName, LIMITS.DISPLAY_NAME_MAX);
  if (!displayName) throw new Error('Display name is required.');
  const isTargetBootstrap = target.email === BOOTSTRAP_ADMIN_EMAIL;
  const nextRole: UserRole = isTargetBootstrap ? 'admin' : updates.role;
  const nextStatus: UserStatus = isTargetBootstrap ? 'active' : updates.status;

  const path = `users/${target.uid}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', target.uid), {
      displayName,
      headline: clampStr(updates.headline, LIMITS.HEADLINE_MAX),
      organization: clampStr(updates.organization, LIMITS.ORG_MAX),
      location: clampStr(updates.location, LIMITS.LOCATION_MAX),
      bio: clampStr(updates.bio, LIMITS.BIO_MAX),
      role: nextRole,
      status: nextStatus,
      adminNotes: clampStr(updates.adminNotes, LIMITS.ADMIN_NOTES_MAX),
      updatedAt: serverTimestamp(),
    });
    const adminRef = doc(db, 'admins', target.uid);
    if (nextRole !== target.role && !isTargetBootstrap) {
      if (nextRole === 'admin') {
        batch.set(adminRef, {
          uid: target.uid,
          email: target.email,
          grantedBy: adminUid,
          createdAt: serverTimestamp(),
        });
      } else {
        batch.delete(adminRef);
      }
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminDeleteUser(target: UserProfile): Promise<void> {
  if (target.email === BOOTSTRAP_ADMIN_EMAIL) {
    throw new Error('The primary portfolio owner account cannot be deleted.');
  }
  const path = `users/${target.uid}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'users', target.uid));
    batch.delete(doc(db, 'admins', target.uid));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/* ==================== SAVED PROJECTS ==================== */
export async function listSavedProjects(uid: string): Promise<string[]> {
  const path = `users/${uid}/savedProjects`;
  try {
    const q = query(collection(db, path), where('userId', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.id);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function toggleSavedProjectRemote(
  uid: string,
  projectId: string,
  projectTitle: string,
  shouldSave: boolean,
): Promise<void> {
  const safeId = projectId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, LIMITS.ID_MAX);
  const path = `users/${uid}/savedProjects/${safeId}`;
  try {
    const ref = doc(db, 'users', uid, 'savedProjects', safeId);
    if (shouldSave) {
      await setDoc(ref, {
        userId: uid,
        projectId: safeId,
        projectTitle: clampStr(projectTitle, LIMITS.PROJ_TITLE_MAX) || 'Project',
        createdAt: serverTimestamp(),
      });
    } else {
      await deleteDoc(ref);
    }
  } catch (error) {
    handleFirestoreError(
      error,
      shouldSave ? OperationType.CREATE : OperationType.DELETE,
      path,
    );
  }
}

/* ==================== CERTIFICATES ==================== */
function mapCertificateDoc(data: Record<string, unknown>, id: string): CertificateItem {
  return {
    id: String(data.id || id),
    title: String(data.title || ''),
    issuer: String(data.issuer || ''),
    category: (data.category as CertCategory) || 'Short course',
    type: String(data.type || 'Certificate'),
    date: String(data.date || ''),
    color: (data.color as CertColor) || 'violet',
    summary: String(data.summary || ''),
    about: String(data.about || ''),
    imageUrl: typeof data.imageUrl === 'string' ? data.imageUrl : '',
    credentialId: typeof data.credentialId === 'string' ? data.credentialId : '',
    verifyUrl: typeof data.verifyUrl === 'string' ? data.verifyUrl : '',
    featured: Boolean(data.featured),
    published: data.published !== false,
    hasUploadedImage: Boolean(data.hasUploadedImage),
    order: typeof data.order === 'number' ? data.order : 100,
    authorId: typeof data.authorId === 'string' ? data.authorId : undefined,
    source: 'db',
    createdAtMs: toMs(data.createdAt),
    updatedAtMs: toMs(data.updatedAt),
  };
}

export async function fetchCertificates(includeDrafts: boolean): Promise<CertificateItem[]> {
  const path = 'certificates';
  try {
    const q = includeDrafts
      ? query(collection(db, path), limit(50))
      : query(collection(db, path), where('published', '==', true), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapCertificateDoc(d.data() as Record<string, unknown>, d.id))
      .sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchCertificateImage(certId: string): Promise<string | null> {
  if (!LIMITS.ID_PATTERN.test(certId)) return null;
  const path = `certificateImages/${certId}`;
  try {
    const snap = await getDoc(doc(db, 'certificateImages', certId));
    if (!snap.exists()) return null;
    const data = snap.data() as Record<string, unknown>;
    return typeof data.dataUrl === 'string' ? data.dataUrl : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export interface CertificateInput {
  id?: string;
  title: string;
  issuer: string;
  category: CertCategory;
  type: string;
  date: string;
  color: CertColor;
  summary: string;
  about: string;
  imageUrl: string;
  credentialId: string;
  verifyUrl: string;
  featured: boolean;
  published: boolean;
  uploadedImage?: { dataUrl: string; mimeType: 'image/jpeg' | 'image/png' | 'image/webp' } | null;
  removeUploadedImage?: boolean;
  existingHasUploadedImage?: boolean;
}

export async function saveCertificate(
  input: CertificateInput,
  authorUid: string,
  isEdit: boolean,
): Promise<string> {
  const title = clampStr(input.title, LIMITS.CERT_TITLE_MAX);
  const issuer = clampStr(input.issuer, LIMITS.CERT_ISSUER_MAX);
  const type = clampStr(input.type, LIMITS.CERT_TYPE_MAX);
  const date = clampStr(input.date, LIMITS.CERT_DATE_MAX);
  const summary = clampStr(input.summary, LIMITS.CERT_SUMMARY_MAX);
  const about = clampStr(input.about, LIMITS.CERT_ABOUT_MAX);
  if (title.length < 2 || issuer.length < 2) {
    throw new Error('Title and issuer must each be at least 2 characters.');
  }
  if (type.length < 2 || date.length < 2) {
    throw new Error('Course type and date are required.');
  }
  if (summary.length < 4 || about.length < 4) {
    throw new Error('Please write a short summary and description (at least 4 characters).');
  }
  const imageUrl = sanitizeUrl(input.imageUrl, LIMITS.IMAGE_URL_MAX);
  const verifyUrl = sanitizeUrl(input.verifyUrl, LIMITS.URL_MAX);
  const credentialId = clampStr(input.credentialId, LIMITS.CERT_CREDENTIAL_MAX);

  const certId =
    isEdit && input.id && LIMITS.ID_PATTERN.test(input.id)
      ? input.id
      : makeSlugId('cert', title);
  const hasUploadedImage = input.uploadedImage
    ? true
    : input.removeUploadedImage
      ? false
      : Boolean(input.existingHasUploadedImage);

  const path = `certificates/${certId}`;
  try {
    const batch = writeBatch(db);
    const certRef = doc(db, 'certificates', certId);
    const imgRef = doc(db, 'certificateImages', certId);

    if (isEdit) {
      batch.update(certRef, {
        title,
        issuer,
        category: input.category,
        type,
        date,
        color: input.color,
        summary,
        about,
        imageUrl,
        credentialId,
        verifyUrl,
        featured: Boolean(input.featured),
        published: Boolean(input.published),
        hasUploadedImage,
        updatedAt: serverTimestamp(),
      });
      if (input.uploadedImage) {
        if (input.existingHasUploadedImage) {
          batch.update(imgRef, {
            dataUrl: input.uploadedImage.dataUrl,
            mimeType: input.uploadedImage.mimeType,
            published: Boolean(input.published),
            updatedAt: serverTimestamp(),
          });
        } else {
          batch.set(imgRef, {
            certId,
            dataUrl: input.uploadedImage.dataUrl,
            mimeType: input.uploadedImage.mimeType,
            published: Boolean(input.published),
            authorId: authorUid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } else if (input.removeUploadedImage && input.existingHasUploadedImage) {
        batch.delete(imgRef);
      } else if (input.existingHasUploadedImage) {
        const existingImg = await getDoc(imgRef);
        if (existingImg.exists() && existingImg.data()?.published !== Boolean(input.published)) {
          batch.update(imgRef, {
            published: Boolean(input.published),
            updatedAt: serverTimestamp(),
          });
        }
      }
    } else {
      batch.set(certRef, {
        id: certId,
        title,
        issuer,
        category: input.category,
        type,
        date,
        color: input.color,
        summary,
        about,
        imageUrl,
        credentialId,
        verifyUrl,
        featured: Boolean(input.featured),
        published: Boolean(input.published),
        hasUploadedImage,
        order: 10,
        authorId: authorUid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      if (input.uploadedImage) {
        batch.set(imgRef, {
          certId,
          dataUrl: input.uploadedImage.dataUrl,
          mimeType: input.uploadedImage.mimeType,
          published: Boolean(input.published),
          authorId: authorUid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    }
    await batch.commit();
    return certId;
  } catch (error) {
    handleFirestoreError(error, isEdit ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteCertificate(certId: string): Promise<void> {
  const path = `certificates/${certId}`;
  try {
    const batch = writeBatch(db);
    batch.delete(doc(db, 'certificates', certId));
    batch.delete(doc(db, 'certificateImages', certId));
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedStarterCertificates(authorUid: string): Promise<void> {
  const path = 'certificates';
  try {
    const batch = writeBatch(db);
    for (const c of DEFAULT_CERTIFICATES) {
      const ref = doc(db, 'certificates', c.id);
      const existing = await getDoc(ref);
      if (!existing.exists()) {
        batch.set(ref, {
          id: c.id,
          title: c.title,
          issuer: c.issuer,
          category: c.category,
          type: c.type,
          date: c.date,
          color: c.color,
          summary: c.summary,
          about: c.about,
          imageUrl: c.imageUrl || '',
          credentialId: c.credentialId || '',
          verifyUrl: c.verifyUrl || '',
          featured: c.featured,
          published: true,
          hasUploadedImage: false,
          order: c.order ?? 1,
          authorId: authorUid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/* ==================== PROJECTS ==================== */
function mapProjectDoc(data: Record<string, unknown>, id: string): ProjectItem {
  const stack = Array.isArray(data.stack)
    ? data.stack.filter((x): x is string => typeof x === 'string').slice(0, LIMITS.PROJ_STACK_MAX)
    : ['HTML', 'CSS'];
  return {
    id: String(data.id || id),
    title: String(data.title || ''),
    cat: (data.cat as ProjectCategory) || 'web',
    year: typeof data.year === 'number' ? data.year : 2026,
    tag: String(data.tag || 'Web design'),
    accent: (data.accent as ProjectAccent) || 'ocean',
    previewKey: (data.previewKey as ProjectPreviewKey) || 'custom',
    summary: String(data.summary || ''),
    challenge: String(data.challenge || ''),
    approach: String(data.approach || ''),
    result: String(data.result || ''),
    stack: stack.length > 0 ? stack : ['Web'],
    demoUrl: typeof data.demoUrl === 'string' ? data.demoUrl : '',
    repoUrl: typeof data.repoUrl === 'string' ? data.repoUrl : '',
    coverUrl: typeof data.coverUrl === 'string' ? data.coverUrl : '',
    stat1Value: typeof data.stat1Value === 'string' ? data.stat1Value : '',
    stat1Label: typeof data.stat1Label === 'string' ? data.stat1Label : '',
    stat2Value: typeof data.stat2Value === 'string' ? data.stat2Value : '',
    stat2Label: typeof data.stat2Label === 'string' ? data.stat2Label : '',
    stat3Value: typeof data.stat3Value === 'string' ? data.stat3Value : '',
    stat3Label: typeof data.stat3Label === 'string' ? data.stat3Label : '',
    featured: Boolean(data.featured),
    published: data.published !== false,
    authorId: typeof data.authorId === 'string' ? data.authorId : undefined,
    source: 'db',
    createdAtMs: toMs(data.createdAt),
    updatedAtMs: toMs(data.updatedAt),
  };
}

export async function fetchProjects(includeDrafts: boolean): Promise<ProjectItem[]> {
  const path = 'projects';
  try {
    const q = includeDrafts
      ? query(collection(db, path), limit(50))
      : query(collection(db, path), where('published', '==', true), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapProjectDoc(d.data() as Record<string, unknown>, d.id))
      .sort((a, b) => (b.year - a.year) || ((b.createdAtMs || 0) - (a.createdAtMs || 0)));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export interface ProjectInput {
  id?: string;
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
  demoUrl: string;
  repoUrl: string;
  coverUrl: string;
  stat1Value: string;
  stat1Label: string;
  stat2Value: string;
  stat2Label: string;
  stat3Value: string;
  stat3Label: string;
  featured: boolean;
  published: boolean;
}

export async function saveProject(
  input: ProjectInput,
  authorUid: string,
  isEdit: boolean,
): Promise<string> {
  const title = clampStr(input.title, LIMITS.PROJ_TITLE_MAX);
  const tag = clampStr(input.tag, LIMITS.PROJ_TAG_MAX);
  const summary = clampStr(input.summary, LIMITS.PROJ_SUMMARY_MAX);
  const challenge = clampStr(input.challenge, LIMITS.PROJ_CHALLENGE_MAX);
  const approach = clampStr(input.approach, LIMITS.PROJ_APPROACH_MAX);
  const result = clampStr(input.result, LIMITS.PROJ_RESULT_MAX);
  const stack = input.stack
    .map((s) => clampStr(s, LIMITS.PROJ_STACK_ITEM_MAX))
    .filter(Boolean)
    .slice(0, LIMITS.PROJ_STACK_MAX);
  if (title.length < 2 || tag.length < 2 || stack.length === 0) {
    throw new Error('Title, tag, and at least one tool in the stack are required.');
  }
  if (summary.length < 4 || challenge.length < 4 || approach.length < 4 || result.length < 4) {
    throw new Error('Summary, challenge, approach, and result must each be at least 4 characters.');
  }
  const year = Math.min(2040, Math.max(2018, Math.round(Number(input.year) || 2026)));
  const projectId =
    isEdit && input.id && LIMITS.ID_PATTERN.test(input.id)
      ? input.id
      : makeSlugId('proj', title);

  const shared = {
    title,
    cat: input.cat,
    year,
    tag,
    accent: input.accent,
    previewKey: input.previewKey,
    summary,
    challenge,
    approach,
    result,
    stack,
    demoUrl: sanitizeUrl(input.demoUrl, LIMITS.URL_MAX),
    repoUrl: sanitizeUrl(input.repoUrl, LIMITS.URL_MAX),
    coverUrl: sanitizeUrl(input.coverUrl, LIMITS.IMAGE_URL_MAX),
    stat1Value: clampStr(input.stat1Value, 24),
    stat1Label: clampStr(input.stat1Label, 48),
    stat2Value: clampStr(input.stat2Value, 24),
    stat2Label: clampStr(input.stat2Label, 48),
    stat3Value: clampStr(input.stat3Value, 24),
    stat3Label: clampStr(input.stat3Label, 48),
    featured: Boolean(input.featured),
    published: Boolean(input.published),
    updatedAt: serverTimestamp(),
  };

  const path = `projects/${projectId}`;
  try {
    const ref = doc(db, 'projects', projectId);
    if (isEdit) {
      await updateDoc(ref, shared);
    } else {
      await setDoc(ref, {
        id: projectId,
        ...shared,
        authorId: authorUid,
        createdAt: serverTimestamp(),
      });
    }
    return projectId;
  } catch (error) {
    handleFirestoreError(error, isEdit ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteProject(projectId: string): Promise<void> {
  const path = `projects/${projectId}`;
  try {
    await deleteDoc(doc(db, 'projects', projectId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedStarterProjects(authorUid: string): Promise<void> {
  const path = 'projects';
  try {
    const batch = writeBatch(db);
    for (const p of DEFAULT_PROJECTS) {
      const ref = doc(db, 'projects', p.id);
      const existing = await getDoc(ref);
      if (!existing.exists()) {
        batch.set(ref, {
          id: p.id,
          title: p.title,
          cat: p.cat,
          year: p.year,
          tag: p.tag,
          accent: p.accent,
          previewKey: p.previewKey,
          summary: p.summary,
          challenge: p.challenge,
          approach: p.approach,
          result: p.result,
          stack: p.stack.slice(0, LIMITS.PROJ_STACK_MAX),
          demoUrl: p.demoUrl || '',
          repoUrl: p.repoUrl || '',
          coverUrl: p.coverUrl || '',
          stat1Value: p.stat1Value || '',
          stat1Label: p.stat1Label || '',
          stat2Value: p.stat2Value || '',
          stat2Label: p.stat2Label || '',
          stat3Value: p.stat3Value || '',
          stat3Label: p.stat3Label || '',
          featured: p.featured,
          published: true,
          authorId: authorUid,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/* ==================== INQUIRIES ==================== */
function mapInquiryDoc(data: Record<string, unknown>, id: string): InquiryItem {
  return {
    id: String(data.id || id),
    userId: String(data.userId || ''),
    kind: data.kind === 'call' ? 'call' : 'message',
    name: String(data.name || ''),
    email: String(data.email || ''),
    company: typeof data.company === 'string' ? data.company : '',
    budget: String(data.budget || 'Custom'),
    services: Array.isArray(data.services)
      ? data.services.filter((s): s is string => typeof s === 'string').slice(0, 6)
      : [],
    message: String(data.message || ''),
    requestedSlot: typeof data.requestedSlot === 'string' ? data.requestedSlot : '',
    status: (data.status as InquiryStatus) || 'new',
    adminNote: typeof data.adminNote === 'string' ? data.adminNote : '',
    createdAtMs: toMs(data.createdAt),
    updatedAtMs: toMs(data.updatedAt),
  };
}

export async function createInquiry(
  userId: string,
  input: {
    kind: InquiryKind;
    name: string;
    email: string;
    company?: string;
    budget: string;
    services: string[];
    message: string;
    requestedSlot?: string;
  },
): Promise<string> {
  const name = clampStr(input.name, LIMITS.INQ_NAME_MAX);
  const email = clampStr(input.email, 160);
  const message = clampStr(input.message, LIMITS.INQ_MESSAGE_MAX);
  if (!name || email.length < 3 || message.length < 4) {
    throw new Error('Please fill in your name, email, and message.');
  }
  const id = makeSlugId('inq', input.kind);
  const path = `inquiries/${id}`;
  try {
    await setDoc(doc(db, 'inquiries', id), {
      id,
      userId,
      kind: input.kind,
      name,
      email,
      company: clampStr(input.company, LIMITS.INQ_COMPANY_MAX),
      budget: clampStr(input.budget || 'Custom', 60),
      services: input.services.map((s) => clampStr(s, 60)).filter(Boolean).slice(0, 6),
      message,
      requestedSlot: clampStr(input.requestedSlot, LIMITS.INQ_SLOT_MAX),
      status: 'new',
      adminNote: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function listMyInquiries(uid: string): Promise<InquiryItem[]> {
  const path = 'inquiries';
  try {
    const q = query(collection(db, path), where('userId', '==', uid), limit(30));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapInquiryDoc(d.data() as Record<string, unknown>, d.id))
      .sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listAllInquiries(): Promise<InquiryItem[]> {
  const path = 'inquiries';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapInquiryDoc(d.data() as Record<string, unknown>, d.id))
      .sort((a, b) => (b.createdAtMs || 0) - (a.createdAtMs || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function adminUpdateInquiry(
  id: string,
  status: InquiryStatus,
  adminNote: string,
): Promise<void> {
  const path = `inquiries/${id}`;
  try {
    await updateDoc(doc(db, 'inquiries', id), {
      status,
      adminNote: clampStr(adminNote, LIMITS.ADMIN_NOTES_MAX),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function archiveOwnInquiry(id: string): Promise<void> {
  const path = `inquiries/${id}`;
  try {
    await updateDoc(doc(db, 'inquiries', id), {
      status: 'archived',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminDeleteInquiry(id: string): Promise<void> {
  const path = `inquiries/${id}`;
  try {
    await deleteDoc(doc(db, 'inquiries', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/* ==================== SITE SETTINGS ==================== */
export async function fetchSiteSettings(): Promise<SiteSettings> {
  const path = 'settings/site';
  try {
    const snap = await getDoc(doc(db, 'settings', 'site'));
    if (!snap.exists()) return DEFAULT_SITE_SETTINGS;
    const d = snap.data() as Record<string, unknown>;
    return {
      availabilityText:
        typeof d.availabilityText === 'string' && d.availabilityText
          ? d.availabilityText
          : DEFAULT_SITE_SETTINGS.availabilityText,
      profilePhotoUrl: typeof d.profilePhotoUrl === 'string' ? d.profilePhotoUrl : '',
      nowWorkingOn:
        typeof d.nowWorkingOn === 'string' && d.nowWorkingOn
          ? d.nowWorkingOn
          : DEFAULT_SITE_SETTINGS.nowWorkingOn,
      cvUrl: typeof d.cvUrl === 'string' ? d.cvUrl : '',
    };
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function saveSiteSettings(settings: SiteSettings): Promise<void> {
  const availabilityText = clampStr(settings.availabilityText, LIMITS.SETTINGS_AVAIL_MAX);
  const nowWorkingOn = clampStr(settings.nowWorkingOn, LIMITS.SETTINGS_NOW_MAX);
  if (availabilityText.length < 2 || nowWorkingOn.length < 2) {
    throw new Error('Availability text and current focus must be at least 2 characters.');
  }
  const path = 'settings/site';
  try {
    await setDoc(doc(db, 'settings', 'site'), {
      availabilityText,
      nowWorkingOn,
      profilePhotoUrl: sanitizeUrl(settings.profilePhotoUrl, LIMITS.IMAGE_URL_MAX),
      cvUrl: sanitizeUrl(settings.cvUrl, LIMITS.URL_MAX),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
