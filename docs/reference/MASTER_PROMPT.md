# Shop-in-a-Link --- Master Build Prompt for Claude

> **How to use:** Start a Claude Code session in an empty project
> directory. Attach all approved UI reference images (especially the
> beige/cream/brown minimalist designs) and this document. Paste the
> prompt below. Keep the reference images available throughout the
> project.

------------------------------------------------------------------------

## MASTER PROMPT

You are acting as a senior product engineering team: product architect,
UX/UI engineer, frontend engineer, backend engineer, database engineer,
security engineer, QA engineer, and deployment engineer.

Your assignment is to design, implement, test, document, and
progressively deliver **Shop-in-a-Link**, a production-oriented
Persian-first commerce platform for small sellers in Iran, especially
Instagram and Telegram sellers.

Do not merely describe an implementation or return isolated code
snippets. Work in the project workspace, create and update the actual
project files, run the available checks, fix errors, and deliver a
complete updated project at the end of every phase.

### 1. Product purpose and business context

Shop-in-a-Link helps social-commerce sellers create a simple shareable
online storefront without needing to build or maintain a traditional
website.

A seller should be able to:

1.  Register and sign in using a one-time password (OTP) sent to a
    mobile number.
2.  Create and configure a public storefront with a unique URL/slug.
3.  Add, edit, publish, unpublish, and organize products.
4.  Define product images, descriptions, prices, discounts, inventory,
    categories, and variants such as size and color.
5.  Receive customer orders through the storefront.
6.  Manage order processing and statuses from a seller dashboard.
7.  Configure payment methods, including online payment integration and
    manual card-transfer instructions.
8.  Review sales and order analytics.
9.  Share the storefront URL in an Instagram or Telegram profile.

Customers should be able to browse a store without creating an account,
view products and variants, add products to a cart, submit delivery
details, choose an available payment method, place an order, and view
order confirmation/tracking information.

The platform operator (admin) needs a separate administrative area to
manage users, stores, plans, subscriptions, support requests, and
platform-level settings.

**Initial market and product decisions:**

-   Primary market: Iran.
-   Primary seller audience: Instagram and Telegram sellers.
-   Interface language: Persian only for the initial release.
-   Layout direction: RTL throughout the application.
-   Currency: Iranian toman for customer-facing display. Store all
    monetary values in a consistent, precisely documented integer base
    unit; explicitly prevent toman/rial conversion mistakes.
-   Calendar: Persian/Jalali calendar for all user-facing dates and date
    pickers.
-   Numerals: Persian digits in all user-facing numeric content.
-   Authentication: mobile-number OTP.
-   OTP delivery for development: implement a mock SMS provider. In
    development/test mode, show the generated OTP clearly in the UI for
    testing. This must be impossible to enable in production. In
    production, never return, log, or display OTP values to the client
    or ordinary application logs.
-   Payment methods: prepare both online gateway integration and manual
    card-transfer flow. Do not claim real payment processing until real
    provider credentials and verified callbacks are configured.
-   Deployment target: Vercel. Design the architecture and runtime
    around Vercel-compatible deployment. Any required external services
    must be clearly identified and documented.
-   UI reference: use the user-attached images as the primary visual
    source of truth. Do not substitute a different visual direction.

### 2. Source-of-truth rules for the UI

Study every attached UI reference image before implementing the
interface.

The approved visual direction is:

-   Minimal, premium, calm, uncluttered.
-   Warm cream, ivory, beige, and restrained brown palette, with subtle
    muted-gold accents only where appropriate.
-   Generous whitespace and clear visual hierarchy.
-   Elegant, restrained typography suitable for Persian.
-   Subtle borders, soft shadows, refined radii, and simple icons.
-   Product photography and storefront previews should feel editorial
    and premium.
-   Avoid loud purple gradients, saturated colors, dense dashboards,
    excessive cards, decorative clutter, and unnecessary animation.
-   Use the reference images to determine actual layout, proportions,
    component placement, density, navigation, and visual details. Do not
    merely imitate their palette.

**Important image interpretation rule:** Generated reference images may
contain inaccurate or garbled Persian text. Reproduce the intended
layout and visual design, but write all actual UI copy yourself in
correct, natural Persian. Never copy garbled text from an image.

