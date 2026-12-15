"use client";

import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import { isBestseller } from "@/lib/highlights";
import type { Meal } from "@/lib/types";
import { useDailyHighDemandIds } from "./high-demand";
import { MealCard } from "./meal-card";
import { MealImage } from "./meal-image";
import { useRequest } from "./request-provider";

function safeMenuParams(input: URLSearchParams, meals: Meal[]): URLSearchParams {
  const diets: string[] = [...new Set(meals.map((meal) => meal.diet))];
  const categories = [...new Set(meals.map((meal) => meal.category))];
  const safe = new URLSearchParams();
  const query = (input.get("q") || "").slice(0, 80).replace(/[\u0000-\u001f\u007f]/g, "");
  if (query) safe.set("q", query);
  const diet = input.get("diet");
  const category = input.get("category");
  if (diet && diets.includes(diet)) safe.set("diet", diet);
  if (category && categories.includes(category)) safe.set("category", category);
  if (input.get("bestsellers") === "1") safe.set("bestsellers", "1");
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
  const categories = [...new Set(meals.map((meal) => meal.category))];
  const bestsellers = meals.filter(isBestseller);
  const params = safeMenuParams(new URLSearchParams(search.toString()), meals);
  const query = params.toString();
  const text = params.get("q") || "";
  const diet = params.get("diet") || "";
  const category = params.get("category") || "";
  const bestsellersOnly = params.get("bestsellers") === "1";
  const normalized = text.trim().toLocaleLowerCase();
  const matches = meals.filter((meal) =>
    (!bestsellersOnly || isBestseller(meal)) &&
    (!diet || meal.diet === diet) &&
    (!category || meal.category === category) &&
    [meal.name, meal.description, ...meal.ingredients].join(" ").toLocaleLowerCase().includes(normalized));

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
      if (value) next.set("category", value);
      else next.delete("category");
    });
  }
  function toggleBestsellers(active: boolean) {
    updateParams((next) => {
      next.delete("category");
      if (active) next.set("bestsellers", "1");
      else next.delete("bestsellers");
    });
  }
  function reset() {
    window.history.replaceState(null, "", "/menu/");
    searchRef.current?.focus();
  }
  const showSpotlight = bestsellers.length > 0 && !bestsellersOnly && !category && !diet && !text;
  return <>
    <nav className="category-links menu-categories" aria-label="Browse menu categories">
      <button type="button" aria-pressed={!category && !bestsellersOnly} onClick={() => selectCategory("")}>All dishes</button>
      {bestsellers.length > 0 && (
        <button type="button" className="category-pill-bestseller" aria-pressed={bestsellersOnly} onClick={() => toggleBestsellers(!bestsellersOnly)}>
          ★ Bestsellers ({bestsellers.length})
        </button>
      )}
      {categories.map((entry) => <button key={entry} type="button" aria-pressed={category === entry && !bestsellersOnly} onClick={() => selectCategory(entry)}>{entry}</button>)}
    </nav>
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
                <span className="bestseller-tile-meta">★ Bestseller · {meal.diet === "Not specified" ? meal.category : meal.diet}</span>
                <strong>{meal.name}</strong>
                <span className="bestseller-tile-price">{formatPrice(meal.price)}</span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    )}
    <div className="menu-controls">
      <div className="field menu-search"><label htmlFor="meal-search">Find a meal</label><input ref={searchRef} id="meal-search" name="q" type="search" autoComplete="off" maxLength={80} placeholder="Try paneer, wrap or smoothie…" value={text} onChange={(event) => change("q", event.target.value)} /></div>
      <div className="field"><label htmlFor="menu-diet">Menu dietary label</label><select id="menu-diet" name="diet" value={diet} onChange={(event) => change("diet", event.target.value)}><option value="">All labels</option>{diets.map((entry) => <option key={entry}>{entry}</option>)}</select></div>
      <div className="field"><label htmlFor="menu-category">Meal category</label><select id="menu-category" name="category" value={category} onChange={(event) => change("category", event.target.value)}><option value="">All categories</option>{categories.map((entry) => <option key={entry}>{entry}</option>)}</select></div>
    </div>
    <p className="small-note">Choosing a dietary label excludes dishes marked &quot;Not specified&quot;. Confirm ingredients and allergens with the team.</p>
    <div className="menu-result-heading"><p role="status" aria-live="polite">{matches.length} {matches.length === 1 ? "menu item" : "menu items"}{text || diet || category || bestsellersOnly ? " matching your filters" : ""}</p>{query && <button type="button" className="text-button" onClick={reset}>Reset filters</button>}</div>
    {matches.length ? <div className="meal-grid menu-grid">{matches.map((meal) => <MealCard key={meal.id} meal={meal} query={query} quickAdd highDemand={highDemandIds.has(meal.id)} onNavigate={() => rememberMenu(query, window.scrollY)} />)}</div> : <div className="empty-state"><h2>No matches on this menu.</h2><p>Try another dish name, or reset your search and filters.</p><button type="button" className="button secondary" onClick={reset}>Show all meals</button></div>}
  </>;
}

export function MenuFallback({ meals }: { meals: Meal[] }) {
  return <><p className="muted">Search & filters are loading…</p><div className="meal-grid menu-grid">{meals.map((meal) => <MealCard key={meal.id} meal={meal} />)}</div></>;
}
