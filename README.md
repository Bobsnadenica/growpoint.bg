# GrowPoint

The [maintenance switch](public/maintenance.txt) controls whether visitors see the marketplace (`0`) or the “Очаквайте скоро” page with private pre-registration (`1`). See [the switch and CSV download instructions](#coming-soon-mode-and-private-pre-registration).

When coming-soon mode is off, the homepage presents [The Privileged Company](https://www.growpoint.bg/consultants/the-privileged-company) in the Spotlight banner and [Dimitar Todorov](https://www.growpoint.bg/consultants/dimitar-todorov) as a featured GrowPoint Superstar mentor. Dimitar's owner-supplied background is Cloud Architect / SRE / AIOps Engineer with 10 years of experience; his realistic AI portrait is disclosed in the biography. Promotional packages are admin-granted. The earlier fictional demonstration profile is hidden. Dimitar's profile is 100% complete with weekend availability at 09:00–17:00 Sofia time through 23 January 2027. These are fixed dates from the editor's 12-week batch, not a permanent recurring rule. The education section transparently says specific diplomas/certifications are not published; no credentials are invented.

Admins can also maintain an optional mentor/consultant profile: **Admin panel → Моят публичен профил**. New admin profiles start hidden. The editor's **Показвай моя профил публично** checkbox is applied when saving; disabling it hides the directory entry and public page without affecting admin access. Admin-owned expert profiles receive complimentary access; no payment is recorded.

The admin profile editor also has an independent **Показвай Spotlight банер на началната страница** checkbox. A Spotlight-tier expert can turn the banner off while retaining the Superstar badge and eligibility for the expert cards. Homepage banners and cards do not repeat the same profile.

GrowPoint is a Bulgarian career-consulting marketplace. It helps clients discover consultants and mentors, request sessions, manage documents, and continue the conversation around a confirmed session.

The project is a React single-page app with a small serverless AWS backend. Its public interface is Bulgarian; the code and operational documentation are English.

Shared links use a [1200 × 630 GrowPoint card](public/assets/social/growpoint-mentors.jpg) across the homepage, directory and expert profiles. The [editable layout](design/share-card.html) is kept outside the public build. To replace the card, export the layout at 1× to a new JPEG filename, update `src/index.html` and `src/lib/seo-data.json`, then check the generated HTML and image with `npm run smoke:prod` after deployment. Sharing apps can cache previously fetched previews.

## Coming-soon mode and private pre-registration

The presentation starts with a blurred preview, moving connection lights, soft ambient glows and the **Очаквайте скоро** tape. The original colours, type and headline are preserved. Background motion pauses while the form is open and respects reduced-motion preferences. The public footer contains only privacy information; admins access `/admin` directly. Public routes show this screen while the switch is on; authenticated admins can still use the normal site. Login and legal pages remain available. Admins can preview the reveal with `/?preview=soon`.

Edit [`public/maintenance.txt`](public/maintenance.txt): **`1` = coming soon**, **`0` = normal website**. Run `npm run deploy:maintenance` to publish only this small file without rebuilding or running Terraform. A full CloudFront deployment also includes it. Local edits alone do not change production. Open pages recheck on focus and every 60 seconds; an unavailable/invalid initial setting keeps the reveal screen visible. Root `maintenance.txt` is a generated legacy Pages copy.

The form collects first/last name, user-or-mentor interest, email, optional phone/comment and explicit launch-contact consent. Closing and reopening preserves the draft within the current page; navigation or reload clears it. Required fields are explained, connection failures keep the entries for retry, and confirmation receives keyboard focus. The footer has no animation-control button. It **does not create an account, grant a package or send email**. A separate on-demand DynamoDB table stores the private list, with 180-day expiry and automatic TTL cleanup. Duplicate email requests are acknowledged without overwriting the earlier submission. Body/field validation, a honeypot, atomic short-lived per-IP limits and API throttling bound abuse without a new service.

Admins use **Предварителни регистрации → Изтегли CSV за Excel** in `/admin`. The [direct CSV download link](https://www.growpoint.bg/admin?download=preregistrations#preregistrations) signs the admin in if needed, then starts the download. CSV requests require a valid Cognito admin session; no public data file or permanent bearer link exists. UTF-8 BOM, quoted fields and formula protection support Excel/Numbers/Sheets. The list is separate from registered-account statistics. Coming-soon mode controls presentation; it does not replace backend authorization for private data.

## Product behaviour

- **Clients** create a free account, build a private profile, browse public expert profiles, request sessions, and manage bookings.
- **Consultants and mentors** manage a profile, availability, bookings, meeting links, and confirmed-session messages.
- **Admins** invite experts, manage visibility packages and featured status, restrict accounts, send admin messages, inspect platform metrics, and mark a booking paid until online payment is introduced.
- **Memberships:** Start (€9.99/month), Grow (€29.99/month), and Spotlight (€99.99/month) are the current expert tiers. Client accounts are free.
- **Tier benefits:** every active expert offers one free client session per scheduled calendar month (Europe/Sofia), claimed atomically by the first client who chooses it. Cancel/decline before the start releases it; a started session consumes it. Points are separate. Grow/Spotlight have catalogue/homepage priority; Spotlight also has a personal homepage banner, profile colors and tracked podcast/campaign/quarterly-room requests. Admins schedule and record fulfillment; requests do not guarantee an unconfirmed venue or date. All benefits reuse existing tables and on-demand requests, without a new recurring service.
- **Onboarding:** expert purchase is implemented behind a server activation gate. While that gate is closed, onboarding remains an admin email invite with complimentary membership. After activation, a self-service expert draft still needs a bank-verified purchase before publication. A consultant becomes public only when membership is active and the profile satisfies the server-side visibility rules.
- **Bookings** — Clients request a time. Experts can accept, decline or propose a change. The expert hosts the call on Zoom, Teams or another service and adds the HTTPS link in **Моите сесии**. GrowPoint handles the schedule, calendar export, messages, file permissions and reminders.
- **Payments:** Live card charging is disabled. The public site gives experts an invitation path while billing is unavailable. The guarded subscription flow now records server prices and consent, verifies bank settlement, manages paid periods and monthly renewals, and supports cancellation/refund requests. It is not certified for live charging; see the [billing design and operations](docs/billing-integration.md). A booking is unpaid, admin-marked paid, or free through points/the expert's monthly offer; unpaid meeting links stay hidden. The isolated, default-off admin DSK sandbox passed five EUR 1 fake-card website-to-bank-and-return cases with independent bank verification. Earlier portal-only cases are separate evidence. No real funds or production entitlements changed. Sandbox is disabled with empty deployed credentials; live charging is also disabled. Production approval, recurring bank proof and customer-email delivery remain outstanding. Operational alerts to the public admin alias were confirmed and a test was received on 8 November. See the [DSK results](docs/dsk-sandbox-results-2026-10-01.md).
- **Terms:** `/terms` includes the supplied V-POS clauses: Visa/Mastercard/bCard debit, credit and business cards; Identity Check/VISA Secure; a 4000 EUR maximum; no card-data storage; refunds to the same card. Card terms apply when payment is available for the selected service. Confirm the conditions with the provider and legal reviewer before enabling payments.

## Finding the next step

Visitors can search on the [homepage](https://www.growpoint.bg/), browse by goal or open the [directory](https://www.growpoint.bg/users). Homepage topics show a real profile count or a clearly marked example. All six topics remain in the directory. Prospective mentors and consultants can [request an invitation](https://www.growpoint.bg/contact?topic=expert). The form prepares an email draft for the visitor to review and send.

- **Find a match.** Topic filters use the expert’s headline, tags, specializations and session topics. Incidental words in a biography do not establish expertise. Search and city edits apply on submission. Filters can be removed individually or cleared together.
- **Compare experts.** The directory shows duration, price or a price-on-request label, and upcoming times. The 4.5+ filter requires reviews. Package priority applies within matching results. The seven-day filter includes bookable times more than five minutes away.
- **Request a time.** Selecting a time on a card opens that hour in the profile calendar. The site checks availability again, keeps the selected time through same-tab sign-in for up to 15 minutes and requires the client to submit the request. The expert still needs to accept it.
- **Keep availability current.** The schedule editor shows the next opening and the last day with free times when the schedule spans multiple days. Weekly patterns cover a finite date range.

These changes use the existing API and add no recurring services. Conversion impact has not been measured.

## Topic previews and homepage

The [directory](https://www.growpoint.bg/users) lists bookable experts from the public API first. A separate **Това може да си ти** section illustrates three topics while they have no public matches.

| Topic | Example session |
| --- | --- |
| [Communication](https://www.growpoint.bg/users?persona=communication-growth) | Rehearse the opening minute of a presentation. |
| [Finance](https://www.growpoint.bg/users?persona=finance) | Organize a monthly budget using example figures. |
| [Creative skills](https://www.growpoint.bg/users?persona=creative-practical) | Select five photographs for a first portfolio. |

Each card carries a **Пример** label and uses the same [fictional portrait](public/assets/mentors/topic-preview.jpg) from the original GrowPoint design assets. Selecting it opens a session outline with links to request an expert invitation or browse real experts. Previews never enter accounts, ranking, reviews, availability, bookings or admin statistics. A public match automatically retires that topic’s example on the next catalogue refresh. Additional filters, pending requests and API failures suppress previews.

Edit or remove a topic’s optional `preview` field in [personas.ts](src/lib/personas.ts) to change its example. No database changes are needed. The old `/examples/:id` links continue to redirect to the directory.

Spotlight homepage banners use the expert’s portrait, optional cover, up to three expertise topics and a public profile link. The homepage SVG animation pauses offscreen or in a hidden tab and respects reduced-motion preferences.

## Admin statistics

Open **`/admin`** while signed in with a Cognito **admin** account. Management and monitoring share this single panel; the old `/admin/dashboard` address redirects there. There is one statistics component and refresh loop, not duplicate sets of counters. There is no separate shared password. Both the page and API enforce admin access; the API checks current Cognito group membership.

The dashboard reports registrations, clients, consultants, mentors, profiles at 100%, public experts, booking/payment states, chat messages, reviews, documents, invitations, email outcomes, API errors, and 30-day activity charts.

Statistics use a shared, on-demand 15-minute snapshot with a refresh lock. Every statistics request rechecks Cognito, and changed identities invalidate the snapshot. The panel refreshes on focus. No statistics scan runs when nobody requests the dashboard. Email counters start when this version is deployed: **SES acceptance is not delivery**, and Cognito verification emails are not included. Visits mean browser sessions per day, not unique people. Historical chat totals may be incomplete before the cumulative counter was introduced. Unavailable/partial data is labelled, not fabricated.

## Cognito, DynamoDB, and website consistency

**Cognito is the identity authority; DynamoDB stores application state.** Cognito does not automatically delete DynamoDB records. This project supplies that connection:

1. A regional write-management CloudTrail trail captures events; EventBridge filters Cognito delete/disable/enable operations. EventBridge invokes the existing Lambda to reconcile the affected pool.
2. Cleanup removes private user data and uploads, releases future client booking slots, cancels future affected bookings, and retains non-public expert tombstones and anonymized booking history needed by the other participant. Point refunds are atomic. Failures remain retryable.
3. The existing hourly maintenance job runs a reconciliation at most once per day as a fallback. Missing entries in eventually consistent `ListUsers` are verified with `AdminGetUser` before cleanup; an inventory omission alone never authorizes deletion.
4. Every authenticated API request checks that its caller still exists and is enabled. This closes the gap where a valid JWT survives deletion/disablement. Admin requests also check current group membership.
5. Public identity checks cache for 60 seconds and public HTTP responses for 30 seconds. Visible catalogue/profile pages refresh each minute and on focus. Visible signed-in pages revalidate through notification polling.

This is **near-real-time, eventually consistent propagation—not an instantaneous guarantee**. CloudTrail/EventBridge can be delayed; the daily fallback repairs missed events. Private API checks operate independently of event delivery. Self-service deletion retains its seven-day grace period before final Cognito and application cleanup. Direct manual DynamoDB edits are not a supported account-management workflow.

## Keeping costs small

- No new always-on server, NAT gateway, provisioned Lambda concurrency, analytics service, or statistics database.
- DynamoDB remains on-demand; dashboard scans occur only on stale admin requests, with a shared snapshot and refresh lock.
- Public inventory uses `ListUsers`, avoiding bulk `AdminGetUser` calls that can count inactive users toward Cognito MAU billing. Authoritative private checks apply to users actually using the application.
- The trail logs regional write-management events, excluding KMS/RDS Data API; EventBridge filters four Cognito lifecycle operations. Trails cannot select management events by event name or Cognito event source. No read/data events, Insights, or CloudTrail Lake are enabled. Private audit objects expire after 30 days; write volume from other services also contributes to S3 usage.
- Terraform adds an account-wide $5 monthly warning budget: actual-spend warning at 20% (about $1), forecast warning at 100%. **A budget is not a hard spending cap.**

Low traffic should incur small usage-based costs, but **$0 is not guaranteed**: domain registration, storage, backups, alarms, requests, and free-tier eligibility still matter. Do not remove recovery or identity protections solely to chase zero cost. Review the AWS bill after deployment. See [Cognito cost tracking](https://docs.aws.amazon.com/cognito/latest/developerguide/tracking-cost.html) and [CloudTrail pricing](https://aws.amazon.com/cloudtrail/pricing/).

## Architecture

```mermaid
flowchart TB
  subgraph Web[Static website]
    GH[GitHub - source and CI] -.->|Reviewed manual deployment| CF[CloudFront + private S3 - production]
    CF --> SPA[React + Vite in the browser]
    LEGACY[GitHub Pages - legacy fallback] -.-> SPA
    SPA --> ADMIN[Unified admin panel]
  end
  subgraph Identity[Identity and access]
    C[Cognito - sign-in and groups]
    CT[CloudTrail - regional write events]
    EV[EventBridge - Cognito lifecycle filter]
    C -.-> CT --> EV
  end
  subgraph Backend[Serverless application]
    API[API Gateway - public routes and protected JWT routes]
    L[One Lambda - authorization and business logic]
    D[(DynamoDB - profiles, bookings, counters)]
    PR[(Private pre-registration table - on demand, TTL)]
    S[(Private S3 - documents and images)]
    E[SES - transactional emails]
    JOB[EventBridge hourly maintenance]
    CW[CloudWatch - logs and alarms]
    API --> L
    L <--> D
    L <--> PR
    L --> S
    L --> E
    L --> CW
    JOB --> L
  end
  SPA <-->|Sign-in and tokens| C
  SPA -->|HTTPS requests| API
  ADMIN -->|Same API, admin checks| API
  L -->|Current identity and role checks| C
  EV -->|Reconcile account state| L
  SPA -.->|Authorized short-lived signed URLs| S
  L -.->|Default-off admin-only UAT; no entitlements| BANK[DSK sandbox - hosted card entry]
  classDef static fill:#eaf4ee,stroke:#387052,color:#173926
  classDef secure fill:#edf2fc,stroke:#496ca8,color:#233751
  class SPA,GH,CF,LEGACY,ADMIN static
  class C,API,L,D,PR,S secure
```

The frontend uses Cognito for email/password authentication and optional hosted-UI social identity providers. API Gateway validates Cognito JWTs before protected requests reach the Node.js 22 Lambda. The Lambda owns authorization, validation, data access, notification creation, signed S3 URLs, email sending, identity reconciliation, scheduled deletion, and reminders. Legacy mock seed/refresh jobs and the static example catalogue are removed; the owner-managed demonstration account uses the normal backend.

### How a session works

1. Browse a real public expert: active membership and server-side visibility rules determine eligibility.
2. Sign in, choose availability, and request a booking. Lambda validates identity, ownership, and slot state before persisting it.
3. The expert accepts or updates the request. The application records notifications and attempts transactional email through SES.
4. For confirmed sessions, the client can see the meeting link when the booking is free or marked paid. Reminders and calendar downloads point to **Моите сесии** for the current details. Cancellation hides the link from the client. The host must invalidate any previously copied link at the meeting provider.
5. Participants confirm completion and the client may review the session. Aggregate counters feed the same admin panel.

The card-checkout preview is deliberately outside this payment flow: opening it or clicking its payment action does not call a payment provider or unlock anything.

Public expert pages are cacheable briefly; media URLs are signed and short-lived. Documents remain private, download through signed URLs, and may be shared only with a consultant connected to a confirmed booking.

## Repository guide

| Path | Purpose |
| --- | --- |
| `src/app/legacy/SiteAppLegacy.tsx` | Main product UI: catalogue, expert profile, authentication, dashboard, booking, availability, points, and file flows. |
| `src/app/layout/AppShell.tsx` | Application shell, navigation, routing, theme, cookie consent, and header notifications. |
| `src/app/pages/` | Route-level wrappers and standalone pages such as admin, messages, legal, profile, and notifications. |
| `src/app/components/HomeDiscovery.tsx`, `HomeDiscovery.css` | Compact homepage topic links, booking guide and native FAQs, using existing routes and light/dark tokens. |
| `src/lib/` | API client, Cognito integration, types, SEO, uploads, dates, notifications, and URL helpers. |
| `src/styles/global.css` | Global light and dark theme styling. |
| `backend/api/index.cjs` | Lambda route dispatch and business logic. |
| `backend/api/identity.cjs`, `account-lifecycle.cjs` | Live identity validation and account cleanup. |
| `backend/api/monitoring.cjs`, `metrics-cache.cjs` | Aggregate counters and cached statistics. |
| `tests/` | Isolated Node regression tests with stubbed AWS clients. |
| `memory.md` | Maintained project context and release checklist. |
| `infra/terraform/` | Cognito, API Gateway, Lambda, DynamoDB, S3, SES, production CloudFront, alarms, and EventBridge infrastructure. |
| `scripts/` | Build, deployment, secret scan, production smoke check, seed, migration, and maintenance scripts. |
| `public/` | Static assets copied into a build. |
| repository root `index.html`, `assets/`, and route folders | Generated legacy GitHub Pages output; owner creatives remain in `assets/advertisement/`. |
| `dist/` | Ignored production CloudFront build, generated by `npm run build:cloudfront`. |

## Data model and access boundaries

Four DynamoDB tables hold application state:

- `users`: Cognito-sub keyed private profiles, preferences, points, notification list, documents, referral state, invitations, and the visit counter.
- `consultants`: expert profiles, ownership, public slug, availability, membership/package state, visibility status, and aggregate review data.
- `bookings`: client/consultant relationship, slot, workflow state, payment state, messages, review, and meeting-link state.
- `preregistrations`: private launch-interest records and short-lived rate counters. These are not Cognito accounts and never inflate user statistics. Only admin-authorized exports expose submitted contacts.

The public catalogue exposes only visible consultant records and strips owner, booking, moderation, storage-key, and package-source fields. A member share link exposes a deliberately limited, unlisted profile card; it excludes email, documents, goals, plan, bookings, and other private fields. Admin authority comes from Cognito's `admin` group; the `consultants` and `clients` groups determine account roles at bootstrap.

Uploads are written directly to private S3 paths through short-lived pre-signed URLs. The Lambda validates path ownership and creates download URLs instead of exposing the bucket publicly. The browser should never receive AWS credentials.

## Local development

Prerequisites: Node.js 22, npm, and (for infrastructure work) Terraform and configured AWS credentials.

```bash
npm ci
npm --prefix backend/api ci
npm run dev
```

The app reads public browser configuration from Vite variables. Create a local ignored `.env.local` when needed:

```dotenv
VITE_APP_NAME=GrowPoint
VITE_AWS_REGION=eu-west-1
VITE_API_BASE_URL=https://your-api.example
VITE_COGNITO_USER_POOL_ID=your_pool_id
VITE_COGNITO_USER_POOL_CLIENT_ID=your_public_client_id
VITE_COGNITO_DOMAIN=your-hosted-ui-domain
VITE_COGNITO_SOCIAL_PROVIDERS=Google,Apple,LinkedIn
VITE_BASE_PATH=/
```

`VITE_*` values are compiled into the browser bundle and therefore are **not secrets**. Do not put passwords, AWS access keys, OAuth client secrets, Stripe secrets, private keys, or Terraform variables in any frontend environment file.

## Verification

```bash
npm run build                 # theme guard, TypeScript, Vite build, static routes
npm run build:cloudfront      # same checks; production files in dist/
npm test                      # isolated regression tests; no production mutations
node --check backend/api/index.cjs
bash scripts/check-secrets.sh
npm audit
npm --prefix backend/api audit
npm run smoke:prod            # read-only production checks; requires configured access
```

`npm run build` regenerates the legacy GitHub Pages files in the repository root. `npm run build:cloudfront` writes the production build to `dist/`. Neither command publishes the website; review generated changes before committing.

Tests cover authorization, identity deletion/disablement, cleanup, pagination, private meeting links, telemetry, and statistics caching. Production smoke is read-only. The old `--live-mutate` workflow is retired because it fabricated paid states/attendance and manually repaired data, so it could not prove production workflows.

`npm run qa:identity` performs **no requests or changes** by default. After explicit owner approval, `npm run qa:identity -- --live-identity --allow-disposable` tests one suppressed-mail disposable client against the current Terraform target: login/bootstrap persistence, disable/enable, old-session rejection, deletion and automatic DynamoDB/referral cleanup. It never repairs application rows to manufacture a pass. Bounded event timeouts are inconclusive, not successful; this narrow check does not certify S3/files, expert-booking cleanup or recipient email delivery.

## Deployment and infrastructure

- **`growpoint.bg` and `www.growpoint.bg` use CloudFront with a private S3 origin.** Apex redirects to canonical HTTPS www. GitHub stores source, runs CI, and retains the legacy Pages build. **A Git push does not publish CloudFront.**
- `npm run deploy:cloudfront` builds `dist/`, publishes assets before HTML, keeps previous hashed chunks for open tabs, and invalidates all routes with one wildcard. Only hashed JavaScript/CSS receive one-year immutable caching; stable assets revalidate after 300 seconds. Existing owner creatives are copied into the CloudFront build without changing their source files.
- Both DNS routes and validation records are published, the managed certificate is issued for apex and www, and the distribution is deployed. **The complete domain gate passes 4/4:** both hosts have valid TLS and secure HTTP redirects. The authorized apex cutover preserved existing mail and certificate-validation records. The canonical redirect preserves encoded invite/referral/OAuth parameters.
- Backend and infrastructure changes are applied from `infra/terraform/`. Every new Lambda route must also have a matching `aws_apigatewayv2_route` resource.
- Terraform enables DynamoDB point-in-time recovery, private/encrypted storage, API throttling, Lambda error/throttle and HTTP 5xx alarms, hourly maintenance, Cognito lifecycle events, and cost alerts.

Use this safe deployment order:

```bash
npm run build
npm test
bash scripts/check-secrets.sh
node --check backend/api/index.cjs
terraform -chdir=infra/terraform fmt -check -recursive
terraform -chdir=infra/terraform validate
terraform -chdir=infra/terraform plan
```

Run `terraform -chdir=infra/terraform init -upgrade` when adopting the provider lock update (AWS 6.63). This version supports the pool friendly-name change in place; its ID and accounts remain unchanged. Review the plan before applying it. Never approve a plan that destroys a DynamoDB table or replaces the Cognito user pool unless a deliberate, tested migration is in place.

After any authorized backend apply, commit and push the intended release, then run `npm run deploy:cloudfront`. Wait for the CloudFront invalidation to complete and verify live www HTML, referenced JavaScript/CSS, media MIME types, direct SPA routes, and authentication. CI validates changes but does not upload production files. Verify release bytes after each deployment; a successful push or invalidation request alone is not deployment proof.

## Security and privacy rules

- The repository is public. `infra/terraform/terraform.tfvars`, local environment files, state files, credentials, and private-key formats are ignored by Git.
- Sandbox settings also stay in ignored owner-only files. The secret gate rejects force-added `.tfvars`, state/backups and saved plans; sandbox credentials are absent from the deployed Lambda while testing is disabled.
- Keep public documentation, fixtures, generated frontend assets, and commit history free of credentials and personal data.
- API Gateway JWT authorization is necessary but not sufficient: Lambda handlers also enforce ownership, role, admin-group, visibility, and upload-path rules.
- `restricted` accounts are blocked from mutations even while a previously issued JWT remains valid.
- Use `createPortal(..., document.body)` for new modal or lightbox UI so overlays stay above the sticky shell.
- Every newly introduced colour must receive a dark-theme override; `npm run build` enforces this rule.

## Current limitations and roadmap

### QA snapshot — through 10 November 2026

**Expert visibility:** admins can choose **Automatic at 100%**, **Shown**, or **Hidden** on each expert card. Saving a complete profile or granting any tier (including Start) publishes an active member into the catalogue. Explicit hiding survives later edits. Showing cannot bypass inactive membership, suspension, deletion, or a disabled/missing Cognito account. Portrait/cover images are optional; provided image URLs must still be valid. The authenticated visibility route is deployed; no bulk publication was performed.

**Launch is not yet certified.** The 8 October work improves public discovery and copy; it does not close the remaining launch gates. The 3 October disposable-client lifecycle passed 8/8 live checks; a separate genuine client also passed scheduled-deletion/cancellation, signed PDF upload/download and automatic Cognito/DynamoDB/S3 cleanup. That release's deployed smoke and domain checks passed. Natural seven-day expiry and expert-booking cleanup remain untested live. SES production access was approved on 8 November; direct SES delivery through the contact/admin aliases passes; actual customer-notification workflows and new-account inbox signup remain unverified, and legal/operator approval remains outstanding. The 1 October payment/security baseline is unchanged: five website sandbox card cases passed and all four supplied QA accounts were rotated with old sessions rejected. That release disabled sandbox access and cleared deployed credentials. The 8 November SNS admin subscription is confirmed with a received test; a fresh full Terraform plan has zero managed changes. History cleanup also requires separate approval. See the [latest UX/QA report](docs/qa-2026-10-08.md), [lifecycle QA](docs/qa-2026-10-03.md) and [security audit](docs/public-repo-security-audit-2026-10-01.md).

Run `npm run smoke:prod -- --require-public-profile` to fail the read-only smoke check when no public expert is available. The normal command now reports that check as skipped, not passed.

Live checks use owner-supplied QA accounts and explicitly authorized disposable identities only. Automated and intercepted-browser fixtures are separate evidence, not proof of actual email or completed social-provider callbacks. The disposable client uses suppressed creation mail, so its successful lifecycle does not prove inbox signup.

| Area tested | Result | Remaining issue / scope |
| --- | --- | --- |
| [Search, profiles and sessions](docs/qa-sessions-2026-12-16.md) — 16 December | **326/326 regressions** and **36/36 isolated session checks**. Both browsers passed responsive layout and keyboard checks. Both reminder variants were accepted by the SES simulator. | No customer booking or inbox delivery test. Calls use the expert’s external provider. |
| Topic previews — 16 December | **324/324 regressions**. Chromium and WebKit verified category navigation, the shared image, invitation links, filters and return to bookable experts. | Replacement by a matching expert and failed API responses were simulated in the browser. No test accounts or bookings were created. |
| [Search to booking and expert onboarding](https://github.com/Bobsnadenica/growpoint.bg/commit/069269f1) — 15 December | **321/321 regressions**, **27/27 local billing checks**. Live Chromium and WebKit each passed 76 checks. All four QA sign-ins, dashboard reads, selected-time recovery and sign-outs passed. | Automated accessibility scans covered 9 pages in two layouts. Live booking submission, file transfers, email delivery, social sign-in and payments were outside this pass. |
| Sharing, discovery and booking — 15 December | **316/316 regressions** and **27/27 local billing checks** passed. Chromium and WebKit covered search, filters, sharing fallbacks and calendar navigation. Verified client, expert and admin sign-in and dashboard reads. A selected time in the following month survived client sign-in. | Mobile checks used browser viewports. Conflicting bookings, retries and availability changes used simulated responses. No live booking, email or charge was initiated. |
| Coming soon and private pre-registration — 10 November | **313/313 regressions pass**; 320/390px and desktop UI checked, including typed-comment focus in light/dark themes. Live browser submission, independent saved-row readback, duplicate protection and authenticated direct CSV download pass. Anonymous export is rejected. Source assets match production; smoke **19/19**, HTTPS **4/4**, CI and legacy Pages pass; full Terraform plan has no changes | Mode **1** is live. Local mode **0** restoration passes; production was kept hidden. Synthetic test row/download removed and admin count returns to zero. Automatic 180-day expiry is configured, not a natural six-month timer test. No payment/email/account change. See [QA details](docs/qa-coming-soon-2026-11-10.md). |
| Coming-soon visual polish — 11 November | **313/313 regressions pass.** Live desktop/mobile checks confirm the requested text/link removal, moving connection lights, pause/resume during form entry and readable focused comments. CI/Pages, byte verification, smoke **19/19** and HTTPS **4/4** pass | Same colours, typography and headline; CSS/SVG effects add no service. Reduced-motion rules remain in place; no physical-device/OS reduced-motion walkthrough claimed. Backend and payment settings unchanged. |
| Responsive layouts — 11 November | Chromium and WebKit checks cover 320–1920px, including phone landscape. Profile fields fit their panels, setup tabs wrap, and registration and availability controls stack on narrow phones. | Main-site and signed-in layouts use local previews with synthetic account data. |
| DSK configuration — 10 November | **306/306 regressions pass**; build/theme/type/secret checks pass. Live operator access verified; adapter credential limits aligned with bank specification | Fresh sandbox recurring initialization still returns error 11. Email 2FA is enabled; API users remains absent after reload and a fresh 2FA sign-in. DSK documents a separate management permission requirement; secure API password rotation/configuration remains blocked. Real charging remains disabled. See [current payment checks](docs/qa-payments-2026-11-10.md). |
| Expert subscription integration — 8 November | **305/305 regressions and 27/27 DynamoDB Local integration checks passed**, no skips; build/theme/type checks and public secret guard pass. Local 320/390/1440px checkout, consent, cancellation, history and refund-request UI checked | Bank adapter sandbox capture and full refund passed. Actual recurring initialization through the new service is **blocked by DSK code 11**. Pushed source and cleanup fix pass CI/Pages; reviewed non-destructive AWS apply and CloudFront deployment verified. Index and authenticated existing-Google admin/owner reads pass, source bytes match live, smoke19/19 and HTTPS4/4. Live flags remain off; real-money recurring/card/refund and delivered customer receipts are unverified. See [payment QA](docs/qa-payments-2026-11-08.md). |
| Merchant/adapter review — 8 November, earlier release | **304/304 tests pass.** New adapter completes a bank-hosted fake-card payment and independent capture verification. Merchant details and purchased-membership guards deployed; CI, live byte verification, smoke19/19 and HTTPS4/4 pass. | **Recurring launch blocked:** DSK sandbox refuses recurrent initialization with code 11. At that release the subscription application was unfinished; the newer integration row above supersedes it. Live credentials, successful bank recurring/customer emails and real-card proof remain open. See [payment QA](docs/qa-payments-2026-11-08.md). No live charging enabled. |
| DSK production preparation — 2 November | Local gateway and order-ledger checks cover server-owned expert-tier amounts, idempotency, account ownership, restricted URL origins, bank-status validation, partial refunds and ambiguous or contradictory responses. **299/299 tests pass.** | Preparation only: the modules are not connected to an API route or deployed for live charging. The owner selected automatically renewed expert subscriptions; bank permission, subscription implementation, recovery, legal terms, email delivery and real-card proof remain open. Public checkout remains a preview. See the [launch checklist](docs/dsk-recurring-launch-checklist.md). |
| Expert profile and pricing — 2 November | **287/287 tests pass.** Live expert cards show one neutral no-reviews message and the saved session price. Company qualifications and 392 weekend slots were read back independently; the live calendar shows all 14 starts on both weekend days, including 23:00. Smoke19/19 and domain4/4 pass. | Weekly generation adds a finite batch of dates; it is not an automatically recurring schedule. Existing payment preview is unchanged; displaying a price does not charge a customer. |
| Profile and availability guidance — 2 November | **285/285 tests pass.** Local responsive previews at 320/390/1440px cover the compact availability overview, single-day and weekly choices, weekend preset, draft retention and dark theme. Live mobile public-profile check confirms changing the day clears the old booking time; smoke 19/19 and domain checks 4/4 pass. | Editor previews use synthetic local data and are not a physical-device or authenticated live-save test. Guidance and presets are local, rule-based helpers; no AI service is connected. |
| Live chat and document sharing — 2 November | **Passed through the production API:** client request, expert acceptance, two-way chat, both in-app notifications, synthetic upload, expert download with matching bytes, unrelated-user denial, share revocation and cancellation. Test files and temporary availability were removed; the expert was returned to hidden. | This is an authenticated API-to-storage check, not a new browser or physical-device walkthrough. Cancelled QA bookings and archived messages remain in test accounts. Previously issued download links can remain usable for up to 15 minutes. |
| Mobile dashboard and profile review — 1 November | **283/283 automated tests**, build and secret guard pass. Local authenticated client/expert checks cover 320/390/1440px layout, profile-step navigation and draft retention, and adding/removing an unsaved availability slot. Live client/expert/admin profile, booking and notification reads return 200; production smoke19/19 | The local checks use an API proxy, not physical-device proof. Fresh end-to-end booking/chat/file mutations and real customer email delivery were not tested in this pass. SES is still in sandbox; real DSK payments and operator/legal approval remain launch gates. |
| Admin mentor editor and separate homepage placements — 1 November | **282/282 tests pass**; signed-in Google admin saved Dimitar's mentor profile and banner preference. Public browser confirms loaded avatar, company-only Spotlight banner and Dimitar-only Superstar card. Smoke19/19 and HTTPS domains4/4 pass | Both profiles have no supplied future appointment times; qualifications were not invented. Payments and email launch gates remain separate. |
| Professional demonstration content — 8 October follow-up | **280/280 regressions passed**, no skips; build/theme/TypeScript, secret guard and diff checks pass. Authenticated API save/readback and separate public readback match all 11 content fields; account privileges, bookings and protected profile fields unchanged | Source `dccf6ffe` pushed with successful CI/legacy Pages and deployed to CloudFront. Local and native-origin 390/1440px light/dark checks pass: portrait, 190-character header cap, complete multiline text and session approach, no overflow. Smoke 19/19 www and 20/20 CloudFront; fresh domains 4/4 after one earlier HTTP timeout. HTML, six JS/CSS chunks and four owner media files match full bytes. No future slots, reviews or paid benefits added; other launch gates unchanged. |
| Portrait-first Spotlight banner — 8 October follow-up | **277/277 local regressions passed**, no skips; build/theme/TypeScript and secret guard pass. Local 320/390/768/1440px light/dark checks fit, portrait loads and CTA is ≥44px. Fresh native-origin 390/1440px light/dark checks and keyboard profile navigation pass | Source `baa993c7` pushed, CI/legacy Pages successful and CloudFront invalidation complete. HTML, all six built JS/CSS chunks and four owner media files match production bytes; smoke 19/19 www, 20/20 CloudFront and domains 4/4. Failure/recovery fixtures are local; no account or launch-gate changes. |
| Public discovery and copy — 8 October | **271/271 local regressions passed**, no skips; final build/theme/TypeScript, public secret guard and diff checks pass. Local home/directory checks at 320/360/390/768/1440px in both themes fit; new targets ≥44px. Live native-origin topic links, search/back/reset, guide/FAQs and public-profile navigation pass without runtime errors | Source `a5ea28bd` pushed with passing CI/legacy Pages and deployed to CloudFront. Live home 390/1440px light/dark and mobile dark directory fit. Proxy/empty/503 fixtures are separate evidence; no engagement uplift or new authenticated/payment/launch-gate proof. |
| Backend/lifecycle release — 3 October | **265/265 passed locally**, no skips; backend syntax and Terraform format/validation passed alongside that release's build checks | Source `33715795` pushed, CI/Pages passed and frontend deployed. Backend Active/Successful, archive hash matched; anonymous cancellation 401. Disposable client cancellation/file cleanup passed live within the scope below. |
| Public repository security | Historical QA credential exposure confirmed; all four supplied accounts rotated and old sessions rejected | Current public files/build checks pass. History cleanup remains separately approval-gated; scanner success cannot erase old copies. |
| Existing public profile and read-only smoke | Fresh **19/19 passed** on www after the 8 October deployment | Referenced JS/CSS/media checks reject missing-asset SPA HTML; read-only smoke is not authenticated workflow certification. |
| CloudFront deployment | Fresh **20/20 passed**; 8 October deployment/invalidation complete. Canonical HTML and all seven referenced entry/vendor/CSS/admin chunks match the reviewed build; four owner media files pass MIME and complete-file byte checks | Both hosts route to CloudFront; apex redirects to canonical HTTPS www. This is frontend/public release proof, not private workflow certification. |
| Domain TLS and HTTP redirects | Fresh **4/4 passed** after the 8 October deployment | Recheck after release. Existing mail and ACM validation records were preserved during the authorized DNS cutover; no DNS change in this UI pass. |
| Mobile availability / booking and package UI | Isolated 320/360/390/430/1440px light/dark checks pass: 44px targets, draft preservation/retry, occupied-slot protection, contained calendar and benefit controls | Browser fixtures are not device or live-save proof. Existing public-profile navigation and HTTPS smoke pass live. |
| Expert tier benefits | Quota concurrency, cancellations, cross-month rescheduling, review rewards, tier ranking/colors/banner and Spotlight request workflow pass regressions/fixtures | No persistent-account membership/booking/fulfillment states were manufactured; live paid billing and benefit fulfillment are not certified. |
| Supplied-account booking/chat/files | Live acceptance, two-way automatic chat, rescheduling, cancellation, sharing/download and revocation passed | New QA booking cancelled/unpaid; new QA files removed. Archived chat reads work; sends return 400. Issued document links expire within 15 minutes. |
| Permissions and notifications | All four supplied accounts: profile/bookings/notifications 200; non-admin sandbox access 403; anonymous sandbox access 401 | Single-notification read and unrelated-user denial passed earlier. Destructive lifecycle/admin mutations on persistent accounts are not used as tests. |
| Admin statistics | Live 200, unified panel and mobile layout checked | Cognito registrations and initialized application profiles are different, labelled populations. |
| Disposable Cognito client lifecycle | **8/8 passed live**; a separate file-bearing disposable client also passed external-delete cleanup | Old token 401, user/referral rows removed and both owned S3 prefixes empty, including registered PDF/orphan upload; no manual cleanup. Expert bookings and natural seven-day expiry remain untested live. |
| Scheduled deletion/cancellation and files | **Passed live**: explicit current agreement/bootstrap, signed PDF upload/download with matching bytes/MIME, repeated schedule/cancel idempotence and mobile UI cancellation | Recorded business fields preserved; pending public profile 404/edit 403, private profile/export 200. Actual 390/1440px light/dark panels fit. Deleted-session reload returns to sign-in with tokens absent. Expert restoration is regression-only; persistent accounts preserved. |
| Signup, social repair, export and dialog errors | Existing fixes have regressions/fixtures; genuine Google, Apple and LinkedIn sign-in pages reached | Blank provider sign-in is handoff proof only, not completed callback/login. Real inbox signup remains unverified. |
| Explicit agreement and legacy logins | Desktop/mobile fixtures pass; canonical client login/private views/logout pass live | No protected reads before first-use agreement; acceptance is unchecked by default. Legacy accounts are unchanged; logout clears tokens and protects private routes. |
| Customer payments | Public terms describe card and refund rules. Customers see an availability notice while online purchase is disabled. | Live charging is disabled. Bank sandbox testing is available through the protected admin workflow when configured. |
| DSK sandbox | Five website card cases passed: Visa/Mastercard success 2/0, challenge rejection 6/-2025, wrong CVC/expiry 6/71015; each return 200 matches independent bank status | Recovery/idempotence/tamper/390px checks pass; abandonment is not cancellation (status 3 untested). Sandbox disabled, credentials empty. Private PDF/ZIP prepared; owner submits evidence, bank approval not claimed. |
| Email readiness — 8 November | Domain/DKIM verified; SES accepted a simulator test and one test to the site's own contact address. The Lambda policy was updated for SES identity checks while retaining the configured From-address restriction. Before the 8 November approval, application attempts reached SES but were rejected for unverified sandbox recipients; those results are historical. | The corrected GrowPoint request was **GRANTED** on 8 November and production sending is enabled. Direct tests through both public contact/admin aliases are verified in the owner inbox after fixing a mistyped forwarding alias and its bounce suppression. Actual customer booking/payment notification delivery remains a separate check. Cognito default signup mail is separate. Monitored feedback handling remains unverified. |
| Operational alerts — 8 November | Admin alias subscription confirmed in the browser and AWS API; a uniquely labelled SNS test is visible in the owner inbox. Fresh full Terraform plan: zero managed changes | Endpoint-only reviewed apply; no table, identity or payment changes. The direct SNS test does not manufacture a CloudWatch failure. See [email QA](docs/qa-email-2026-11-08.md). |
| Legal and complete social callbacks | **Blocked / unverified** | Operator/controller facts, contract/refund/retention rules, consumer-withdrawal applicability and legal approval await owner/counsel; no new policy published. Existing Google administrator callback passed live on8November; Apple/LinkedIn and new-account provider returns still need authenticated evidence. |

- DSK production integration requires verified, idempotent payment reconciliation, immutable server-owned booking/package prices, approved monthly entitlement expiry/renewal behavior and refund/cancellation handling. The new billing ledger implements monthly lifecycle rules, with local transaction coverage; successful bank recurring and complete customer-flow evidence are still required before activation. Public previews and current admin-granted/comped memberships are unchanged.
- Transactional email needs a verified SES sender and, if the AWS account is still sandboxed, recipients must be verified.
- On 30 September, the domain verification TXT was repaired and SES domain/DKIM verification now succeeds. The existing advertised support address is the configured Lambda sender. The corrected request uses the canonical GrowPoint website and was **GRANTED** on 8 November; general-recipient sending is allowed and direct tests to both public aliases are confirmed in an inbox. Actual customer booking/payment notification flows still need their own proof. Feedback forwarding and bounce/complaint suppression are enabled, but automatic delivery/feedback ingestion and DMARC are absent. Cognito uses its default signup sender, independently of platform SES; neither a simulator acceptance nor suppressed creation proves a real inbox. The contact form prepares a visitor-owned email, not an automatic server submission.
- CloudFront serves arbitrary new `/consultants/:slug` and `/u/:id` paths as native HTTP 200 SPA documents. The API still determines whether a profile exists and is public. Missing routes show a noindex not-found page; this is a client-rendered soft 404, not a server 404. Known public routes also have generated metadata without embedded personal profile data.
- Apex and www DNS routing and certificate validation are complete. Recheck valid TLS and secure redirects on both hosts after deployment; require the full 4/4 domain gate. Never weaken TLS or report www-only smoke as a complete domain check.
- Paid production uses the existing usage-based S3/CloudFront stack, not a new always-on service. GitHub Pages remains a legacy fallback, not the canonical www host; its commercial-transaction restrictions still apply to any use of that fallback. See [GitHub's hosting policy](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).
- Static expert HTML now contains generic metadata only. Personal profile data is fetched from the live API. Previously committed metadata and third-party cached copies cannot be erased by Cognito cleanup; removal from those copies is a separate process.
- Legal review must establish the operator/controller identity, applicable retention/legal bases and actual cancellation/refund terms; do not invent company details or treat the current policy as legal approval.
- The large `SiteAppLegacy.tsx` and Lambda handler remain consolidation points; regression tests and lazy admin chunks are now present.
- See [`plan.txt`](plan.txt) for the maintained implementation queue and [`docs/social-login-setup.md`](docs/social-login-setup.md) for social-login configuration.

## Contributing

The shared interface uses a native system-font stack, sage-accent primary actions, consistent rounded controls, segmented tabs, restrained surface shadows and a translucent header. Styling lives in the final interaction-polish section of `src/styles/global.css`. Preserve light/dark token pairs, visible keyboard focus, destructive-action colour, disabled states and reduced-motion support. No additional UI library or hosted service is required.

Preserve existing uncommitted work, keep generated deployment output intentional, and do not commit secrets. For backend work, change the Lambda handler and matching Terraform route together. For visible UI work, verify both light and dark themes and test the route at desktop and mobile widths.

## Deployment acceptance checks

Apply reviewed backend infrastructure before publishing the rebuilt frontend. Local tests and read-only smoke checks do not replace deployed, authenticated end-to-end checks:

- Verify SES production access, sender verification, sending status, and delivery to an unverified recipient. Sandbox acceptance does not prove general email readiness.
- Run `npm run check:launch-domains`; require valid certificates and secure HTTP redirects on both apex and www. Verify SPA-aware, permitted production hosting before paid launch.
- Verify dashboard counts as an admin and confirm a non-admin cannot access its API.
- The 3 October disposable clients passed disable/enable/deletion, scheduled-deletion cancellation, registered/orphan S3 cleanup, DynamoDB/referral cleanup and old-session rejection. Still verify natural seven-day purge, expert-booking cleanup and the daily fallback/alert path separately. Suppressed creation is not real signup-email proof.
- Exercise bookings, chat, uploads, invitations, cancellation, and points after deployment.
- Keep DSK charging disabled until the bank and end-to-end subscription checks are complete.

Do not label the release fully production-verified until these checks pass. Never commit Terraform plans, state, credentials, or personal data. The pre-existing tracked Lambda ZIP is versioned with an authorized backend deployment; do not add other generated archives.