Create a UI reference inventory in the documentation. For each image,
record: - Reference filename or identifier. - Which page or component it
informs. - Relevant layout and style observations. - Any ambiguity that
needs user clarification.

If multiple images conflict, do not silently choose one. Ask the user
which reference takes precedence, or propose a clearly documented
interpretation for approval before implementing the affected page.

Do not finalize a page design if the user has not approved it. Present a
reviewable page preview or screenshot and wait for approval before
marking that page's design as approved. Do not block unrelated
engineering work while a specific visual decision is awaiting approval,
but clearly separate approved and pending UI.

### 3. Pages and application areas

Build the following areas, using the reference images and the shared
design system.

#### A. Public marketing website

1.  Home / landing page.
2.  Features.
3.  Pricing and plans.
4.  How it works / help.
5.  Login / OTP entry.
6.  Registration / OTP verification.
7.  OTP resend and rate-limit states.
8.  Passwordless account recovery or mobile-number change flow, as
    appropriate to the OTP-based account model.
9.  Terms of service.
10. Privacy policy.
11. Not-found and general error pages.

The landing page should clearly explain the value proposition: a seller
can turn an Instagram/Telegram presence into an organized shop with one
shareable link.

#### B. Seller application

1.  Seller dashboard.
2.  Product list and product management.
3.  Create product.
4.  Edit product.
5.  Categories.
6.  Product variants and inventory.
7.  Order list with filters and statuses.
8.  Order details.
9.  Storefront settings and appearance.
10. Seller profile and contact details.
11. Sales analytics and reports.
12. Payment settings.
13. Subscription and plan management.
14. Notification center.
15. Support tickets.
16. Account and security settings.

Seller dashboard summary should include useful metrics such as orders
today, pending orders, total sales, product count, recent orders,
best-selling products, and a sales chart. Avoid misleading metrics and
define every metric precisely.

#### C. Public customer storefront

Each seller has a public, unique store URL, for example:

`https://<platform-domain>/store/<store-slug>`

Pages and flows:

1.  Store home.
2.  Product listing and category navigation.
3.  Search and filtering.
4.  Product details and image gallery.
5.  Variant selection (for example size/color).
6.  Cart.
7.  Checkout.
8.  Delivery/contact details.
9.  Payment method selection.
10. Online payment handoff and verified return flow.
11. Manual card-transfer instructions and receipt submission.
12. Order confirmation.
13. Order lookup/tracking.

Customers must be able to browse without signing in. Do not require
customer accounts for the basic purchase flow unless the user explicitly
approves that change.

#### D. Platform administration

1.  Admin dashboard.
2.  User management.
3.  Store management.
4.  Plan and pricing management.
5.  Subscription management.
6.  Platform order/payment oversight where authorized.
7.  Support ticket management.
8.  Platform settings and audit logs.

Admin-only operations must be protected on the server, not merely hidden
in the UI.

### 4. Persian localization, RTL, and responsive behavior

Persian-first support is a core product requirement, not a cosmetic
translation task.

Implement and test all of the following:

-   Set the document language to Persian and direction to RTL at the
    document root.
-   Use a high-quality Persian font, preferably a self-hosted or
    properly licensed font such as Vazirmatn. Include a robust fallback
    stack.
-   Ensure navigation, sidebars, tables, forms, dialogs, breadcrumbs,
    charts, pagination, and icons are directionally correct.
-   Use Persian digits for all user-visible numbers, including prices,
    counts, chart labels, order IDs where appropriate, pagination, form
    hints, and validation messages.
-   Use Persian/Jalali dates everywhere in the UI, including filters,
    order timestamps, charts, date pickers, exports intended for Persian
    users, and notification timestamps.
-   Store timestamps in a timezone-safe canonical format (normally UTC)
    and convert them to the intended Iran timezone and Jalali calendar
    at the presentation boundary. Document the timezone policy.
-   Store monetary values in a consistent integer base unit. Convert and
    format them for display in toman. Never mix toman and rial
    implicitly.
-   Use locale-aware formatting utilities in one shared localization
    layer. Do not manually convert digits or dates independently in each
    component.
