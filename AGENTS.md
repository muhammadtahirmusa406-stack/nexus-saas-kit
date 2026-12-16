# AGENTS.md — Nexus SaaS Kit Architectural Standards

This project is scaffolded from **nexus-saas-kit** (Next.js App Router + TypeScript + Supabase + Paystack + Tailwind CSS v4). All AI coding assistants and contributors MUST follow these architectural rules:

## 1. Core Formatting & Currency Rules
- Always use `formatCurrency()` from `@/lib/core/formatters` for monetary amounts (defaults to `₦` / `en-NG`). Never hardcode raw currency symbols or manual `.toLocaleString()` chains.
- Always normalize phone numbers via `normalizePhoneE164()` before querying or storing user records.
- Always generate human-readable reference codes via `generateHumanCode(prefix)`.
- Maintain strict UTF-8 encoding and **LF (`\n`)** line endings across all files (`.editorconfig` and `.gitattributes` are enforced).

## 2. Server Actions & RBAC Security (`withRole`)
- Every mutating Server Action MUST be wrapped in `withRole(['admin' | 'operator' | 'partner' | 'user'], async (ctx, input) => ...)` from `@/lib/server/with-role`.
- Return standardized `ActionResponse<T>` objects (`{ success: true, data }` or `{ success: false, error }`)—never throw unhandled errors to client components.
- For multi-tenant records, verify ownership with `assertTenantAccess(record.tenant_id, ctx)` from `@/lib/tenant/scope`.

## 3. UI Primitives & Global Toast Notifications
- Never use browser `alert()`, `confirm()`, or `prompt()`. Use `useToast()` (`toast.success()`, `toast.error()`) from `@/components/ui/ToastProvider` (mounted at the root layout).
- Build cards, badges, buttons, and modals using `SurfaceCard`, `StatusBadge`, and `ActionButton` from `@/components/ui/primitives`.

## 4. Mobile Gesture & 3-Button Back Navigation
- Every modal, drawer, lightbox, detail view, or multi-step wizard state MUST bind `useMobileBackOverlay(isOpen, onClose, key)` or `useMobileBackState(state, setState, key)` from `@/hooks/use-mobile-back-nav` so Android/iOS edge-swipe gestures and 3-button Back presses unwind UI layers cleanly without exiting the app.

## 5. Media & Client Uploads
- Always run user-selected images through `compressImageForUpload(file)` from `@/lib/core/media` before uploading to Supabase Storage.

## 6. Installed Module Manifest
- Check `nexus-kit.manifest.json` in the project root to see which of the 12 foundational modules are currently installed before creating duplicate helpers or components.
