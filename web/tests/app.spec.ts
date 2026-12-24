import { test as base, expect } from "@playwright/test";
import businessContent from "../content/business.json";
import kitchenPhotos from "../content/kitchen-photos.json";
import { parsePublicCatalog } from "../src/lib/catalog-client";
import { formatPrice } from "../src/lib/format";
import { EMPTY_DRAFT } from "../src/lib/inquiry";

const test = base.extend<{ observePage: void }>({
  observePage: [async ({ page, baseURL }, use) => {
    const errors: string[] = [];
    const externalOrigins: string[] = [];
    const origin = new URL(baseURL!).origin;
    page.on("pageerror", error => errors.push(error.message));
    await page.route("**/*", route => {
      const url = new URL(route.request().url());
      if (url.origin === origin) return route.continue();
      externalOrigins.push(url.origin);
      return route.abort();
    });
    await use();
    expect(errors, "The app should not throw browser exceptions").toEqual([]);
    expect(externalOrigins, "Browsing must not automatically contact WhatsApp or other services").toEqual([]);
  }, { auto: true }],
});

test("the café has a public address, contact and review links without a founder profile", async ({ page }) => {
  await page.goto("/about/");
  const main = page.getByRole("main");
  await expect(main.getByRole("img")).toHaveCount(0);
  await expect(main).toContainText("love of cooking");
  await expect(main).not.toContainText(/Shivansh|Marriott|the cook behind/i);
  await expect(main.locator("address")).toHaveText(businessContent.address);
  await expect(main.locator("address a")).toHaveAttribute("href", businessContent.mapsUrl);
  await expect(main.getByRole("link", { name: /Google Maps/ })).toHaveAttribute("href", businessContent.mapsUrl);
  const footer = page.getByRole("contentinfo");
  await expect(footer.locator("address")).toContainText(businessContent.address);
  await expect(footer.locator("address a")).toHaveAttribute("href", businessContent.mapsUrl);
  await expect(footer.getByRole("link", { name: /Google Maps/ })).toHaveAttribute("href", businessContent.mapsUrl);
  await expect(footer.getByRole("link", { name: /Instagram/ })).toHaveAttribute("href", businessContent.social.instagram);
  await expect(footer.getByRole("link", { name: /Google review/ })).toHaveAttribute("href", businessContent.social.google);
  await expect(main.locator('a[href^="tel:"]')).toHaveCount(0);
  const contactLink = main.getByRole("link", { name: "Chat with the team", exact: true });
  const url = new URL((await contactLink.getAttribute("href"))!);
  expect(url.origin).toBe("https://wa.me");
  expect(url.pathname).toBe(`/${businessContent.contact.phoneNumber}`);
  expect(url.searchParams.get("text")).toContain("Healthy Nation");
  await expect(contactLink).toHaveAttribute("target", "_blank");
  await expect(contactLink).toHaveAttribute("rel", /noopener/);
});