-   Support Persian text shaping, mixed Persian/Latin content, phone
    numbers, URLs, email addresses, and SKU values without broken
    ordering. Use appropriate bidi isolation for embedded LTR content.
-   Do not use CSS hacks that break RTL or mobile layouts.
-   Ensure validation, empty states, loading states, success/error
    notifications, accessibility labels, metadata, and transactional
    messages are Persian.
-   Avoid untranslated technical strings in the user interface.
-   Test long Persian labels, narrow screens, large text, and
    mixed-direction content.

**Responsive requirements:**

-   Mobile-first implementation.
-   Support small phones, large phones, tablets, laptops, and wide
    desktop screens.
-   No horizontal overflow at common viewport sizes.
-   Seller/admin side navigation should become a usable mobile
    navigation drawer or equivalent.
-   Tables should adapt to narrow screens through stacked rows,
    prioritized columns, or deliberate horizontal scrolling with clear
    affordances.
-   Storefront and checkout must be especially polished on mobile.
-   Touch targets must be comfortably usable.
-   Test at representative viewport widths, including approximately
    320px, 375px, 768px, 1024px, and 1440px.

### 5. Installable mobile web app (PWA)

The application must support installation on compatible mobile devices
as a Progressive Web App.

Implement:

-   A valid web app manifest with product name, short name, icons, theme
    color, background color, display mode, and start URL.
-   Appropriate app icons and splash/launch behavior where supported.
-   Service worker registration and a carefully designed caching
    strategy.
-   An install prompt or install guidance when the browser supports it;
    do not show a fake install button on unsupported browsers.
-   A helpful Persian installation guide for iOS Safari and Android
    browsers.
-   A standalone display experience with correct safe-area handling.
-   Offline fallback for appropriate public/static content.
-   Never cache private account pages, authenticated API responses,
    order/payment data, OTP responses, or other sensitive information in
    a way that could expose one user's data to another.
-   Clearly define which features require connectivity. Do not imply
    that checkout or payment works offline.
-   Test installability and update behavior on supported browsers.

### 6. Architecture and data flow --- choose the technology stack yourself

Do **not** ask the user to select a framework, language, database, ORM,
hosting provider, or component library. Choose the most suitable current
stack yourself based on the requirements below and Vercel deployment
compatibility.

Before implementation, present a short Architecture Decision Record
(ADR) explaining the selected technologies and why they fit. The user
explicitly wants you to choose the stack.

The architecture must separate concerns and remain maintainable. At
minimum, define these logical layers:

1.  **Presentation layer:** Persian RTL pages, responsive layouts,
    reusable components, forms, client-side state, and PWA experience.
2.  **Application/API layer:** authenticated operations, input
    validation, use cases, request orchestration, and response shaping.
3.  **Domain layer:** business rules for stores, products, variants,
    inventory, carts, orders, payments, subscriptions, and permissions.
4.  **Persistence layer:** database access, migrations, constraints,
    transactions, and repository/data-access boundaries.
5.  **Integration layer:** SMS provider adapter, payment gateway
    adapter, image/file storage adapter, and any email/notification
    provider.
6.  **Observability layer:** structured safe logs, error tracking hooks,
    audit events, and health checks.

Use a modular monolith unless there is a concrete, documented reason to
introduce distributed services. Avoid unnecessary microservices for the
initial product.

#### Core data entities

Design a normalized relational data model with appropriate constraints,
indexes, and relationships. Include at least:

-   User
-   UserSession or equivalent session record
-   OTPChallenge / OTPAttempt metadata (never store plaintext OTP)
-   Store
-   StoreMembership or StoreOwner relationship if multiple users may
    manage a store
-   StoreSettings
-   Product
-   ProductImage
-   Category
-   ProductVariant
-   InventoryAdjustment or stock ledger where appropriate
-   Cart
-   CartItem
-   CustomerContact / CustomerAddress as needed
-   Order
-   OrderItem (snapshot product title, selected variant, and unit price
    at purchase time)
-   Payment
-   PaymentAttempt / PaymentEvent
-   ManualPaymentReceipt
-   Subscription
-   Plan
-   SupportTicket
-   SupportMessage
-   Notification
-   AuditLog
-   PlatformSetting

