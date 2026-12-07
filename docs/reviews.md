# Independent review register

[Documentation index](README.md) | [Architecture proposal](architecture.md) | [Visual design](design/README.md)

## Scope and status

The first review round assessed the design before implementation:

- **Principal engineer:** technical efficiency, ownership, TypeScript/Next.js boundaries, standards, reliability, accessibility architecture, privacy, and maintainability.
- **Business/product/marketing reviewer:** customer fit, conversion, personas, operational viability, usability, visual hierarchy, typography, color, and imagery.

**Both design reviews are complete.** Each reviewer assessed the architecture first, then independently inspected the same frozen concept. Their findings were applied to the proposal and [preserved sample concept](design/concept-baseline.html).

The tables below preserve that design review's evidence and decisions. The owner later approved implementation, and the app now runs locally. A new [customer review record](customer-reviews.md) contains two independent first-time/returning customer assessments, current fixes and remaining business inputs. The [current design view](design/index.html) uses the real local app.

Reviewed baseline SHA256: `51AA8DF2DB086A62C4AE7D80333B81CEE6CDA9D4B56EAE2DAEC2DF5D14FB1C3D`.

Revised concept SHA256: `B684937067CBBB5A281DEC96D65EF374B65576B767B5AFA4DFBBC4595448CAE8`.

After the review corrections, the owner requested a seamless logo/navbar background. The preserved concept uses the displayed logo's sampled opaque white (`#F9FBFC`), checked at desktop and mobile widths. The current app later changed its navigation and page background to white (`#fff`) at the owner's request.

## Principal-engineer findings

| ID | Priority | Finding | Design correction and disposition |
| --- | --- | --- | --- |
| ENG-01 | P2 | Draft schema version does not establish that an open tab has the current menu. | **Documented:** separate catalog revision and validity; refresh and reconcile before handoff, preserve unaffected lines, flag changed offers, and retain drafts on failed handoff. |
| ENG-02 | P2 | Preview/live behavior needs an enforceable shared rule, not just disabled button copy. | **Documented:** one fail-closed handoff policy, with independently approved contact, live publication, fresh valid offers, and separate general-inquiry behavior. |
| ENG-03 | P2 | Static export and a Next.js runtime are not interchangeable deployment switches. | **Documented:** static-first baseline without unnecessary API endpoints; generated meal paths, static 404s, image variants, and a public catalog snapshot. Runtime V2 requires revisiting those assumptions. |
| ENG-04 | P2 | Browser request logic could import the full server catalog/validation dependency graph. | **Documented:** build/server-only loading and validation, public DTOs, type-only imports, and pure parameterized browser helpers. |
| ENG-05 | P2 | Code-edited content lacks a publishing/urgent-correction/rollback contract. | **Documented:** business approver, release and backup owners, pre-release gates, atomic publication, smoke checks, and availability-aware rollback. |
| ENG-06 | P2 | Opening a WhatsApp link discloses its draft URL before the customer presses Send. | **Documented:** explicit disclosure, no prefetch or full-URL/body logging, and always-available selectable/copyable text. |
| ENG-07 | P2 | Accessibility and performance aspirations need measurable acceptance criteria. | **Documented:** WCAG 2.2 AA target, contrast/focus/reflow/zoom checks, proposed performance budgets, Core Web Vitals targets, and failure-state coverage. |
| ENG-08 | P3 | Original README still prescribed a CMS/host and said no scaffold existed. | **Corrected:** the product brief and documentation index reflect approved editable files, deferred hosting, and the unfinished scaffold. |

Evidence was the architecture proposal, browser-rendered architecture presentation, and relevant preliminary modules. The reviewer found no evidenced P1 defect in the paused, non-live design; this is not production approval.

Retain the positive decisions: one application, no obligatory HTTP API, build-validated content, stable identifiers, limited drafts, no sensitive fulfillment fields, an explicit request-versus-order distinction, and deferred commerce complexity.

## Business/product findings

