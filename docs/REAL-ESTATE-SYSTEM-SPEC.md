# VISTA Estate — Real Estate Platform Specification

## 1. Product boundary

VISTA Estate is planned as three connected applications sharing one source of truth:

1. Public property website and 3D discovery experience.
2. Internal developer / agency ERP and CRM.
3. Customer and dealer self-service portals.

The current downloadable package is a functional local demonstration of the public website, existing procedural 3D experience, and starter ERP dashboard/API. It is not yet a production deployment.

## 2. Business models to support

The client's exact business model must be confirmed before production schema and workflows are finalized. The platform should support configuration for:

- Property dealer / brokerage: third-party listings, owners, buyers, mandates, viewings, offers and commissions.
- Builder / developer: projects, land bank, phases, blocks, plots, apartments, offices, shops, construction, bookings, installments, handover.
- Housing society: plot files, membership, balloting, allotment, transfers, NDC, possession, maintenance and member dues.
- Rental / property management (optional): landlords, tenants, leases, deposits, rent schedules, renewals, maintenance tickets and owner statements.

Do not force every business into every workflow. Enable modules per tenant and project.

## 3. Public website

### Discovery
- Home page with real project photography, project search and clear calls to action.
- Project pages with location, master plan, amenities, unit types, galleries, specifications, status and approved price guidance.
- Search and filters: city, area, property type, size, bedrooms, budget band and availability.
- SEO metadata, structured property data, sitemap, accessible responsive layouts.
- Enquiry forms with consent, campaign/source attribution and spam protection.

### 3D experience
- Project selector and high-quality building / site overview.
- Clickable tower, floor and unit selection.
- Floor cutaway / floor plan and room hotspots.
- Interior walkthrough with validated dimensions, doors, furniture and finishes.
- Plot map / master-plan navigation for societies.
- Unit facts panel: unit code, type, area, facing, floor, features, availability, approved price and payment plan.
- Save / compare units and request a viewing.
- Availability must be read from the ERP API; the 3D model must never invent availability or prices.
- Mobile quality tiers, compressed GLB assets, lazy loading, LODs and a non-3D fallback.

### Exact-model requirement
The supplied VISTA starter uses procedural concept geometry. The README in the original source explicitly says the geometry is illustrative and arbitrary inventory does not generate unique CAD layouts. For an accurate replica, obtain the client's architect-approved CAD/BIM or GLB/GLTF assets, floor plans, unit schedules, dimensions, materials and approved imagery. Each clickable 3D object needs a stable `project_id`, `building_id`, `floor_id` and `unit_id` mapping.

## 4. ERP modules and minimum acceptance criteria

### Portfolio and projects
- Multiple projects, phases, blocks, sectors, towers, floors and unit types.
- Project status, location, approvals, land records, budgets, milestones and responsible manager.
- Project-level price lists, discounts, premiums and payment-plan templates.

### Inventory
- Plots, plot files, apartments, offices, shops, houses and parking/storage units.
- Unique inventory code, dimensions, map coordinates, floor, facing, category and project.
- State machine: Draft → Available → Held/Reserved → Booked → Allotted → Transferred / Possession; plus Cancelled, Blocked and On hold.
- Enforce valid state transitions server-side.
- Reservation expiry and release rules.
- Database uniqueness / transaction locking to prevent double booking.
- Full inventory change history.

### CRM and sales
- Leads from website, phone, WhatsApp, social ads, portals, referrals, walk-ins and imports.
- Deduplication by normalized phone/email, source tracking and consent.
- Assignment rules, teams, territories, tasks, reminders, notes, calls and follow-up outcomes.
- Pipeline: New → Contacted → Qualified → Visit scheduled → Visited → Negotiation → Won/Lost.
- Site visit scheduling, attendance and feedback.
- Offers, negotiation history and conversion reporting.

### Customers, dealers and owners
- Buyer, seller, nominee, joint owner, landowner, investor, dealer and referral partner profiles.
- Contact and identity records with restricted access.
- KYC/document checklist, verification status and expiry reminders.
- Dealer agreements, commission slabs, quotas, targets and statements.
- Do not expose identity documents in general search or public URLs.