test("the home page quotes Google reviews without customer names", async ({ page }) => {
  await page.goto("/");
  const reviews = page.getByRole("region", { name: "Trusted by customers" });
  await expect(reviews).toBeVisible();
  await expect(reviews).toContainText("5.0 from 51 Google reviews");
  await expect(reviews).not.toContainText("These 3 quotes are complete");
  await expect(reviews).not.toContainText("Pranav Dabir");
  await expect(reviews).not.toContainText("Raj T Hanchanale");
  await expect(reviews).not.toContainText("Rishi Rajasekaran");
  await expect(reviews.locator(".review-mark-start")).toHaveText("“");
  await expect(reviews.locator(".review-mark-end")).toHaveText("”");
  await expect(reviews.getByRole("link", { name: "Read on Google" })).toHaveAttribute("href", /^https:\/\/www\.google\.com\/maps\/place\/Healthy\+Nation\//);
  await expect(reviews.getByText(/Rogan Josh/)).toBeVisible();
  await reviews.getByRole("button", { name: "Next review" }).click();
  await expect(reviews.getByText(/Keep up the great work/)).toBeVisible();
  await expect(reviews.getByText(/Rogan Josh/)).toHaveCount(0);
  await reviews.getByRole("button", { name: "Next review" }).click();
  await expect(reviews.getByText(/Shivansh the owner/)).toBeVisible();
  await reviews.getByRole("button", { name: "Next review" }).click();
  await expect(reviews.getByText(/Butter Chicken Rice Bowl/)).toBeVisible();
  await reviews.getByRole("button", { name: "Previous review" }).click();
  await expect(reviews.getByText(/Shivansh the owner/)).toBeVisible();
  await reviews.getByRole("button", { name: "Show review 1" }).click();
  await expect(reviews.getByText(/Rogan Josh/)).toBeVisible();
});

test("public contact links use the supplied number without turning samples into orders", async ({ page }) => {
  await page.goto("/");
  const contacts = page.locator('a[href^="https://wa.me/"]');
  expect(await contacts.count()).toBeGreaterThan(0);
  for (const link of await contacts.all()) {
    const url = new URL((await link.getAttribute("href"))!);
    expect(url.pathname).toBe(`/${businessContent.contact.phoneNumber}`);
    expect(url.searchParams.get("text")).not.toMatch(/Meal \d|Selected plan|Harissa chicken|Paneer garden/);
    await expect(link).toHaveAttribute("referrerpolicy", "no-referrer");
  }
  await expect(page.locator("#whatsapp-privacy")).toContainText("Opening a link shares");
});

test("catering prepares a reviewed message and invalidates it when the inputs change", async ({ page }) => {
  await page.goto("/catering/");
  await page.getByLabel("Approximate number of people (optional)").fill("12");
  const year = new Date().getFullYear() + 1;
  await page.getByLabel("Requested event date (optional)").fill(`${year}-06-12`);
  await page.getByRole("button", { name: "Prepare a catering inquiry", exact: true }).click();
  const message = page.getByRole("region", { name: "Your catering message" });
  await expect(message).toBeVisible();
  const text = await message.locator("pre").textContent();
  expect(text).toMatch(/headcount.*12|people.*12/i);
  expect(text).toContain(`${year}-06-12`);
  const url = new URL((await message.getByRole("link", { name: /Open WhatsApp to send/ }).getAttribute("href"))!);
  expect(url.pathname).toBe(`/${businessContent.contact.phoneNumber}`);
  expect(url.searchParams.get("text")).toBe(text);
  expect(text).not.toMatch(/Harissa|Paneer|Sample \/ preview catalog request/);
  await page.getByLabel("Approximate number of people (optional)").fill("15");
  await expect(message).toHaveCount(0);
});

test("a past catering date is rejected without producing a send link", async ({ page }) => {
  await page.goto("/catering/");
  await page.getByLabel("Requested event date (optional)").fill("2000-01-01");
  await page.getByRole("button", { name: "Prepare a catering inquiry", exact: true }).click();
  await expect(page.getByRole("form", { name: "Prepare a catering inquiry" }).getByRole("alert")).toContainText(/past|future|today/i);
  await expect(page.getByRole("link", { name: /Open WhatsApp to send/ })).toHaveCount(0);
});

test("catering explains an invalid headcount without changing it into a different number", async ({ page }) => {
  await page.goto("/catering/");
  const headcount = page.getByLabel("Approximate number of people (optional)");
  await headcount.fill("1e3");
  await page.getByRole("button", { name: "Prepare a catering inquiry", exact: true }).click();
  await expect(page.getByRole("form", { name: "Prepare a catering inquiry" }).getByRole("alert")).toContainText("Enter a whole number");
  await expect(headcount).toHaveValue("1e3");
  await expect(page.getByRole("region", { name: "Your catering message" })).toHaveCount(0);
  await headcount.fill("13");
  await page.getByRole("button", { name: "Prepare a catering inquiry", exact: true }).click();
  await expect(page.getByRole("region", { name: "Your catering message" })).toContainText("Requested headcount: 13");
});

test("the exported catalog is public, versioned, and read-only", async ({ request }) => {
  const response = await request.get("/catalog.json");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("application/json");
  expect(response.headers()["cache-control"]).toContain("no-store");
  const catalog = parsePublicCatalog(await response.json());
  expect(catalog.schemaVersion).toBe(1);
  expect(catalog.isPreview).toBe(false);
  expect(catalog.publication.revision).toMatch(/^[a-f0-9]{64}$/);
  expect(catalog.meals.length).toBeGreaterThan(0);
  expect(catalog.meals.every((meal) => !meal.isSample && meal.price !== null)).toBe(true);
  expect((await request.post("/catalog.json", { data: {} })).status()).toBe(405);
  expect((await request.get("/api/catalog/")).status()).toBe(404);
  expect((await request.get("/menu/not-a-real-meal/")).status()).toBe(404);
});

test("a real meal request opens a correctly addressed WhatsApp draft with quantity and listed price", async ({ page, request }) => {
  const response = await request.get("/catalog.json");
  const catalog = parsePublicCatalog(await response.json());
  const meal = catalog.meals.find((entry) => !entry.isSample && entry.available && entry.price !== null);
  if (!meal) throw new Error("The published menu has no requestable real dish.");
  await page.goto(`/menu/${meal.slug}/`);
  await expect(page.getByRole("heading", { level: 1, name: meal.name })).toBeVisible();
  await page.getByRole("button", { name: /Add to request/ }).click();
  await expect(page).toHaveURL(/\/request\/$/);
  await page.getByRole("button", { name: `Increase quantity of ${meal.name}`, exact: true }).click();
  await expect(page.getByText(`Line subtotal: ${formatPrice(meal.price! * 2)}`, { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Preview message" }).click();
  const dialog = page.getByRole("dialog", { name: "Review your message" });
  const handoff = dialog.getByRole("link", { name: "Open WhatsApp" });
  await expect(handoff).toBeVisible();
  await expect(handoff).toHaveAttribute("aria-describedby", "message-preview-privacy");
  await expect(dialog.locator("#message-preview-privacy")).toContainText("before you press Send");
  const url = new URL((await handoff.getAttribute("href"))!);
  const message = url.searchParams.get("text");
  expect(url.origin).toBe("https://wa.me");
  expect(url.pathname).toBe(`/${businessContent.contact.phoneNumber}`);
  expect(message).toBe(await dialog.getByLabel("Your message draft").textContent());
  expect(message).toContain(`2 x ${meal.name}`);
  expect(message).not.toMatch(/ID:|\(Standard\)/);
  expect(message).toContain(`${formatPrice(meal.price)} each`);
  expect(message).not.toContain("Sample / preview");
  await page.getByRole("button", { name: "Close message preview", exact: true }).click();
  await page.reload();
  await expect(page.getByRole("main")).toContainText(meal.name);
  await expect(page.getByLabel("Quantity: 2", { exact: true })).toBeVisible();
});

test("menu categories come from JSON and unprovided food facts are explicit", async ({ page, request }) => {
  const catalog = parsePublicCatalog(await (await request.get("/catalog.json")).json());
  await page.goto("/menu/");
  const category = page.locator("#menu-category");
  await expect(category).toBeVisible();
  for (const name of new Set(catalog.meals.map((meal) => meal.category))) {
    await expect(category.getByRole("option", { name, exact: true })).toHaveCount(1);
  }
  const meal = catalog.meals.find((entry) => !entry.ingredients.length && !entry.allergens.length);
  if (!meal) throw new Error("Expected an imported dish with unprovided ingredients and allergens.");
  await page.goto(`/menu/${meal.slug}/`);
  await expect(page.getByRole("combobox", { name: /meal option/i })).toHaveCount(0);
  const image = page.locator(".detail-figure img");
  await expect(image).toBeVisible();
  expect(await image.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0)).toBe(true);
  await expect(page.getByRole("main")).toContainText("The supplied menu does not list ingredients");
  await expect(page.getByRole("main")).toContainText("does not mean the dish is allergen-free");
});

test("a customer can discuss a priced subscription with delivery included", async ({ page }) => {
  await page.goto("/plans/");
  const card = page.getByRole("article").filter({ has: page.getByRole("heading", { name: "Monthly plan: two meals a day" }) });
  await expect(card).toContainText(formatPrice(11000));
  await card.getByRole("button", { name: "Discuss this plan" }).click();
  await expect(page).toHaveURL(/\/request\/$/);
  await page.getByRole("button", { name: "Preview message" }).click();
  const dialog = page.getByRole("dialog", { name: "Review your message" });
  const url = new URL((await dialog.getByRole("link", { name: "Open WhatsApp" }).getAttribute("href"))!);
  expect(url.pathname).toBe(`/${businessContent.contact.phoneNumber}`);
  const message = url.searchParams.get("text");
  expect(message).toContain("52 meals over 26 days");
  expect(message).toContain(formatPrice(11000));
  expect(message).toMatch(/delivery: included/i);
  expect(message).not.toMatch(/ID:|monthly-two-a-day|Sample/);
});

test("the main pages, logo and supporting content do not overflow", async ({ page }) => {
  for (const route of ["/", "/menu/", "/plans/", "/request/", "/about/", "/faq/", "/catering/", "/kitchen/"]) {
    await page.goto(route);
    await expect(page.getByRole("main")).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    const dimensions = await page.evaluate(() => ({
      viewport: innerWidth,
      content: document.documentElement.scrollWidth,
    }));
    expect(dimensions.content, `Horizontal overflow on ${route}`).toBeLessThanOrEqual(dimensions.viewport + 1);
  }
});

test("multiple quick selections retain the menu filters and selected quantities", async ({ page, request }) => {
  const catalog = parsePublicCatalog(await (await request.get("/catalog.json")).json());
  const category = catalog.meals.find((meal) => meal.available && meal.options.length === 1)!.category;
  const meals = catalog.meals.filter((meal) => meal.category === category && meal.available && meal.options.length === 1).slice(0, 2);
  expect(meals).toHaveLength(2);
  await page.goto(`/menu/?category=${encodeURIComponent(category)}`);
  for (const meal of meals) {
    await page.getByRole("button", { name: `Add ${meal.name} to request`, exact: true }).click();
    await expect(page.getByRole("form", { name: `Select ${meal.name}`, exact: true })).toContainText("1 in your request");
    await expect(page).toHaveURL(/\/menu\/\?category=/);
  }
  await page.getByRole("button", { name: `Add ${meals[0].name} to request`, exact: true }).click();
  await expect(page.getByRole("form", { name: `Select ${meals[0].name}`, exact: true })).toContainText("2 in your request");
  const remove = page.getByRole("button", { name: `Remove one ${meals[0].name} from request`, exact: true });
  await remove.click();
  await expect(page.getByRole("form", { name: `Select ${meals[0].name}`, exact: true })).toContainText("1 in your request");
  await remove.click();
  await expect(remove).toHaveCount(0);
  await expect(page.getByRole("button", { name: `Add ${meals[0].name} to request`, exact: true })).toBeFocused();
  await page.getByRole("button", { name: `Add ${meals[0].name} to request`, exact: true }).click();
  await page.locator(`a[href^="/menu/${meals[1].slug}/"]`).first().click();
  await page.getByRole("button", { name: "Add & keep browsing", exact: true }).click();
  await expect(page).toHaveURL(/\/menu\/\?category=/);
  await expect(page.locator("#menu-category")).toHaveValue(category);
  await expect(page.getByRole("form", { name: `Select ${meals[1].name}`, exact: true })).toContainText("2 in your request");
  await page.goto("/request/");
  for (const meal of meals) await expect(page.getByRole("main")).toContainText(meal.name);
});

test("meal and catering dates stay separate and the mobile shortcut focuses preview", async ({ page, request }) => {
  const catalog = parsePublicCatalog(await (await request.get("/catalog.json")).json());
  const meal = catalog.meals.find((entry) => entry.available)!;
  await page.goto(`/menu/${meal.slug}/`);
  await page.getByRole("button", { name: /Add to request & review/ }).click();
  await expect(page.getByRole("combobox", { name: /^Option for/ })).toHaveCount(0);
  const year = new Date().getFullYear() + 1;
  await page.getByLabel("Preferred meal date (optional)").fill(`${year}-03-11`);
  await page.locator("#request-purpose").selectOption("catering");
  await expect(page.getByLabel("Preferred event date (optional)")).toHaveValue("");
  await page.getByLabel("Preferred event date (optional)").fill(`${year}-03-20`);
  await page.getByRole("button", { name: "Preview message", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByLabel("Your message draft")).toContainText(`${year}-03-20`);
  await expect(dialog.getByLabel("Your message draft")).not.toContainText(`${year}-03-11`);
  await page.getByRole("button", { name: "Close message preview" }).click();
  await page.locator("#request-purpose").selectOption("meals");
  await expect(page.getByLabel("Preferred meal date (optional)")).toHaveValue(`${year}-03-11`);
  await page.reload();
  await expect(page.getByLabel("Preferred meal date (optional)")).toHaveValue(`${year}-03-11`);
  await page.locator("#request-purpose").selectOption("catering");
  await expect(page.getByLabel("Preferred event date (optional)")).toHaveValue(`${year}-03-20`);
  if ((page.viewportSize()?.width ?? 0) <= 760) {
    await page.getByRole("link", { name: "Review message", exact: true }).click();
    await expect(page.locator("#preview-message")).toBeFocused();
  }
});

test("an inactive plan change does not block meals but still needs review when selected", async ({ page, request }) => {
  const catalog = parsePublicCatalog(await (await request.get("/catalog.json")).json());
  const meal = catalog.meals.find((entry) => entry.available)!;
  const plan = catalog.plans[0];
  await page.addInitScript((draft) => {
    if (!sessionStorage.getItem("healthy-nation:request:v2")) sessionStorage.setItem("healthy-nation:request:v2", JSON.stringify(draft));
  }, { ...EMPTY_DRAFT, catalogRevision: catalog.publication.revision, planId: plan.id, items: [{ mealId: meal.id, quantity: 1, option: meal.options[0] }] });
  const updated = structuredClone(catalog);
  updated.publication.revision = "a".repeat(64);
  updated.plans[0].description += " Updated terms.";
  await page.route("**/catalog.json", (route) => route.fulfill({ json: updated }));
  await page.goto("/request/");
  await page.getByRole("button", { name: "Preview message", exact: true }).click();
  await expect(page.getByRole("dialog").getByRole("link", { name: "Open WhatsApp", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Close message preview" }).click();
  await page.locator("#request-purpose").selectOption("plan");
  await expect(page.getByRole("button", { name: "I reviewed the menu changes" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("button", { name: "I reviewed the menu changes" })).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(sessionStorage.getItem("healthy-nation:request:v2")!).pendingReview)).toContain("plan");
});

test("a removed option can still be corrected when the updated dish has only one choice", async ({ page, request }) => {
  const catalog = parsePublicCatalog(await (await request.get("/catalog.json")).json());
  const meal = catalog.meals.find((entry) => entry.available)!;
  await page.addInitScript((draft) => sessionStorage.setItem("healthy-nation:request:v2", JSON.stringify(draft)),
    { ...EMPTY_DRAFT, catalogRevision: catalog.publication.revision, items: [{ mealId: meal.id, quantity: 1, option: meal.options[0] }] });
  const updated = structuredClone(catalog);
  updated.publication.revision = "b".repeat(64);
  updated.meals.find((entry) => entry.id === meal.id)!.options = ["New serving"];
  await page.route("**/catalog.json", (route) => route.fulfill({ json: updated }));
  await page.goto("/request/");
  await page.getByRole("button", { name: "Preview message", exact: true }).click();
  await expect(page.getByRole("dialog").getByRole("link", { name: "Open WhatsApp", exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Close message preview" }).click();
  const options = page.getByRole("combobox", { name: `Option for ${meal.name}`, exact: true });
  await expect(options).toBeVisible();
  await options.selectOption("New serving");
  await expect(options).toHaveCount(0);
  await expect(page.getByText("Meal option: New serving", { exact: true })).toBeVisible();
});

test("acknowledging meal changes does not clear an inactive plan review", async ({ page, request }) => {
  const catalog = parsePublicCatalog(await (await request.get("/catalog.json")).json());
  const meal = catalog.meals.find((entry) => entry.available)!;
  await page.addInitScript((draft) => sessionStorage.setItem("healthy-nation:request:v2", JSON.stringify(draft)),
    { ...EMPTY_DRAFT, catalogRevision: catalog.publication.revision, planId: catalog.plans[0].id, pendingReview: ["meals", "plan"], items: [{ mealId: meal.id, quantity: 1, option: meal.options[0] }] });
  await page.goto("/request/");
  await page.getByRole("button", { name: "Preview message", exact: true }).click();
  await expect(page.getByRole("dialog").getByRole("button", { name: "Check menu again", exact: true })).toBeEnabled();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("region", { name: "Review menu changes" })).toContainText("Menu changes");
  await dialog.getByRole("button", { name: "I reviewed the menu changes" }).click();
  await expect(dialog.getByRole("region", { name: "Review menu changes" })).toHaveCount(0);
  await expect(dialog.getByRole("link", { name: "Open WhatsApp", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Close message preview" }).click();
  await expect(page.getByRole("button", { name: "I reviewed the menu changes" })).toHaveCount(0);
  await expect(page.locator(".catalog-issues")).toHaveCount(0);
  await page.locator("#request-purpose").selectOption("plan");
  await expect(page.getByRole("button", { name: "I reviewed the menu changes" })).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(sessionStorage.getItem("healthy-nation:request:v2")!).pendingReview)).toEqual(["plan"]);
});

test("request catering rejects invalid numbers without silently removing characters", async ({ page }) => {
  await page.goto("/request/");
  await page.locator("#request-purpose").selectOption("catering");
  const headcount = page.getByLabel("Approximate headcount (optional)");
  await headcount.fill("1e3");
  await expect(page.getByRole("main").getByRole("alert")).toContainText("That number of people was not saved");
  await expect(headcount).toHaveValue("");
  await headcount.fill("20");
  await expect(page.getByRole("main").getByRole("alert")).toHaveCount(0);
  await page.getByRole("button", { name: "Preview message", exact: true }).click();
  await expect(page.getByRole("dialog").getByLabel("Your message draft")).toContainText("Requested headcount: 20");
});

test("mobile navigation includes supporting pages and marks the current page", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 720 });
  await page.goto("/");
  await page.locator(".mobile-navigation summary").click();
  const navigation = page.getByRole("navigation", { name: "Mobile navigation", exact: true });
  await expect(navigation.getByRole("link", { name: "Home", exact: true })).toHaveAttribute("aria-current", "page");
  await expect(navigation.getByRole("link", { name: "FAQs", exact: true })).toBeVisible();
  await expect(navigation.getByRole("link", { name: "Catering", exact: true })).toBeVisible();
  await navigation.getByRole("link", { name: "Kitchen photos", exact: true }).click();
  await expect(page).toHaveURL(/\/kitchen\/$/);
  await page.locator(".mobile-navigation summary").click();
  await expect(navigation.getByRole("link", { name: "Kitchen photos", exact: true })).toHaveAttribute("aria-current", "page");
  await page.keyboard.press("Escape");
  await expect(navigation).not.toBeVisible();
});

test("a failed menu check can be retried inside the readable single-scroll preview", async ({ page, request }) => {
  const catalog = parsePublicCatalog(await (await request.get("/catalog.json")).json());
  const meal = catalog.meals.find((entry) => entry.available)!;
  let attempts = 0;
  await page.route("**/catalog.json", (route) => {
    attempts += 1;
    return attempts === 1 ? route.fulfill({ status: 503, body: "Unavailable" }) : route.fulfill({ json: catalog });
  });
  await page.goto(`/menu/${meal.slug}/`);
  await page.getByRole("button", { name: /Add to request & review/ }).click();
  await page.getByRole("button", { name: "Preview message", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("alert")).toContainText("could not verify");
  await expect(dialog.getByRole("link", { name: "Open WhatsApp", exact: true })).toHaveCount(0);
  await dialog.getByRole("button", { name: "Check menu again", exact: true }).click();
  await expect(dialog.getByRole("link", { name: "Open WhatsApp", exact: true })).toBeVisible();
  const text = dialog.getByLabel("Your message draft");
  expect(await text.evaluate((element) => element.scrollHeight <= element.clientHeight + 1)).toBe(true);
  await page.evaluate(() => Object.defineProperty(navigator, "clipboard", { configurable: true, value: undefined }));
  await dialog.getByRole("button", { name: "Copy draft", exact: true }).click();
  await expect(dialog.getByRole("status")).toContainText("Select message");
  await dialog.getByRole("button", { name: "Select message", exact: true }).click();
  expect(await page.evaluate(() => window.getSelection()?.toString())).toBe(await text.textContent());
});

test("keyboard focus clears the fixed bars at narrow widths", async ({ page, request }) => {
  const catalog = parsePublicCatalog(await (await request.get("/catalog.json")).json());
  const meal = catalog.meals.find((entry) => entry.available)!;
  await page.setViewportSize({ width: 390, height: 720 });
  await page.goto(`/menu/${meal.slug}/`);
  await expect(page.getByRole("complementary", { name: "Request quick action" })).toHaveCount(0);

  await page.addInitScript((draft) => {
    sessionStorage.setItem("healthy-nation:request:v2", JSON.stringify(draft));
  }, { ...EMPTY_DRAFT, catalogRevision: catalog.publication.revision, items: [{ mealId: meal.id, quantity: 1, option: meal.options[0] }] });

  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 720 });
    await page.goto(`/menu/${meal.slug}/`);
    await page.getByRole("link", { name: /Back to the menu/ }).focus();
    await page.keyboard.press("Tab");
    const add = page.getByRole("button", { name: /Add to request & review/ });
    await expect(add).toBeFocused();
    const bounds = await add.boundingBox();
    const bar = await page.getByRole("complementary", { name: "Request quick action" }).boundingBox();
    const header = await page.locator(".site-header").boundingBox();
    expect(bounds).not.toBeNull();
    expect(bar).not.toBeNull();
    expect(bounds!.y + bounds!.height + 4).toBeLessThanOrEqual(bar!.y);
    expect(bounds!.y - 4).toBeGreaterThanOrEqual(header!.y + header!.height);
  }
});

test("the kitchen gallery hides file numbers and withdrawn photos; dish photos omit example badges", async ({ page, request }) => {
  await page.goto("/kitchen/");
  await expect(page.locator(".kitchen-photo")).toHaveCount(kitchenPhotos.length);
  await expect(page.locator("figcaption").filter({ hasText: /Photo \d+/i })).toHaveCount(0);
  await expect(page.locator('img[src*="kitchen-041"]')).toHaveCount(0);
  expect((await request.get("/images/kitchen/kitchen-041.webp")).status()).toBe(404);
  const category = kitchenPhotos[0].category;
  await page.getByRole("link", { name: category, exact: true }).click();
  await expect(page.getByRole("heading", { name: category, exact: true })).toBeInViewport();
  await page.goto("/menu/");
  await expect(page.locator(".image-label")).toHaveCount(0);
  await expect(page.getByRole("main")).not.toContainText(/example photo/i);
  const catalog = parsePublicCatalog(await (await request.get("/catalog.json")).json());
  const meal = catalog.meals.find((entry) => entry.image?.kind === "example-photo")!;
  await page.goto(`/menu/${meal.slug}/`);
  await expect(page.locator(".detail-figure figcaption")).toHaveText(meal.image!.alt);
  await expect(page.locator(".detail-figure figcaption")).not.toContainText(/example photo/i);
  const image = page.locator(".detail-figure img");
  await expect(image).toHaveAttribute("alt", meal.image!.alt);
  expect(await image.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0)).toBe(true);
});

test("bestsellers filter, daily high-in-demand badges, monthly savings, and daily hours render cleanly", async ({ page }) => {
  await page.goto("/");
  const hero = page.locator(".hero");
  await expect(hero.getByRole("link", { name: /Check out meal plans/ })).toHaveAttribute("href", "/plans/");
  await expect(hero.getByRole("link", { name: /See kitchen photos/ })).toHaveCount(0);
  await expect(page.locator(".announcement")).toContainText("Open daily, 10 AM to 10 PM");
  await expect(hero).toContainText("Open daily, 10 AM to 10 PM");

  await page.goto("/menu/");
  await expect(page.locator(".menu-grid .meal-card.is-high-demand")).toHaveCount(3);
  await expect(page.locator(".menu-grid .badge-demand")).toHaveCount(3);
  await page.getByRole("button", { name: /Bestsellers \(10\)/ }).click();
  await expect(page).toHaveURL(/\/menu\/\?bestsellers=1$/);
  await expect(page.locator(".menu-grid .meal-card.is-bestseller")).toHaveCount(10);
  await expect(page.locator(".menu-grid .badge-bestseller")).toHaveCount(10);
  await expect(page.locator(".menu-grid")).toContainText("Paneer Rogan Josh Meal");
  await expect(page.locator(".menu-grid")).toContainText("Chicken Rogan Josh Meal");

  await page.goto("/plans/");
  await expect(page.locator(".savings-showcase")).toContainText("₹212/meal with free delivery, compared to ₹280+ a la carte");
  const popularCard = page.locator(".plan-card.featured-plan");
  await expect(popularCard).toHaveCount(1);
  await expect(popularCard).toContainText("Monthly plan: two meals a day");
  await expect(popularCard).toContainText("Most popular");
  await expect(popularCard).toContainText("₹212/meal");
  const weeklyCard = page.getByRole("article").filter({ has: page.getByRole("heading", { name: "Weekly plan" }) });
  await expect(weeklyCard).toContainText("₹250/meal");
  const upgrades = page.locator(".plans-custom-section");
  await expect(upgrades).toContainText("150 g Protein Package");
  await expect(upgrades).toContainText("₹6,670");
  await expect(upgrades).toContainText("200 g Protein Package");
  await expect(upgrades).toContainText("₹7,840");
});

test("menu search handles fuzzy spelling like Perri for Peri Peri dishes", async ({ page }) => {
  await page.goto("/menu/");
  const search = page.getByRole("searchbox", { name: "Find a meal" });
  await search.fill("Perri");
  await expect(page).toHaveURL(/\/menu\/\?q=Perri$/);
  await expect(page.locator(".menu-grid .meal-card")).toHaveCount(12);
  await expect(page.locator(".menu-grid")).toContainText("Peri Peri Paneer Cheesy Bowl");
  await expect(page.locator(".menu-grid")).toContainText("Peri Peri Chicken Wrap");

  await search.fill("perri paner");
  await expect(page.locator(".menu-grid .meal-card")).toHaveCount(5);
  await expect(page.locator(".menu-grid")).toContainText("Peri Peri Paneer Meal");
  await expect(page.locator(".menu-grid")).not.toContainText("Peri Peri Chicken Meal");
});

test("menu puts search above bestsellers, supports quick diet/demand pills, price sort, mobile bar toggle, and prioritized plans", async ({ page }) => {
  await page.goto("/menu/");
  const searchBox = await page.getByRole("searchbox", { name: "Find a meal" }).boundingBox();
  const spotlightBox = await page.locator(".bestseller-spotlight").boundingBox();
  expect(searchBox).not.toBeNull();
  expect(spotlightBox).not.toBeNull();
  expect(searchBox!.y).toBeLessThan(spotlightBox!.y);

  await page.getByRole("button", { name: "Veg", exact: true }).click();
  await expect(page).toHaveURL(/diet=Vegetarian/);
  await expect(page.locator(".menu-grid .meal-card")).toHaveCount(24);

  await page.getByRole("button", { name: "Chicken & Egg", exact: true }).click();
  await expect(page).toHaveURL(/diet=Non-vegetarian/);
  await expect(page.locator(".menu-grid .meal-card")).toHaveCount(25);

  await page.getByRole("button", { name: "All", exact: true }).click();
  await page.getByRole("button", { name: /High in Demand/ }).click();
  await expect(page).toHaveURL(/demand=1/);
  await expect(page.locator(".menu-grid .meal-card")).toHaveCount(3);

  await page.getByRole("button", { name: "All dishes", exact: true }).click();
  await page.locator("#menu-sort").selectOption("price-asc");
  await expect(page).toHaveURL(/sort=price-asc/);
  const ascPrices = await page.locator(".menu-grid .meal-price strong").allTextContents();
  const toNumber = (text: string) => Number(text.replace(/[^0-9.]/g, ""));
  expect(toNumber(ascPrices[0])).toBeLessThanOrEqual(toNumber(ascPrices[ascPrices.length - 1]));

  await page.locator("#menu-sort").selectOption("price-desc");
  await expect(page).toHaveURL(/sort=price-desc/);
  const descPrices = await page.locator(".menu-grid .meal-price strong").allTextContents();
  expect(toNumber(descPrices[0])).toBeGreaterThanOrEqual(toNumber(descPrices[descPrices.length - 1]));

  if ((page.viewportSize()?.width ?? 0) <= 760) {
    await expect(page.getByRole("complementary", { name: "Request quick action" })).toHaveCount(0);
    await page.locator(".menu-grid .meal-card").first().getByRole("button", { name: /^Add .* to request$/ }).click();
    await expect(page.getByRole("complementary", { name: "Request quick action" })).toBeVisible();
  }

  await page.goto("/plans/");
  await expect(page.locator(".plan-grid .plan-card").first()).toContainText("Monthly plan: two meals a day");
  const jumpNav = page.getByRole("navigation", { name: "Jump to meal plan tiers" });
  await expect(jumpNav.getByRole("link", { name: "Monthly plans" })).toBeVisible();
  await expect(jumpNav.getByRole("link", { name: "Weekly plan" })).toBeVisible();
  await expect(jumpNav.getByRole("link", { name: "Protein upgrades" })).toBeVisible();
  const protein150 = page.getByRole("link", { name: /Ask about 150 g plan/ });
  const protein200 = page.getByRole("link", { name: /Ask about 200 g plan/ });
  await expect(protein150).toHaveAttribute("href", /wa\.me\/.*150%20g%20Protein%20Package/);
  await expect(protein200).toHaveAttribute("href", /wa\.me\/.*200%20g%20Protein%20Package/);
});