| ID | Priority | Finding | Design correction and disposition |
| --- | --- | --- | --- |
| PROD-01 | P2 | Delivery coverage and ordering context are not specified early enough in the journey. | **Applied to proposal and concept:** early Home/Menu service-area/order-window copy explicitly says facts are pending. |
| PROD-02 | P2 | Unclear price and portion comparison weakens the affordable everyday-meal proposition. | **Applied to proposal and concept:** cards show price and portion status; request review separates subtotal from unknown fees. Real prices remain a launch input. |
| PROD-03 | P2 | Plan count/duration alone does not explain fulfillment. | **Applied to proposal and concept:** each plan displays pending delivery cadence, choice/substitution rules, and fee treatment. |
| PROD-04 | P3 | Manual repeat ordering should not wait for V3 accounts. | **Applied to proposal and concept:** repeat-request copy points to the current menu or existing chat, with availability reconfirmed. No CRM or new persistence added. |

These are expert judgments and product hypotheses, not findings from actual customer interviews or conversion data.

## Persona coverage

| Persona | Design intent | Remaining concern |
| --- | --- | --- |
| Busy professionals | Quick discovery and an uncomplicated request. | Coverage, meal timing, predictable response, and fulfillment must be easy to understand. |
| Fitness-conscious customers | Clear ingredients, portion, and verified nutrition where available. | Do not turn fitness intent into unsupported clinical claims or made-up macros. |
| Athletes, yoga/mindfulness, convenience seekers | Shared dietary and routine-based decision aids. | Separate persona funnels are not justified without evidence. |
| Corporate buyers | Separate inquiry without requiring a meal selection. | The concept inquiry was exercised; actual service details and event handling still need business confirmation. |

## Final visual and interaction findings

The reviewers worked from the unchanged baseline above without reading each other's findings. Shared findings are listed once here.

| ID | Priority | Reviewer(s) and observed problem | Correction in the revised concept |
| --- | --- | --- | --- |
| VIS-01 | P2 | Both: long meal-option text overflowed mobile dialogs. | Shrinkable grid tracks/children, full-width selects, and shorter display labels. Checked at 320px, 390px, and the constrained mobile artboard. |
| VIS-02 | P2 | Both: per-meal preferences could conflict with a global taste selector. | Removed the global control; supported options are editable per meal and the message includes only resolved per-line instructions. |
| VIS-03 | P2 | Engineering: expanded mobile navigation obscured focus after Tab left the disclosure. | Close on focus leaving or outside-pointer interaction; retain Escape and ordinary non-modal navigation. |
| VIS-04 | P2 | Engineering: Undo could restore an obsolete whole draft over later edits. | Invalidate old undo after another draft mutation. Immediate reset/removal undo remains available without deleting newer work. |
| VIS-05 | P2 | Engineering: essential input borders had approximately 1.8:1 contrast. | Added a stronger control-boundary color, retaining visible focus; measured the revised boundary against its background at >= 3:1. |
| VIS-06 | P3 | Engineering: the skip link erased active filter/search route state. | Move focus/scroll without replacing the current hash parameters. |
| VIS-07 | P2 | Product: important prices, options, summaries, and inclusions were 10-11px. | Increased decision text toward 14px and explanatory body text toward 16px while preserving the editorial heading treatment. |
| VIS-08 | P2 | Product: an automatically seeded chicken meal appeared in vegetarian and plan-only requests. | Start empty. An explicit **Load example request** control outside the storefront is the only way to load the demonstration meal. |
| VIS-09 | P2 | Product: opening a dish discarded search/filter context. | Preserve query/category parameters and browsing position through meal-detail open/close. |
| VIS-10 | P2 | Product: plans inherited ambiguous meal quantities, preferences, and dates. | Keep meal/plan drafts separate; one plan inquiry has no stepper, uses **Plan description**, and has its own **Requested start date**. |
| VIS-11 | P2 | Product: the mobile menu introduction hid the first identifiable dish below the initial viewport. | Shortened the Menu introduction, reduced duplicate navigation, and used compact mobile meal cards. The first meal heading is fully visible at 390x844. |
| VIS-12 | P3 | Product: hero positioning was generic and two inquiry labels implied the wrong action. | Explicit individual-meal/team-managed-plan positioning, aspirational affordability, and clear team-message/inquiry copy. |

### Original deferral, now superseded

The original review deferred selection without leaving Menu. The owner later authorized customer-flow improvements. The app now has quick selection on menu cards and **Add & keep browsing** on dish details, while retaining **Add to request & review**.

### Positive visual decisions retained