### Booking and allotment
- Availability validation, application, configurable booking amount, approval and agreement.
- Joint applicants, nominee, co-owner and authorized representative.
- Booking cancellation with approval, refund calculation and reason.
- Allotment letter and customer statement generation.
- Booking and inventory changes must be one database transaction.

### Installments and recovery
- Payment-plan templates: down payment, confirmation, monthly/quarterly installments, balloon payments and possession charges.
- Per-customer schedule, due date, grace period, late fee rule and outstanding amount.
- Partial payments, advance payments, payment allocation and adjustments.
- Ageing buckets, recovery tasks, reminders and promise-to-pay notes.
- Rescheduling / restructuring with approval and preserved original schedule.

### Billing, receipts and credit control
- Booking invoice, installment invoice, fee invoice, debit note, credit note, receipt and refund voucher.
- Unique sequential document numbers per legal entity / financial year.
- Configurable taxes/withholding only after review by the client's accountant and tax adviser.
- Receipt cancellation/reversal instead of destructive edits.
- Customer credit balance, unapplied receipts, refunds and credit-note approvals.
- Printable PDF and customer portal downloads.

### Accounting and treasury
- Double-entry chart of accounts and journals.
- Project, cost centre and department dimensions.
- Cash and bank accounts, cashbook, bank reconciliation, petty cash and cheque/PDC register.
- Receivables, payables, customer ledgers, vendor ledgers and dealer commission payable.
- General ledger, trial balance, profit & loss, balance sheet and cash-flow reporting.
- Every posted business event creates balanced journal entries.
- Closed periods cannot be silently edited; use reversal and adjustment entries.

### Construction and procurement
- Project phases, WBS, BOQ, estimates and approved budgets.
- Work orders, contractors, tenders, purchase requisitions and purchase orders.
- Goods receipt, stock/material issue, wastage, site inventory and vendor bills.
- Contractor running-account bills, retention, advances and deductions.
- Planned vs actual cost, progress evidence, site diary and milestone approvals.

### Transfers, possession and estate operations
- Transfer application, NDC / dues clearance, transfer fee, buyer/seller KYC and approval chain.
- Ownership history with effective dates and supporting documents.
- Possession eligibility, snag list, handover appointment, meter readings and possession certificate.
- Maintenance requests, complaints, service charges and facility/vendor work orders (if relevant).

### Marketing
- Campaigns, creatives, landing pages, lead forms, channel budgets and UTM attribution.
- Cost per lead, qualified lead cost, site visit rate, booking conversion and campaign ROI.
- WhatsApp Business, SMS and email templates with consent, provider status and opt-out handling.
- Social and property portal publishing only through supported official integrations.

### HR and administration
- Employee records, departments, attendance, leave, payroll, incentives and expense claims.
- Roles and permissions by company, project, module, action and record scope.
- Maker-checker approval for receipts, discounts, refunds, transfers, journal postings and cancellations.
- Immutable audit events: actor, timestamp, record, before/after, reason and request metadata.
- Multi-factor authentication for privileged roles.

### Reporting
- Sales and booking register, project-wise inventory, availability and absorption.
- Installment due list, overdue ageing, collection efficiency and customer balances.
- Receipts, cashbook, bank reconciliation and project profitability.
- Dealer commissions, campaign ROI, construction cost variance and management dashboards.
- CSV / XLSX / PDF exports with permission checks and export audit logs.

## 5. Roles (starter matrix)

| Role | Typical access |
|---|---|
| Owner / Super Admin | All companies, projects, settings and audit reports |
| Project Director | Assigned projects, inventory, construction and approvals |
| Sales Manager | Team leads, site visits, offers and booking approvals |
| Sales Executive | Assigned leads, permitted listings and follow-ups |
| Recovery Officer | Due schedules, customer contact and collection tasks |
| Cashier | Receive money, issue draft receipts; no final reconciliation |
| Accountant | Ledgers, vouchers, journals, reconciliation and statements |
| Dealer | Own leads, referrals, commission statements and permitted inventory |
| Customer | Own bookings, receipts, schedules and support requests |
| Auditor / Viewer | Read-only reports and approved records |

Production authorization must be enforced by the API, not merely hidden in the browser.

