"use client";

import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { formatDietLabel, formatPrice } from "@/lib/format";
import { isBestseller } from "@/lib/highlights";
import { searchMeals, sortMeals, type MealSort } from "@/lib/meal-search";
import type { Meal } from "@/lib/types";
import { useDailyHighDemandIds } from "./high-demand";
import { MealCard } from "./meal-card";
import { MealImage } from "./meal-image";
import { useRequest } from "./request-provider";

const VALID_SORTS = new Set<MealSort>(["price-asc", "price-desc"]);

function safeMenuParams(input: URLSearchParams, meals: Meal[]): URLSearchParams {
  const diets: string[] = [...new Set(meals.map((meal) => meal.diet))];
  const categories = [...new Set(meals.map((meal) => meal.category))];
  const safe = new URLSearchParams();
  const query = (input.get("q") || "").slice(0, 80).replace(/[\u0000-\u001f\u007f]/g, "");
  if (query) safe.set("q", query);
  const diet = input.get("diet");
  const category = input.get("category");
  const sort = input.get("sort");
  if (diet && diets.includes(diet)) safe.set("diet", diet);
  if (category && categories.includes(category)) safe.set("category", category);
  if (input.get("bestsellers") === "1") safe.set("bestsellers", "1");
  else if (input.get("demand") === "1") safe.set("demand", "1");
  if (sort && VALID_SORTS.has(sort as MealSort)) safe.set("sort", sort);
  return safe;
}

export function BackToMenu() {
  const search = useSearchParams();
  const { snapshot } = useRequest();
  const query = safeMenuParams(new URLSearchParams(search.toString()), snapshot.meals).toString();
  return <Link href={`/menu/${query ? `?${query}` : ""}`} scroll={false} className="text-link">← Back to the menu</Link>;
}