- Original logo, deep green, warm white, restrained sage/peach, and an editorial serif heading style.
- Clearly labeled original food illustrations instead of invented actual food photography.
- A small, understandable set of sample meals and plans.
- No fabricated reviews, nutrition numbers, auto-renewal promises, paid-order states, or live sends.
- Native dialogs, keyboard-accessible controls, visible focus, and separate general/catering inquiries.

## Verification and limitations

The reproducible [prototype regression script](design/verify.cjs) passes against the revised concept. It covers empty start, vegetarian-only selection, per-meal preferences, search/filter/scroll preservation, safe undo, independent meal/plan dates, plan wording, invalid dates, mobile navigation, dialog reflow, input contrast, and decision-text sizes.

Desktop, 390px, and 320px layouts were exercised, along with the Desktop/Mobile artboard controls. Observed flows produced no JavaScript exceptions or external requests. Opening WhatsApp remains simulated; no message was sent.

The product reviewer inspected a desktop Home screenshot, but further image-view limits restricted screenshot inspection. Both reviewers used rendered browser interactions and DOM measurements for other findings. Native zoom behavior and screen-reader compatibility were not certified. These checks are not a complete accessibility audit, real-customer usability study, production performance result, or approval to launch.

## Launch gates, not bugs in a truthful concept

- Approved recipes, ingredients, portions, allergens, availability, actual prices, and appropriate review of nutrition/condition-specific claims.
- Verified business contact, delivery area, cutoff windows, fees, response expectations, and staffed ownership.
- Meal-plan cadence, choice, skip/cancellation/refund terms, and allergy-handling policies.
- Actual food photography before claiming that concept illustrations show the meals being sold.
- Confirmation of price/value fit and contribution margin after ingredients, labor, packaging, delivery, waste, and manual inquiry handling.

## Current decisions

The owner approved V1 implementation and the later customer-flow changes. Food details, exact photo matches, service rules and plan terms remain [founder questions](founder-questions.md). The planned primary domain is `healthynation.co.in`; hosting, DNS and commerce have not been set up. Keep historical design evidence, current implementation and business readiness distinct.

## Website polish review, 2026-12-06

The owner requested two independent reviewers: Claude Opus 5.5 as principal engineer and Gemini Neon as senior application engineer. Scope: About copy, customer friction and the existing V1 architecture. The source baseline was `9c29493bda6953e8a9c76b8308474d94a3dc4a28`, with the in-progress About draft also available. The reviewers did not read each other's findings, edit files, run the full suite or contact customers.

The owner rejected the first copy draft during review. It used generic question-led marketing text and values cards. The revised direction is a short founder story based on supplied facts. No founder portrait is wanted. Final copy approval remains with the owner, not the models.

### Principal engineer findings

Claude Opus 5.5 found the static V1 architecture appropriate. The build-time catalog checks, one shared handoff rule, fresh catalog check and sample-offer blocking should stay. A server, database, CMS or payment service is not justified by this request.

| ID | Priority | Finding | Decision |
| --- | --- | --- | --- |
| POL-01 | High | A new voice-call link assumed the WhatsApp number was approved for calls. | Removed the link and its test expectation. |
| POL-02 | High | Home claimed protein/fibre balance without supplied food data. | Replaced it with actual menu categories. |
| POL-03 | Medium | Search suggested a word absent from the current menu. | Updated the hint to useful real-menu terms. |
| POL-04 | Medium | Single-choice selectors and repeated Standard message lines added work without a choice. | Hide a lone Standard control and message line. Keep meaningful options and stale-option correction. |
| POL-05 | Medium | Numeric catering input could expose a parser error for scientific notation. | Use text with a numeric keyboard hint and explicit customer-facing validation. Retain the entered text on error. |
| POL-06 | Medium | Card accessible labels hid useful price/diet text. | Use the visible card contents as the link name. |
| POL-07 | Low | Home and request copy contained stock filler and em dashes. | Simplified the touched copy. |
| POL-08 | Low | Restored quantities may exceed the UI's 99-step limit. | Not changed: domain tests deliberately accept any positive safe integer. This is not a confirmed business quantity cap. A future limit needs a clear rule and draft recovery behavior. |
| POL-09 | Low | Every route receives the small public catalog. | Retain for V1. Review only if catalog size becomes a measured problem. Do not add a fetch layer now. |
| POL-10 | Medium | Founder/photo documentation was stale. | Updated supplied facts, removed portrait requests and recorded the chosen domain. |