## 6. Critical workflows

### Website enquiry to booking
1. Capture enquiry with source, campaign and consent.
2. Deduplicate and assign lead.
3. Record contact attempts and site visit.
4. Qualify requirement and match live inventory.
5. Create offer / quotation.
6. Temporarily reserve selected unit using a server-side lock.
7. Verify customer documents and approve booking.
8. Generate agreement, invoice and installment schedule.
9. Post accounting entries and issue receipt after payment verification.
10. Publish booking status to customer portal and 3D inventory.

### Installment collection
1. Scheduler creates due items from approved payment plan.
2. Recovery dashboard highlights due and overdue accounts.
3. Customer pays through approved channel or cashier.
4. Payment is verified and allocated to invoice/installment.
5. Receipt is issued; customer ledger and GL are posted.
6. Reconciliation confirms bank/cash settlement.
7. Reminders stop or update according to the remaining balance.

### Cancellation and refund
1. Request with reason and supporting documents.
2. Check contract rules, paid amount, deductions and refund eligibility.
3. Maker-checker approval.
4. Reverse booking / receivable entries through journal reversal.
5. Issue credit note/refund voucher and settle.
6. Release inventory only when workflow conditions are met.
7. Preserve full audit and customer history.

## 7. Recommended technical architecture

- Frontend: Next.js / React, TypeScript, shared component system.
- 3D: Three.js or React Three Fiber, GLB/GLTF, Draco/KTX2 compression and CDN.
- Backend: Laravel REST API (a practical fit for a PHP/Laravel delivery team) or NestJS.
- Database: PostgreSQL with tenant-aware data model and migrations.
- Cache / jobs: Redis and background workers.
- Documents: private S3-compatible object storage, signed short-lived URLs.
- Authentication: secure sessions / OAuth where appropriate, MFA for privileged accounts.
- Integrations: official WhatsApp Business provider, SMS, transactional email, payment gateway and bank reconciliation sources.
- Observability: structured logs, audit trail, error monitoring, uptime checks and backups.
- Deployment: staging and production environments, HTTPS, secrets manager and CI/CD.

## 8. Core data model (high level)

`Tenant → Company → Project → Phase/Block/Building → Floor → Unit`

`Lead → Contact/Customer → SiteVisit → Offer → Reservation → Booking → Agreement`

`Booking → PaymentPlan → Installment → Invoice → Receipt/Allocation → CustomerLedger`

`Receipt/Expense/Commission/Refund → JournalEntry → JournalLine → Account`

`Dealer → Lead/Booking → CommissionRule → CommissionPayable → Settlement`

`Project → WorkPackage → BOQ → PurchaseOrder → GoodsReceipt → VendorBill → VendorPayment`

`Unit → OwnershipHistory → TransferCase → PossessionCase`

Every business record should carry tenant/company scope, creator, timestamps, status and audit reference.

## 9. Production acceptance checklist

- Concurrent booking tests prove a unit cannot be sold twice.
- Permission tests prove users cannot read or mutate another project/tenant.
- Accounting tests prove every posted journal balances.
- Payment webhook tests prove duplicate callbacks cannot duplicate receipts.
- Reconciliation tests compare bank settlement to receipts.
- Backup restore and disaster recovery are tested.
- PII access, file download expiry, retention and deletion workflows are reviewed.
- Mobile and low-bandwidth 3D performance are measured on representative devices.
- The client signs off on real inventory, prices, drawings, payment rules and legal documents.
- UAT is completed by sales, recovery, accounts, management and customers before go-live.

## 10. Decisions required from the client before production

- Is the business a dealer, builder/developer, housing society, property manager, or a combination?
- Which asset types are sold: plots, files, houses, apartments, offices, shops, rentals?
- Number of companies, projects, phases, blocks, towers and units.
- Existing Excel/ERP data to migrate and who owns its cleanup.
- Approved booking, installment, late-fee, discount, cancellation and refund rules.
- Commission slabs and approval chain.
- Accounting chart, fiscal year, tax treatment and bank/payment channels.
- Required languages, currencies, customer/dealer portal access and hosting region.
- Actual architectural source files and rights to publish images/models.
- Which third-party systems and official API accounts are available.
