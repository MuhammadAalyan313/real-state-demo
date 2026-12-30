# VISTA Estate — 3D Property Experience & Real Estate ERP Demo

A local, full-stack demo workspace combining a public-facing real estate portal, the supplied VISTA Three.js interactive building experience, and a starter real estate ERP dashboard.

## Run locally

Requirements: Node.js 18+.

```bash
npm start
```

Open:
- Public property website: http://localhost:8080/
- ERP dashboard: http://localhost:8080/erp/
- Original 3D tower experience: http://localhost:8080/experience/index.html
- API health: http://localhost:8080/api/health

No npm install is required. The 3D experience uses the bundled Three.js files.

## Luxury visual refresh — client presentation build

- Re-art-directed the public website with a deep charcoal / warm champagne palette, a photorealistic architectural hero image, refined typography, stronger spacing and image-led project cards.
- Re-skinned the 3D experience with a dark architectural studio header, warm limestone interface surfaces, champagne accents, premium glass controls and refined floor-selection states.
- Tuned the Three.js renderer for higher device pixel ratio, more balanced PBR exposure, richer environment reflections, improved glass response, and a closer hero camera framing.
- The hero architecture is a visual concept image. The interactive tower remains a procedural concept model; it is not a measured model of the client's actual building.

## What's included

### Public property website
- Responsive premium real estate landing page
- Project showcase and property discovery sections
- 3D experience entry points
- Enquiry form connected to the local demo API

### ERP dashboard
- Portfolio overview and KPIs
- Projects and inventory
- Leads / CRM pipeline
- Customers and bookings
- Installments and recovery
- Payments and receipts
- Accounts and expense register
- Invoices, credit notes and customer credits
- Dealer commissions
- Marketing campaigns
- Construction work orders
- Documents
- Team and role directory
- CSV export, add/edit/delete demo records
- Responsive desktop and mobile layout

### 3D property experience
The original supplied VISTA 3D experience is preserved under `/experience/`. It includes procedural tower geometry, floor selection, furnished interior and floor-plan views, first-person walkthrough, smart-object interactions, elevator simulation, lighting controls, project studio and sample inventory.

## Demo data and persistence

The server exposes:
- `GET /api/data` — all demo collections
- `GET /api/data/:collection` — a collection
- `PUT /api/data/:collection` — replace a collection
- `POST /api/data/:collection` — add one record
- `GET /api/health` — server health

Data is stored in `data/demo-data.json` and survives server restarts. Initial sample data is loaded by the dashboard if the API is empty/offline; sample data is fictional.

## Important production boundary

This is a functional demonstration starter, **not a production-ready ERP**. The sample records, prices, payment methods, accounting figures, user names and project information are fictional. The dashboard's role directory is illustrative; real authentication and server-enforced role permissions are not implemented. Do not use it to collect real CNICs, bank details, payments or customer documents.

Before a live client deployment, implement:
1. Real authentication, password reset, MFA and server-side RBAC.
2. PostgreSQL/MySQL database, migrations, backups and tenant/project isolation.
3. Transaction-safe inventory reservation to prevent double booking.
4. Double-entry accounting, approval workflows, reconciliations and immutable audit events.
5. Verified payment gateway/bank integrations and webhook signature validation.
6. Secure file storage, malware scanning, access-controlled document links and retention policy.
7. WhatsApp Business / email / SMS integrations with consent and delivery logs.
8. Real project CAD/BIM/GLB assets, measured dimensions, unit-specific layouts and validated collision/interaction maps.
9. Automated tests, monitoring, rate limits, CSRF protections, HTTPS and deployment hardening.
10. Legal, tax and data-retention rules reviewed for the client's jurisdiction and business model.

## Architecture recommendation

For the production build, a strong stack is:
- Public experience: Next.js + React + Three.js / React Three Fiber.
- ERP application: React / Next.js with a shared design system.
- Backend: Laravel REST API (or NestJS if the client prefers TypeScript).
- Database: PostgreSQL.
- Queue/cache: Redis.
- Files: private S3-compatible object storage.
- 3D assets: optimized GLB/GLTF, CDN delivery, LODs and mobile fallback.

Keep the demo's 3D engine as the interaction prototype; replace procedural sample geometry with the client's approved 3D assets and connect every floor/unit to live inventory records.

## Reference material

The initial 3D VISTA source and the two user-supplied concept videos informed the demo direction: tower-level selection, entering selected floors, interior exploration and architectural project showcases.

## Detailed production scope

See [`docs/REAL-ESTATE-SYSTEM-SPEC.md`](docs/REAL-ESTATE-SYSTEM-SPEC.md) for the full module breakdown, role matrix, core workflows, data model, recommended architecture and production acceptance checklist.