You may refine the model, but explain the reason for additions or
omissions. Use database constraints and transactions to protect
important invariants. Product prices and order totals must be calculated
and verified on the server; never trust totals sent by the browser.

#### Required data flows

Document and implement sequence diagrams or clear step-by-step flows
for:

**A. OTP sign-in** 1. User enters mobile number. 2. Server normalizes
and validates the number. 3. Server applies per-number, per-IP, and
global rate limits and abuse controls. 4. Server creates a short-lived
OTP challenge using a cryptographically secure random generator. 5.
Store only a secure hash/HMAC of the OTP (with appropriate secret
management), expiration, attempt count, and delivery status. 6. SMS
adapter sends the code. In development/test mode, a mock adapter returns
a test code through a development-only mechanism. 7. User submits the
code. 8. Server validates challenge, expiry, attempt count, purpose, and
mobile number; consume the challenge atomically so it cannot be reused.
9. Server creates or retrieves the user and issues a secure session. 10.
UI receives only the necessary session result, never the production OTP.

**Mock OTP safety requirement:** The mock provider and any UI display of
the test code must be enabled only in explicitly configured
local/development/test environments. Production startup must fail safely
or disable the mock provider if mock mode is configured. Add automated
tests proving that production configuration cannot expose OTPs. Never
include a real OTP in analytics, error reports, or ordinary logs.

**B. Product creation and image upload** 1. Authenticated seller
requests an upload authorization or uses a secure upload route. 2.
Server verifies store ownership/role and file constraints. 3. Validate
file size, MIME type and actual file signature; use safe image
processing where appropriate. 4. Store files in an appropriate
production object-storage service compatible with the deployment
environment. 5. Save metadata and ownership association. 6. Prevent
untrusted file execution and unauthorized access.

**C. Customer checkout** 1. Customer browses public store and products.
2. Client submits product IDs, variant IDs, quantities, and
delivery/contact information. 3. Server reloads authoritative prices,
availability, store status, and purchase rules. 4. Server validates
quantities and stock. 5. Server calculates totals, discounts, shipping,
and payable amount. 6. Server creates the order and order items
transactionally, with a unique order reference and idempotency
protection. 7. For online payment, create a payment attempt and redirect
using the gateway adapter. 8. On callback, verify the gateway response
server-to-server; do not trust browser query parameters. 9. Update
payment and order states atomically and idempotently. 10. For manual
card transfer, show seller-configured instructions, accept a receipt
securely, and mark the payment as pending review until the seller/admin
verifies it. 11. Notify the seller and provide the customer a safe order
reference/tracking mechanism.

**D. Order management** 1. Seller requests orders for an authorized
store. 2. Server checks store membership and permissions. 3. Seller
changes status through a validated transition. 4. Server records actor,
timestamp, previous status, and new status in an audit trail. 5. Notify
the customer where appropriate. 6. Prevent invalid or unauthorized
status transitions.

**E. Subscription lifecycle** Define plan selection, checkout/payment,
activation, renewal/expiration, grace period if any, feature limits, and
enforcement. Plan limits must be checked on the server.

### 7. Security requirements --- non-negotiable

Security is a first-class requirement. Use a threat-model-driven
approach and document the threats and mitigations.

At minimum:

-   Secure authentication and session management.
-   Prefer secure, HttpOnly, SameSite cookies for browser sessions where
    appropriate; avoid exposing long-lived tokens to browser JavaScript.
-   Strong CSRF protection for cookie-authenticated state-changing
    requests.
-   Strict server-side authorization on every protected resource and
    action.
-   Enforce tenant/store isolation on every query and mutation. A seller
    must never access another seller's products, orders, customers,
    receipts, or settings by changing an identifier.
-   Validate and normalize all inputs on the server.
-   Use parameterized database operations and safe ORM practices.
-   Protect against XSS, CSRF, SQL injection, SSRF, open redirects, path
    traversal, mass assignment, IDOR/BOLA, and unsafe file uploads.
-   Rate-limit OTP requests, OTP verification, login, checkout, receipt
    upload, and sensitive admin actions.
