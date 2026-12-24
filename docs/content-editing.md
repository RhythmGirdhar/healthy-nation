# Editing business and menu content

[Documentation index](README.md) | [Product brief](product-brief.md) | [Development](development.md)

## Confirmed business information

The owner supplied the following facts:

- Brand: **Healthy Nation**, with the supplied green-and-white logo.
- Address: **Shop No. 33, Healthy Nation, Vijay Orovia, Hiranandani Estate, Thane West, Thane**, with a Google Maps directions link (`mapsUrl`).
- Public WhatsApp contact: **+91 91364 80813**.
- Instagram: **@healthy.nation.in**. Use the supplied Google listing for customer reviews.

These live in [`web/content/business.json`](../web/content/business.json). Edit `contact.phoneNumber` to change the WhatsApp number; use international digits only (`919136480813`). The display number and WhatsApp links use that same value.

Keep the About page about the café and its love of cooking. Do not name the founder, restaurants or hotels, or add a founder portrait.

## Google reviews

Edit [reviews.json](../web/content/reviews.json) only with quotes copied from the Google listing. Keep the author name, star rating, and the date wording Google showed in the file. The public carousel does not show customer names. Do not add a review, a rating, or a review count that you did not read on Google. If Google hides some reviews, quote only the complete ones and keep the link to the full list. Do not copy reviewer photos. A customer quote may name a person. That does not add a founder profile.

Keep the original supplied logo under `assets/brand`. Web derivatives are separate assets.

## Meals and subscriptions

Edit [meals.json](../web/content/meals.json) for dishes, [plans.json](../web/content/plans.json) for meal plans, and [catalog.json](../web/content/catalog.json) for the weekly menu, FAQs, preview status, and publication metadata. The TypeScript catalog module loads and validates these files.

The current menu contains **55 dishes imported from Healthy Nation Online Menu.pdf**, with listed INR prices. The [import record](../web/content/menu-source.json) records the source hash, source pages, and name/price pairs. It is an audit of the import, not a second live configuration to edit.

The PDF did not provide full recipes, allergens, portions, a weekly schedule, or meal plans. Those facts have not been invented. Empty ingredient/allergen lists mean **unknown**, never allergen-free; `image: null` shows a photo placeholder instead of an unrelated demonstration image. Categories are editable text. Diet labels follow the PDF's Veg/Non Veg headings; unlabeled sides and smoothies use `Not specified`.

The café supplied six weekly meals at ₹250 each (₹1,500). The monthly prices for one, two or three meals a day over 26 days are ₹5,500, ₹11,000 and ₹16,500. Each subscription includes delivery and a choice from the full menu. Individual orders have area-based delivery charges. Do not use the weekly per-meal rate to change individual dish prices.

The `portion-packages` FAQ gives the supplied 150 g and 200 g package prices. Do not say what the weight refers to or how many days these prices cover until the café confirms those details. These packages have a general inquiry link, not a selectable plan.

Domain names reported by the owner are recorded in `business.json`: **thehealthynation.in** and **healthynation.co.in**. The requested primary domain is **healthynation.co.in**. DNS has not been connected by this work.

## Supplied kitchen photos

Of 76 supplied files, one is a duplicate. The café withdrew the isotonic drink (`kitchen-041`), leaving 74 public photos. Keep both sizes of a withdrawn photo out of `web/public/images/kitchen`. Do not change the originals.

- [`kitchen-photos.json`](../web/content/kitchen-photos.json) controls the gallery, category and alternative text.
- [`photo-source.json`](../web/content/photo-source.json) records source filenames, hashes, the duplicate and current dish examples. It is an audit, not a second menu.
- `image.kind` accepts `illustration`, `example-photo` or `photo`. Public dish photos do not display an "Example photo" overlay; `illustration` keeps its visible label, and `image: null` remains valid.
- Kitchen images record their actual pixel width as `image.width`. The smaller variant has half that width. Portrait photos are 640px/320px wide, not 960px/480px. Keep this value accurate so the browser selects the right file.

Fifty-two dishes use category-matched examples. French Fries, Peri Peri French Fries and Strawberry Smoothie have no suitable confirmed photo. Pasta and other gallery photos do not add dishes to the menu.

To confirm or replace an example:

1. Use the internal filename to match a photo to a real dish with the café. Do not show file numbers in gallery captions. Confirm the ingredients and portion separately.
2. Set that dish's `image.src` and accurate `image.alt` in `meals.json`. Use `kind: "photo"` only for a confirmed exact match. Keep uncertain matches as `example-photo` or `null`.
3. If adding a new image, prepare both optimized sizes and strip private metadata. Keep filenames, gallery entries and the source register consistent.
4. Run checks and inspect the card/detail crop at desktop and phone widths before publishing.

## Publishing real offers

Before enabling meal or plan handoff:

1. Use owner-approved dish names and prices. Leave missing descriptions blank, unknown ingredient/allergen lists empty, and unmapped photos `null` rather than inventing information. The team must clarify food suitability and fulfillment details before accepting an order.
2. Replace sample descriptions with accurate content. Do not label an example image as a confirmed dish photo without an approved exact match.
3. Confirm plan duration/count, delivery cadence, choice/substitution rules, delivery-fee treatment, and cancellation/refund terms.
4. Set publication validity deliberately. `publishedAt` and `validFrom` are required for a published catalog. `validUntil: null` means no fixed expiry is configured; the PDF supplied no expiry, so none was invented. A configured expiry is still enforced. These fields do not promise stock or delivery.
5. Set actual dishes to `isSample: false` only when their names/prices are approved. Unpriced or sample selections remain blocked. A published catalog can include explicitly marked sample plans, but those plans must retain `isSample: true` and `price: null`.
6. Enable `business.contact.offerRequestsEnabled` only after the live catalog and business operation are ready. General-inquiry permission is separate.
7. Validate the content and application, inspect the preview, and publish pages, catalog snapshot, assets, and configuration together.

Do not flip sample flags merely to make a button clickable. Customers can request published dishes or priced subscriptions. Every request still needs team confirmation.

## Menu changes and existing drafts

The public catalog has a deterministic revision. The browser must check a current snapshot before a live offer handoff, preserve unaffected selections, and require review of changed prices, options, plans, or availability.

Meal and plan review flags are saved separately. A changed inactive plan does not block unchanged meals, but still needs review when the customer returns to it. Acknowledging one inquiry does not clear the other. Meal, plan-start and catering dates are also separate. Older version-2 drafts are migrated without copying a meal date into a new catering inquiry.

Correct urgent unavailability through the same validated publishing process. A rollback must not silently reactivate withdrawn meals. See the [architecture](architecture.md) for ownership and recovery rules.

## Domain and social profiles

Service coverage, operating hours and Facebook remain unconfirmed. The footer links to Instagram and the café's Google listing. The Azure learning site and `healthynation.co.in` are separate; see the [domain plan](deployment-plan.md).

The owner maintains the repository. Passing checks on the release branch publish the checked files to the learning site. They do not change DNS.
