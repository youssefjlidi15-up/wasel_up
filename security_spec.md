# Iltizem Security Specification (Firestore Rules)

## 1. Data Invariants
- All data in `/users/{userId}` and `/users/{userId}/sync/{docId}` is strictly private to the authenticated owner (`request.auth.uid == userId`).
- No `allow list` queries are permitted on `/users` or `/users/{userId}/sync` to prevent cross-account scraping or enumeration.
- `ownerId` is immutable on both `UserProfile` and `UserSyncState` and must match `request.auth.uid`.
- `createdAt` is immutable on `UserProfile` and must equal `request.time` on creation.
- `updatedAt` must equal `request.time` on every create and update.
- `docId` inside `/users/{userId}/sync/{docId}` is strictly restricted to `'state'`.
- Email addresses are NOT stored in Firestore documents; they reside exclusively in Firebase Auth (`auth.currentUser.email`) for strict PII isolation.
- New email/password accounts may persist their own private profile and habits immediately while awaiting email-link verification, while cross-user access remains impossible.

## 2. Adversarial "Dirty Dozen" Payloads (All Must Be Denied)
1. Unauthenticated read of `/users/userA`.
2. UserB attempting `get` on `/users/userA`.
3. UserB attempting `get` on `/users/userA/sync/state`.
4. UserA attempting `list` on `/users`.
5. UserA creating `/users/userA` with spoofed `ownerId: "userB"`.
6. UserA creating `/users/userA` with a shadow field `isAdmin: true`.
7. UserA creating `/users/userA` with an invalid `lang: "de"`.
8. UserA creating `/users/userA` with a client-forged `createdAt` timestamp instead of `request.time`.
9. UserA updating `/users/userA` to mutate immutable `ownerId` or `createdAt`.
10. UserA updating `/users/userA` with `firstName` exceeding 80 characters.
11. UserA writing `/users/userA/sync/otherDoc` (ID poisoning / unauthorized docId).
12. UserA writing `/users/userA/sync/state` with `habits` list size > 30 or missing `ownerId`.