### Senior application engineer findings

Gemini Neon independently found the static approach suitable for V1. It also rejected stock About wording. Both copy reviews support plain facts rather than invented stories or slogans. The final draft uses that direction; it is not founder-approved copy.

| ID | Priority | Finding | Decision |
| --- | --- | --- | --- |
| POL-11 | High | A menu-change review action was behind the open message dialog. Acknowledged warnings stayed visible. | Put the changes and review action inside the dialog. Clear acknowledged warnings while preserving inactive plan review. Explain when a fresh check is needed. |
| POL-12 | High | Blocked real requests were labelled local previews, and the WhatsApp privacy description was outside the active dialog. | Distinguish sample previews, menu changes and other blocks. Keep the link description inside the dialog. |
| POL-13 | Medium | Request-page catering could turn `1e3` into `13` or show a parser error. | Reject invalid input without removing characters. Explain that the change was not saved and keep the last valid value. The separate catering form retains invalid text for correction. |
| POL-14 | Medium | The menu started with four sides. Quick additions could not be reduced on Menu. | Move sides after the other categories without changing source prices or within-category order. Add one-step removal for single-option dishes, with focus recovery after the last removal. |
| POL-15 | Medium | Request rows lacked line subtotals and used position-based keys. | Show a subtotal for quantities above one. Identify rows by dish and option. |
| POL-16 | Medium | Gallery image sizes described a full-width image, not the actual grid. | Supply grid-specific image sizes for Kitchen and Home. Use full-width sizes for featured cards, while keeping compact menu sizing. |
| POL-17 | Medium | Mobile navigation omitted Kitchen, FAQ and Catering. | Add these links and mark the active page, including Home and Request. |
| POL-18 | Medium | The Home photo repeated one of the featured dish examples. | Use a supplied bowl photo not shown in the featured cards. |
| POL-19 | Low | Category controls repeat, portion notices repeat and query updates occur on each keystroke. | Retain in this pass. The compact category strip and labelled select both work. Avoid a larger search-state change without evidence of a current failure. Portion facts must not be hidden or invented. |
| POL-20 | Low | Catalog data is repeated on some routes; unused styles and illustrations remain. | Do not add a fetch layer, remove the styling framework or change the shared catering design in this pass. These need a separate measured change, not a launch claim. |
| POL-21 | Low | The review's earlier Home copy had low-contrast text inside the peach illustration. | That text had already been removed in the first review fixes. The current illustration contains no text. Keep this stale finding distinct from an outstanding defect. |

### Verification and limits

Application checks are recorded after the final fixes, not inferred from reviewer approval. Local lint, type checks, 303 unit cases, the static build and all 40 desktop/mobile browser cases passed again after the dependency fixes below. These cover the founder story, single-option controls, customer-facing catering errors, quick removal, line subtotals, in-dialog review, inactive review flags and mobile navigation. No WhatsApp message was sent.

The local dependency scan could not complete: the configured npm proxy returned HTTP 400, and the public npm endpoint failed its TLS connection. The owner later confirmed an IT restriction on direct npm access. No local registry, proxy or certificate settings were changed. Keep those controls in place.

The first lockfile change moved 496 public package locations to the public npm registry without changing versions or integrity hashes. This lets personal GitHub checks run without the company mirror. The [first remote run](https://github.com/RhythmGirdhar/healthy-nation/actions/runs/47764308021) then completed a fresh install but correctly stopped on four dependency findings: Next.js, sharp, source-map-js and Zod. One was critical and three were high severity. This scan does not prove that the static website exposes each affected server feature.

The follow-up changes update Next.js and its ESLint settings to 16.4.5, Zod to 4.6.7, sharp to 0.35.6 and source-map-js to 1.3.0. Installation used the existing configured package feed. The audit gate remains enabled. Local checks do not replace the required GitHub result.

The [customer improvement list](customer-reviews.md#website-polish-2026-12-06) separates code changes from the food, delivery and operating facts still needed for a business launch. Azure resources, DNS and public launch remain unperformed.