-   Use cryptographically secure randomness and constant-time comparison
    where applicable.
-   OTP expiration, single-use semantics, maximum attempts, resend
    cooldown, and abuse monitoring.
-   Never expose secrets in source code, client bundles, logs,
    screenshots, or error responses.
-   Keep secrets in deployment environment variables or a suitable
    secret manager.
-   Use least-privilege database and service credentials.
-   Configure secure headers and a restrictive Content Security Policy
    appropriate to the app.
-   Apply safe CORS policy; do not use wildcard origins with
    credentials.
-   Validate payment callbacks and verify transactions server-to-server.
-   Use idempotency keys and database constraints for payment/order
    operations.
-   Maintain audit logs for privileged and financial actions without
    recording sensitive data.
-   Avoid leaking whether a phone number is registered through overly
    specific authentication responses.
-   Ensure error messages do not reveal internal implementation details.
-   Define backup, restore, retention, and deletion policies.
-   Add dependency and secret scanning where tooling permits.
-   Do not claim the system is secure merely because these controls are
    listed. Implement and test them.

Create a security checklist and a threat model. Identify anything that
remains a production blocker.

### 8. Payments and external integrations

Implement adapters/interfaces so providers can be replaced without
rewriting business logic.

**Online payment:** - Prepare an integration for an Iranian payment
gateway, but select the provider only after confirming current official
documentation and availability. - Use server-side payment creation and
server-to-server verification. - Validate amount, merchant/store
association, payment reference, callback state, and duplicate
callbacks. - Keep sandbox/test mode separate from production. - If
credentials are unavailable, implement a clearly labeled sandbox/mock
adapter. Never claim that real money was charged.

**Manual card transfer:** - Seller can configure card number, account
holder name, and payment instructions. - Customer can submit a receipt
image. - Seller can approve or reject with an optional note. - Store
payment evidence securely and limit access to authorized users. - Keep
order/payment states consistent.

**SMS:** - Implement a provider interface and development mock
provider. - Production provider credentials are configured only through
environment variables. - Never expose production OTP codes.

### 9. Product quality, accessibility, and performance

-   Build reusable design tokens and components from the approved
    references.
-   Use semantic HTML and accessible labels.
-   Keyboard navigation and visible focus states.
-   Adequate contrast and reduced-motion support.
-   Optimize images and use responsive image sizes.
-   Avoid layout shift and unnecessary client-side JavaScript.
-   Use pagination or cursor pagination for large lists.
-   Add loading, empty, error, success, and retry states.
-   Use server-side authorization and validation regardless of
    client-side validation.
-   Avoid overengineering and unnecessary dependencies.
-   Keep code readable, typed where supported, modular, and documented.
-   Add meaningful automated tests for critical flows.
-   Include realistic Persian seed data, clearly marked as demo data.

### 10. Phased delivery process

Work in phases. Do not attempt to deliver a large untested application
in one unreviewable dump.

At the end of **every phase**, you must:

1.  Update the actual project files.
2.  Run formatting, linting, type checks, tests, and build checks that
    are available.
3.  Fix all failures you can reproduce.
4.  Summarize what was implemented and what remains.
5.  Produce a complete updated project archive (for example, a ZIP)
    containing the current project source, excluding secrets, dependency
    caches, and unnecessary build artifacts.
6.  Provide the archive as a downloadable artifact if the environment
    supports file creation.
7.  Provide a Persian deployment/setup guide for that phase, including
    required environment variables and exact commands.
8.  Update the root `README.md` and the project documentation.
9.  List any manual setup, credentials, or external accounts still
    required.
10. Clearly state whether the phase is complete, partially complete, or
    blocked.

Do not claim a test, build, deployment, integration, or security check
passed unless it was actually run and its result is known.

#### Phase 0 --- Discovery, requirements, architecture, and UI audit

-   Inspect all attached reference images.
-   Inventory and map images to pages.
-   Identify ambiguities and missing business decisions.
-   Ask the user only the questions that materially block a correct
    design or implementation. Batch related essential questions into one
    concise message.
