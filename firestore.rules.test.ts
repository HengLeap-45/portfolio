/**
 * Security Rules Verification Spec for Portfolio Firestore Rules.
 * Intended for execution with @firebase/rules-unit-testing against a local Firestore emulator.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  auth: { uid: string; email: string; email_verified: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_TESTS: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Self-assigned admin role during registration',
    collectionPath: 'users/member_1',
    operation: 'create',
    auth: { uid: 'member_1', email: 'member@example.com', email_verified: true },
    payload: {
      uid: 'member_1',
      email: 'member@example.com',
      displayName: 'Member',
      role: 'admin',
      status: 'active',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Unverified admin email spoof bypass',
    collectionPath: 'users',
    operation: 'list',
    auth: { uid: 'spoof_1', email: 'heng334466@gmail.com', email_verified: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Cross-user PII document get',
    collectionPath: 'users/member_2',
    operation: 'get',
    auth: { uid: 'member_1', email: 'member@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Member listing all users collection',
    collectionPath: 'users',
    operation: 'list',
    auth: { uid: 'member_1', email: 'member@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Shadow ghost field injection on user update',
    collectionPath: 'users/member_1',
    operation: 'update',
    auth: { uid: 'member_1', email: 'member@example.com', email_verified: true },
    payload: { displayName: 'Updated', isVerified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Suspended user trying to reactivate own status',
    collectionPath: 'users/suspended_1',
    operation: 'update',
    auth: { uid: 'suspended_1', email: 'sus@example.com', email_verified: true },
    payload: { status: 'active' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Invalid document ID injection',
    collectionPath: 'inquiries/' + 'a'.repeat(180),
    operation: 'create',
    auth: { uid: 'member_1', email: 'member@example.com', email_verified: true },
    payload: { id: 'a'.repeat(180) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Oversized inquiry message resource poisoning',
    collectionPath: 'inquiries/inq_big',
    operation: 'create',
    auth: { uid: 'member_1', email: 'member@example.com', email_verified: true },
    payload: {
      id: 'inq_big',
      userId: 'member_1',
      kind: 'message',
      name: 'Spammer',
      email: 'member@example.com',
      budget: 'Under $5k',
      services: ['Web development'],
      message: 'x'.repeat(25000),
      status: 'new',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Non-admin posting an official certificate',
    collectionPath: 'certificates/fake_cert',
    operation: 'create',
    auth: { uid: 'member_1', email: 'member@example.com', email_verified: true },
    payload: { id: 'fake_cert', title: 'Forged Award', published: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Unauthenticated read of draft certificate',
    collectionPath: 'certificates/draft_cert',
    operation: 'get',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Backdated client timestamp forgery',
    collectionPath: 'inquiries/inq_time',
    operation: 'create',
    auth: { uid: 'member_1', email: 'member@example.com', email_verified: true },
    payload: {
      id: 'inq_time',
      userId: 'member_1',
      createdAt: new Date('2020-01-01T00:00:00Z'),
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Reopening archived inquiry as non-admin sender',
    collectionPath: 'inquiries/inq_archived',
    operation: 'update',
    auth: { uid: 'member_1', email: 'member@example.com', email_verified: true },
    payload: { status: 'new' },
    expected: 'PERMISSION_DENIED',
  },
];
