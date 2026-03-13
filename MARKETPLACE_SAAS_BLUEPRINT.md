# Freelance Marketplace SaaS Blueprint (Production)

## 1) Product Scope
Add a **Project Marketplace** where developers sell ready-made products and buyers (clients/developers) purchase digital deliverables.

Primary capabilities:
- Developer listing workflow with admin approval
- Marketplace browsing (featured/trending/top-selling/latest)
- Purchase flow with **10% platform commission / 90% developer earnings**
- Download/repo access gating for purchasers
- Review system (verified buyers only)
- Threaded comments with like/report and developer replies
- Admin moderation, revenue monitoring, dispute/refund workflows

---

## 2) Target Architecture

### Backend
- Runtime: Node.js + Express
- Data: MongoDB/Mongoose
- Auth: JWT + role-based middleware
- Payments: Razorpay (current) with signed webhook verification
- Files: object storage (S3/Azure Blob) + signed URLs
- Caching: Redis (hot lists, project detail, aggregates)
- Jobs: BullMQ/Queue worker (virus scan, thumbnail generation, analytics rollups)

### Frontend
- React + Vite + Tailwind
- UI pattern: dark premium SaaS cards + glass overlays + progressive skeletons
- Client-side data: React Query/SWR
- Route-level code splitting + image lazy loading

### Operational
- Rate limiting (auth + write-heavy routes)
- Structured logs (pino/winston)
- Metrics/alerts (error rates, payment failures)
- Audit trails for admin actions

---

## 3) Domain Model

## Existing entities leveraged
- `User`, `Project`, `ProjectPurchase`, `Wallet`, `Transaction`, `PlatformCommission`, `AdminActionLog`

## New/extended entities

### `Project` (extended)
- Listing metadata: hero/thumbnail/gallery/demo links
- Sale metrics: `totalSales`, `totalRevenue`, `ratingAverage`, `ratingCount`, `reviewCount`
- Moderation: `status`, `moderation.reason`, `moderation.by`, timestamps
- Delivery metadata: files/repo/license/support info
- Flags: featured/trending

### `ProjectReview`
- Unique per `(projectId, buyerId)`
- `rating` (1..5), text, visibility/moderation flags
- Optional developer reply
- `purchaseId` (for verified purchase traceability)

### `ProjectComment`
- Threaded comments via `parentCommentId`
- `likesCount`, `likedBy`, `reportsCount`, `reportedBy`
- Moderation flags: hidden/removed/report reason

### Optional phase-2 models
- `ProjectWishlist` (bookmark/follow)
- `ProjectFileAccessLog` (download audit)
- `MarketplaceDispute`

---

## 4) Commission & Payment Flow

1. Buyer starts checkout (`create-order`) with immutable project snapshot.
2. Verify payment signature via Razorpay webhook + idempotency key.
3. On success (transactional unit):
   - Insert `ProjectPurchase(status=COMPLETED)`
   - Credit developer wallet = `price * 0.90`
   - Credit platform/admin wallet = `price * 0.10`
   - Insert two wallet `Transaction` entries + `PlatformCommission`
   - Increment project sales metrics
4. Grant buyer download/repo entitlement.
5. Publish post-purchase events for analytics.

### Refund/dispute
- Reverse entitlement
- Create negative ledger entries (no destructive edits)
- Reconcile commission and developer earning reversals

---

## 5) API Surface (v1)

### Marketplace browse
- `GET /api/projects?search&category&techStack&minPrice&maxPrice&ratingMin&sort&page&limit`
- `GET /api/projects/home` (featured/top-selling/latest/trending/categories)
- `GET /api/projects/:id`

### Developer seller
- `POST /api/projects`
- `PUT /api/projects/:id`
- `PUT /api/projects/:id/toggle-status`
- `GET /api/projects/my-projects`
- `GET /api/projects/my-sales-analytics`

### Buyer purchase
- `POST /api/projects/:id/create-order`
- `POST /api/projects/:id/verify-payment`
- `GET /api/projects/my-purchases`
- `GET /api/projects/purchases/:purchaseId/downloads`

### Reviews
- `GET /api/projects/:id/reviews?page&limit&sort`
- `POST /api/projects/:id/reviews`
- `POST /api/projects/:id/reviews/:reviewId/reply` (developer owner/admin)
- `PATCH /api/projects/reviews/:reviewId/moderate` (admin)

### Comments
- `GET /api/projects/:id/comments?page&limit`
- `POST /api/projects/:id/comments`
- `POST /api/projects/:id/comments/:commentId/reply`
- `POST /api/projects/comments/:commentId/like`
- `POST /api/projects/comments/:commentId/report`

### Admin
- `GET /api/admin/marketplace/overview`
- `GET /api/admin/marketplace/pending`
- `PATCH /api/projects/admin/:id/approval`
- `GET /api/admin/marketplace/sales`
- `POST /api/admin/marketplace/refunds/:purchaseId`

---

## 6) Security Controls
- JWT + role checks at route level
- Request validation (Joi/Zod) for all writes
- Strict ownership checks for edit/reply actions
- Buyer-only review gating using completed purchase existence
- Signed URL downloads + entitlement check
- Rate limits:
  - comments/reports/likes/reviews
  - OTP/auth endpoints
- Webhook signature validation + idempotency key store
- Virus/malware scan for uploaded archives before publish

---

## 7) Premium Dark UI Spec
- Background: `#0f172a`
- Cards/surfaces: `#1e293b`
- Accent: indigo/blue gradients
- Elevated cards with soft shadows + subtle blur glass overlays
- Motion: 150–220ms transitions, hover scale/elevation

### Required pages
1. Marketplace Home
2. Project Detail
3. Sell Project
4. Buyer Purchases
5. Developer Sales Analytics
6. Admin Marketplace Dashboard

---

## 8) Performance & Scale
- Cursor or page-based pagination for list endpoints
- Precomputed aggregates (`totalSales`, `ratingAverage`) stored on `Project`
- Redis cache for hot collections/home sections
- Image optimization pipeline (webp thumbnails)
- CDN delivery for media/downloads

---

## 9) Rollout Plan

### Phase 1 (foundation)
- Extend project schema
- Reviews/comments CRUD + moderation
- Purchase commission split + entitlement checks

### Phase 2 (growth)
- Wishlist/bookmark/follow developer
- Advanced sorting/ranking pipeline
- Personalized recommendations

### Phase 3 (enterprise)
- Full dispute workflow and SLA automation
- Fraud checks and anti-abuse heuristics
- Billing/reporting exports

---

## 10) Acceptance Criteria (production)
- Successful payment creates immutable purchase + balanced ledger entries
- Unpurchased users cannot download assets
- Only verified buyers can post one review per project
- Comments support thread + like + report controls
- Admin approval required before listing is public
- Dashboard metrics reconcile with transaction ledger