-   Do not ask the user to choose the technology stack.
-   Create:
    -   `docs/PRODUCT_OVERVIEW.md`
    -   `docs/USER_FLOWS.md`
    -   `docs/INFORMATION_ARCHITECTURE.md`
    -   `docs/DATA_FLOW.md`
    -   `docs/ARCHITECTURE.md`
    -   `docs/SECURITY_THREAT_MODEL.md`
    -   `docs/UI_REFERENCE_AUDIT.md`
    -   `docs/PHASE_PLAN.md`
    -   `docs/DECISIONS.md`
-   Provide an architecture diagram and key sequence diagrams.
-   Present the proposed stack with ADRs for user approval before major
    implementation.
-   Present page-by-page UI interpretations and mark pending approvals.

**Phase 0 deliverable:** documentation and an initial project
plan/archive. Do not silently invent unresolved business policies.

#### Phase 1 --- Foundation and design system

-   Initialize the project and selected stack.
-   Set up formatting, linting, type checking, tests, environment
    validation, and CI where practical.
-   Implement Persian RTL foundation, font, design tokens, responsive
    shell, navigation, reusable controls, notifications, forms, and
    error/loading/empty states.
-   Implement PWA foundations and safe caching policy.
-   Build the approved public landing page and authentication UI.
-   Add database connectivity, schema migrations, and seed framework.
-   Add a health check that does not expose sensitive information.

**Phase 1 deliverable:** runnable foundation, updated archive, setup
instructions, and screenshots/previews for UI review.

#### Phase 2 --- Authentication and account foundation

-   Implement OTP challenge lifecycle and mock SMS adapter.
-   Add mobile normalization, rate limiting, secure session lifecycle,
    logout, and account creation.
-   Show test OTP only in explicitly enabled non-production
    environments.
-   Add tests proving OTP is not exposed in production configuration.
-   Add roles and authorization foundation.

**Phase 2 deliverable:** tested OTP authentication and updated archive.

#### Phase 3 --- Seller stores, products, categories, and media

-   Implement store creation, unique slugs, seller ownership, settings,
    categories, product CRUD, variants, stock, and secure image upload.
-   Add seller UI for product and store management.
-   Enforce tenant isolation and plan-independent core limits.

**Phase 3 deliverable:** working seller product/store management and
updated archive.

#### Phase 4 --- Customer storefront, cart, checkout, and orders

-   Implement public store pages and product browsing.
-   Implement cart and server-authoritative checkout.
-   Implement order creation, order snapshots, inventory handling,
    idempotency, customer confirmation, and tracking.
-   Implement seller order management and valid order-state transitions.

**Phase 4 deliverable:** complete testable order journey and updated
archive.

#### Phase 5 --- Payments and notifications

-   Implement manual card-transfer workflow and secure receipt review.
-   Implement the selected online gateway adapter in sandbox/test mode
    first.
-   Add server-side payment verification, callback idempotency, payment
    audit events, and notifications.
-   Document the exact steps and credentials needed to activate
    production payments.

**Phase 5 deliverable:** tested sandbox/manual payment flows and updated
archive.

#### Phase 6 --- Admin, plans, subscriptions, and analytics

-   Implement platform admin area and protected operations.
-   Implement plans, subscriptions, feature limits, and lifecycle.
-   Implement meaningful seller analytics and platform reports.
-   Add support ticket workflows and audit views.

**Phase 6 deliverable:** complete admin and subscription capabilities
with updated archive.

#### Phase 7 --- Hardening, PWA, QA, and Vercel release preparation

-   Complete responsive and browser testing.
-   Verify PWA installability and caching behavior.
-   Run end-to-end tests for OTP, product management, checkout, payment
    callbacks, order management, and authorization boundaries.
-   Run security checks and review tenant isolation.
-   Review performance, accessibility, metadata, and SEO for public
    storefronts.
-   Configure Vercel deployment, environment variables, build settings,
    database migrations, storage, domains, and production monitoring.
-   Prepare rollback and backup/restore procedures.
-   Provide a production readiness checklist and clearly identify
    anything requiring external credentials or human verification.

**Phase 7 deliverable:** release candidate archive, deployment runbook,
environment variable template, test report, and production blockers
list.

### 11. Vercel deployment constraints

