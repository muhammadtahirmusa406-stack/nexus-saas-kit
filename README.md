# Nexus SaaS Kit — 12 Foundational Application Modules

A domain-agnostic, production-hardened starter library for **Next.js (App Router)**, **Supabase**, **Paystack**, and **Tailwind CSS v4**. Designed as a universal foundation for SaaS products, marketplaces, fintech apps, logistics platforms, booking portals, and internal operations tools.

## Architecture Modules
1. `01-auth-rbac-core/` — Role-based auth guards, `withRole()` Server Action wrapper, formatters, and strict LF line-ending config.
2. `02-design-system-ui/` — CSS custom-property tokens, global `<ToastProvider>`, `<SurfaceCard>`, `<StatusBadge>`, `<ActionButton>`, and `<ModalShell>`.
3. `03-mobile-pwa-navigation/` — `useMobileBackOverlay` & `useMobileBackState` for native Android/iOS Gesture & 3-Button Back navigation.
4. `04-multi-tenant-workspaces/` — Organization/branch scoping and tenant isolation helpers.
5. `05-progressive-step-wizard/` — Multi-step configurator/onboarding engine with dynamic pricing and returning-user lookup.
6. `06-media-card-deck-gallery/` — Layered preview stack cards with radial bloom expansion and full-screen lightboxes.
7. `07-partner-marketplace-portal/` — Multi-track partner/vendor onboarding, catalog management, and bulk selection actions.
8. `08-payments-escrow-payouts/` — Paystack integration, NUBAN account verification, Transfer Recipients, and scheduled/instant payouts.
9. `09-split-billing-receipt-ocr/` — Configurable deposit/installment checkout splits and automated receipt verification.
10. `10-custom-quotes-negotiation/` — Request-for-quote (RFQ) intake, itemized pricing builder, and threaded counter-offers.
11. `11-public-status-tracker/` — Frictionless public lookup via reference code or phone/email with live milestone timelines.
12. `12-custody-handover-batch-ops/` — QR + PIN chain-of-custody verification, batch table operations, and client-side canvas image compression.

## Quick Start: Assemble a New Project via CLI

Run the built-in zero-dependency scaffolder to copy selected modules directly into any Next.js project:

```bash
# Interactive module selector
node C:/Users/HomePC/mktf-starter-kit/create-nexus-app.cjs ../my-new-saas

# Non-interactive preset (Core RBAC + Design System + Mobile Back Nav + Paystack Escrow)
node C:/Users/HomePC/mktf-starter-kit/create-nexus-app.cjs ../my-new-saas --modules=01,02,03,08

# Install all 12 foundational modules at once
node C:/Users/HomePC/mktf-starter-kit/create-nexus-app.cjs ../my-new-saas --all
```

Each scaffolded project receives a `nexus-kit.manifest.json` tracking installed modules and strict LF line-ending configs (`.editorconfig`, `.gitattributes`).