export function MenuBrowser({ meals }: { meals: Meal[] }) {
  const search = useSearchParams();
  const { rememberMenu, takeMenuPosition } = useRequest();
  const restored = useRef(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const highDemandIds = useDailyHighDemandIds(meals);
  const diets = [...new Set(meals.map((meal) => meal.diet))];
  const quickDiets = diets.filter((entry) => entry !== "Not specified");
  const categories = [...new Set(meals.map((meal) => meal.category))];
  const bestsellers = meals.filter(isBestseller);
  const params = safeMenuParams(new URLSearchParams(search.toString()), meals);
  const query = params.toString();
  const text = params.get("q") || "";
  const diet = params.get("diet") || "";
  const category = params.get("category") || "";
  const bestsellersOnly = params.get("bestsellers") === "1";
  const demandOnly = params.get("demand") === "1";
  const sort = (params.get("sort") || "") as MealSort;
  const demandLoading = demandOnly && highDemandIds.size === 0;
  const filtered = meals.filter((meal) =>
    (!bestsellersOnly || isBestseller(meal)) &&
    (!demandOnly || highDemandIds.has(meal.id)) &&
    (!diet || meal.diet === diet) &&
    (!category || meal.category === category));
  const matches = sortMeals(searchMeals(filtered, text), sort);

  useEffect(() => {
    if (restored.current) return;
    restored.current = true;
    const position = takeMenuPosition(query);
    if (position !== null) window.scrollTo({ top: position, behavior: "instant" });
  }, [query, takeMenuPosition]);

  function updateParams(mutator: (next: URLSearchParams) => void) {
    const next = safeMenuParams(new URLSearchParams(window.location.search), meals);
    mutator(next);
    const serialized = safeMenuParams(next, meals).toString();
    window.history.replaceState(null, "", `/menu/${serialized ? `?${serialized}` : ""}`);
  }
  function change(key: string, value: string) {
    updateParams((next) => {
      if (value) next.set(key, value);
      else next.delete(key);
    });
  }
  function selectCategory(value: string) {
    updateParams((next) => {
      next.delete("bestsellers");
      next.delete("demand");
      if (value) next.set("category", value);
      else next.delete("category");
    });
  }
  function toggleBestsellers(active: boolean) {
    updateParams((next) => {
      next.delete("category");
      next.delete("demand");
      if (active) next.set("bestsellers", "1");
      else next.delete("bestsellers");
    });
  }
  function toggleDemand(active: boolean) {
    updateParams((next) => {
      next.delete("category");
      next.delete("bestsellers");
      if (active) next.set("demand", "1");
      else next.delete("demand");
    });
  }
  function reset() {
    window.history.replaceState(null, "", "/menu/");
    searchRef.current?.focus();
  }
  const hasFilter = Boolean(text || diet || category || bestsellersOnly || demandOnly);
  const showSpotlight = bestsellers.length > 0 && !hasFilter && !sort;
  return <>
    <nav className="category-links menu-categories" aria-label="Browse menu categories">
      <button type="button" aria-pressed={!category && !bestsellersOnly && !demandOnly} onClick={() => selectCategory("")}>All dishes</button>
      {bestsellers.length > 0 && (
        <button type="button" className="category-pill-bestseller" aria-pressed={bestsellersOnly} onClick={() => toggleBestsellers(!bestsellersOnly)}>
          ★ Bestsellers ({bestsellers.length})
        </button>
      )}
      <button type="button" className="category-pill-demand" aria-pressed={demandOnly} onClick={() => toggleDemand(!demandOnly)}>
        <span aria-hidden="true">🔥</span> High in Demand{highDemandIds.size > 0 ? ` (${highDemandIds.size})` : ""}
      </button>
      {categories.map((entry) => <button key={entry} type="button" aria-pressed={category === entry && !bestsellersOnly && !demandOnly} onClick={() => selectCategory(entry)}>{entry}</button>)}
    </nav>
    <div className="menu-controls">
      <div className="field menu-search"><label htmlFor="meal-search">Find a meal</label><input ref={searchRef} id="meal-search" name="q" type="search" enterKeyHint="search" autoComplete="off" maxLength={80} placeholder="Try peri peri, paneer, wrap or smoothie…" value={text} onChange={(event) => change("q", event.target.value)} /></div>
      <div className="field"><label htmlFor="menu-category">Meal category</label><select id="menu-category" name="category" value={category} onChange={(event) => selectCategory(event.target.value)}><option value="">All categories</option>{categories.map((entry) => <option key={entry}>{entry}</option>)}</select></div>
      <div className="field"><label htmlFor="menu-sort">Sort by</label><select id="menu-sort" name="sort" value={sort} onChange={(event) => change("sort", event.target.value)}><option value="">Featured order</option><option value="price-asc">Price: Low to High</option><option value="price-desc">Price: High to Low</option></select></div>
    </div>
    <div className="menu-diet-bar">
      <div className="menu-diet-pills" role="group" aria-label="Dietary filter">
        <span className="menu-diet-label">Diet</span>
        <button type="button" className="diet-pill" aria-pressed={!diet} onClick={() => change("diet", "")}>All</button>
        {quickDiets.map((entry) => (
          <button
            key={entry}
            type="button"
            className={`diet-pill${entry === "Vegetarian" ? " diet-pill-veg" : entry === "Non-vegetarian" ? " diet-pill-meat" : ""}`}
            aria-pressed={diet === entry}
            onClick={() => change("diet", diet === entry ? "" : entry)}
          >
            {(entry === "Vegetarian" || entry === "Non-vegetarian") && <span className="diet-dot" aria-hidden="true" />}
            {formatDietLabel(entry, true)}
          </button>
        ))}
      </div>
      <p className="small-note menu-diet-note">Choosing Veg or Chicken &amp; Egg hides dishes marked &quot;Not specified&quot; (smoothies and sides). Confirm ingredients and allergens with the team.</p>
    </div>
    {showSpotlight && (
      <section className="bestseller-spotlight" aria-labelledby="bestsellers-heading">
        <div className="bestseller-spotlight-head">
          <div>
            <span className="eyebrow">Crowd favorites</span>
            <h2 id="bestsellers-heading">Kitchen Bestsellers</h2>
            <p>Our most-ordered meals, wraps and power bowls. Great picks if it is your first time ordering.</p>
          </div>
          <button type="button" className="button secondary compact" onClick={() => toggleBestsellers(true)}>
            Filter to bestsellers ({bestsellers.length})
          </button>
        </div>
        <div className="bestseller-rail" role="region" aria-label="Bestselling dishes">
          {bestsellers.map((meal) => (
            <Link key={meal.id} href={`/menu/${meal.slug}/`} className="bestseller-tile" onClick={() => rememberMenu(query, window.scrollY)}>
              <div className="bestseller-tile-art">
                <MealImage meal={meal} width={280} height={190} sizes="(max-width: 760px) 220px, 240px" />
              </div>
              <div className="bestseller-tile-body">
                <span className="bestseller-tile-meta">★ Bestseller · {meal.diet === "Not specified" ? meal.category : formatDietLabel(meal.diet)}</span>
                <strong>{meal.name}</strong>
                <span className="bestseller-tile-price">{formatPrice(meal.price)}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    )}
    <div className="menu-result-heading"><p role="status" aria-live="polite">{demandLoading ? "Loading today's high-demand dishes…" : `${matches.length} ${matches.length === 1 ? "menu item" : "menu items"}${hasFilter ? " matching your filters" : ""}`}</p>{query && <button type="button" className="text-button" onClick={reset}>Reset filters</button>}</div>
    {demandLoading ? null : matches.length ? <div className="meal-grid menu-grid">{matches.map((meal) => <MealCard key={meal.id} meal={meal} query={query} quickAdd highDemand={highDemandIds.has(meal.id)} onNavigate={() => rememberMenu(query, window.scrollY)} />)}</div> : <div className="empty-state"><h2>No matches on this menu.</h2><p>Try another dish name, or reset your search and filters.</p><button type="button" className="button secondary" onClick={reset}>Show all meals</button></div>}
  </>;
}

export function MenuFallback({ meals }: { meals: Meal[] }) {
  return <><p className="muted">Search & filters are loading…</p><div className="meal-grid menu-grid">{meals.map((meal) => <MealCard key={meal.id} meal={meal} />)}</div></>;
}