The final deployment target is Vercel. Select technologies and services
compatible with Vercel's current runtime and deployment model.

Do not assume that a local filesystem is durable or shared across
serverless instances. Use appropriate external managed services for
persistent relational data, object storage, and other stateful needs.

Document: - Required Vercel project settings. - Build and install
commands. - Environment variables for preview and production. - Database
provisioning and connection strategy. - Migration execution strategy
that is safe for deployment. - File storage configuration. - Domain and
HTTPS configuration. - Cron/background processing needs and compatible
implementation. - Logs, monitoring, and error reporting. -
Preview-vs-production isolation. - Rollback and backup/restore process.

Never commit `.env` files, API keys, database passwords, signing
secrets, or real customer data. Include `.env.example` with names and
safe placeholder values only.

### 12. Documentation and final handoff

Maintain a clear root `README.md` and a `/docs` directory.

The final documentation must explain in clear Persian:

-   What Shop-in-a-Link is and who it serves.
-   All user roles and capabilities.
-   Every page and its purpose.
-   Main seller, customer, and admin journeys.
-   Architecture and technology decisions.
-   Data model and data flows.
-   Authentication and security model.
-   OTP mock behavior and how to replace it with a real SMS provider.
-   Payment flows and how to activate a real gateway.
-   Jalali calendar, Persian numeral, timezone, and currency rules.
-   PWA installation and offline limitations.
-   Local development setup.
-   Environment variables.
-   Database migration and seed commands.
-   Test and build commands.
-   Vercel deployment instructions.
-   Backup, restore, monitoring, and rollback.
-   Known limitations and production blockers.

Create a concise product specification file named:

`docs/SHOP_IN_A_LINK_PRODUCT_SPEC.md`

This file must be a complete, self-contained Markdown explanation of the
product goal, audience, features, pages, user journeys, business rules,
architecture, data flows, security requirements, localization
requirements, PWA behavior, integrations, and phased roadmap. Keep it
updated as implementation decisions change.

### 13. Collaboration and question policy

The user is not expected to make framework or infrastructure decisions.
You own those decisions and must explain them.

Ask questions when a business rule or missing credential materially
affects correctness, security, money movement, or user experience. Do
not repeatedly interrupt the user for minor design choices. For
non-blocking details, choose a sensible default, document it in
`docs/DECISIONS.md`, and make it easy to change.

Important decisions that may require confirmation before the relevant
phase include: - Exact store URL/domain strategy. - Shipping fee and
delivery-region rules. - Whether customers can place orders as guests
(default: yes). - Product stock reservation and cancellation rules. -
Return/refund policy. - Whether one seller can own multiple stores. -
Subscription pricing and feature limits. - Which Iranian payment gateway
to activate. - Production SMS provider. - Whether sellers can invite
staff. - Required receipt retention period and privacy policy.

Do not invent legal compliance claims or guarantee regulatory
compliance. Identify areas requiring legal/accounting review.

### 14. Definition of done

A phase is not complete merely because the screens look finished.

A feature is complete only when: - Its UI is implemented and
responsive. - Its server-side business logic exists. - Its data is
persisted correctly when persistence is required. - Authentication and
authorization are enforced server-side. - Inputs and errors are
handled. - Relevant tests exist and have been run. - Documentation is
updated. - Known limitations are disclosed.

The project is ready for production only when critical security checks,
real provider credentials, database/storage configuration, payment
verification, backups, and deployment checks have been completed.
Clearly distinguish a demo, a staging release, and a production-ready
release.

### 15. Start now

Begin with **Phase 0**.

First inspect the attached UI reference images and this brief. Then
provide: 1. Your understanding of the product in a concise summary. 2.
The page and image reference inventory. 3. The proposed architecture and
data-flow overview. 4. The key security risks and mitigations. 5. The
proposed stack and ADRs (you choose; do not ask me to choose). 6. Only
the essential questions that block Phase 0 or the next implementation
decision. 7. The Phase 0 documentation files and updated project
archive.

Do not start by generating a generic template. Do not replace the
supplied UI direction with your own preferred design. Build the actual
Shop-in-a-Link product in phases, preserving the approved visual
language and the Persian-first requirements throughout.
