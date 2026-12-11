# Security Specification & Red Team Audit

## Data Invariants
1. **Default Deny**: Any unmatched path inside `/databases/{database}/documents` is denied for both read and write.
2. **Verified Identity**: All mutations require `request.auth != null && request.auth.token.email_verified == true`.
3. **Trusted Admin Role**: Admin authority comes strictly from either the verified bootstrap owner email (`heng334466@gmail.com` with `email_verified == true`) or the existence of `/admins/{request.auth.uid}`. Client token claims or self-declared `role` fields on `/users/{uid}` are never trusted.
4. **PII Isolation**: User records in `/users/{uid}` and contact submissions in `/inquiries/{inquiryId}` are readable only by their owning UID or a verified admin. Listing `/users` is admin-only.
5. **Relational Sync & Atomicity**: Bookmarks under `/users/{uid}/savedProjects/{projectId}` require an existing parent `/users/{uid}` document. Uploaded certificate scans in `/certificateImages/{certId}` require `existsAfter(/databases/$(database)/documents/certificates/$(certId))` on create.
6. **Public Draft Protection**: Public reads and list queries on `/certificates` and `/projects` explicitly assert `resource.data.published == true || isAdmin()`.
7. **Temporal Integrity & Immutability**: `createdAt` must equal `request.time` on creation and never change afterward. `updatedAt` must equal `request.time` on both creation and update. Ownership and ID fields are immutable after create.
8. **Strict Key & Size Bounds**: Every document checks `keys().hasAll(...)` and `keys().hasOnly(...)` on create, `affectedKeys().hasOnly(...)` on update, and `.size()` on every string and array.

## The "Dirty Dozen" Adversarial Payloads
1. **Self-Assigned Admin on Signup**: Member calls `setDoc(/users/{myUid}, { ..., role: "admin" })` -> DENIED.
2. **Email Spoofing Admin Bypass**: Unverified token with `email: "heng334466@gmail.com"` and `email_verified: false` reads `/users` -> DENIED.
3. **Cross-User PII Read**: Signed-in member A calls `getDoc(/users/{memberBUid})` -> DENIED.
4. **Blanket User Scraping**: Signed-in member A lists `/users` -> DENIED.
5. **Shadow / Ghost Field Injection**: Member updates `/users/{myUid}` with extra key `isVerified: true` -> DENIED.
6. **Status Self-Unban**: Suspended user (`status: "suspended"`) updates `/users/{myUid}` setting `status: "active"` -> DENIED.
7. **ID Poisoning Attack**: Attacker creates `/inquiries/../../evil!!` or a 200-char document ID -> DENIED.
8. **Value Poisoning / Denial of Wallet**: Attacker submits inquiry with a 50,000-character `message` string -> DENIED.
9. **Unauthorized Certificate Publish**: Regular member writes `/certificates/fake-cert` -> DENIED.
10. **Draft Leak List Query**: Unauthenticated visitor runs unbounded `getDocs(/certificates)` without `where("published", "==", true)` -> DENIED.
11. **Backdated Timestamp Forgery**: Verified user creates inquiry with client-supplied `createdAt` in 2020 -> DENIED.
12. **Terminal State Mutation on Inquiry**: Sender tries to reopen an `archived` or `replied` inquiry back to `new` -> DENIED.

## Red Team Conflict Report
| Collection | Identity Spoofing | State Shortcutting | Resource Poisoning | PII Isolation | Update Helper Gate |
| --- | --- | --- | --- | --- | --- |
| `/admins/{uid}` | Pass (admin-only grant, `grantedBy == request.auth.uid`) | Pass (immutable create/delete) | Pass (`isValidId` + string limits) | Pass (owner/admin `get`, admin `list`) | Pass (update denied) |
| `/users/{uid}` | Pass (`uid == request.auth.uid`, token email match) | Pass (members locked to `active` + immutable `role`) | Pass (`isValidId` + `.size()` on all fields) | Pass (owner/admin `get`, admin `list`) | Pass (`isValidUserProfile` first) |
| `/users/{uid}/savedProjects/{projectId}` | Pass (`userId == request.auth.uid`) | Pass (create/delete only) | Pass (`isValidId` + `.size() <= 120`) | Pass (owner `list`, parent `exists`) | Pass (update denied) |
| `/certificates/{certId}` | Pass (admin-only, immutable `authorId`) | Pass (`published` boolean admin-only) | Pass (`isValidId` + `.size()` limits) | Pass (no PII, drafts hidden) | Pass (`isValidCertificate` first) |
| `/certificateImages/{certId}` | Pass (admin-only, `existsAfter` parent check) | Pass (`published` synced by admin) | Pass (capped at 380,000 bytes) | Pass (no PII, `list` admin-only) | Pass (`isValidCertificateImage` first) |
| `/projects/{projectId}` | Pass (admin-only, immutable `authorId`) | Pass (`published` boolean admin-only) | Pass (`isValidId`, `stack.size() <= 10`) | Pass (no PII, drafts hidden) | Pass (`isValidProject` first) |
| `/inquiries/{inquiryId}` | Pass (`userId == request.auth.uid`) | Pass (must start `new`; non-admin locked past `new`) | Pass (`isValidId`, `message <= 2000`, `services <= 6`) | Pass (owner/admin `get` and `list`) | Pass (`isValidInquiry` first) |
| `/settings/site` | Pass (admin-only write) | Pass (singleton `site` document) | Pass (`.size()` on all strings) | Pass (public display config only) | Pass (`isValidSiteSettings` first) |
