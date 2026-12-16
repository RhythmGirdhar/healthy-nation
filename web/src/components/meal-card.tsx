import Link from "next/link";
import { formatDietLabel, formatPrice } from "@/lib/format";
import { isBestseller } from "@/lib/highlights";
import type { Meal } from "@/lib/types";
import { MealBadges } from "./high-demand";
import { MealImage } from "./meal-image";
import { AddMealForm } from "./selection-controls";

export function MealCard({ meal, query = "", onNavigate, quickAdd = false, highDemand = false }: { meal: Meal; query?: string; onNavigate?: () => void; quickAdd?: boolean; highDemand?: boolean }) {
  const bestseller = isBestseller(meal);
  return <article className={`meal-card accent-${meal.accent}${bestseller ? " is-bestseller" : ""}${highDemand ? " is-high-demand" : ""}`}>
    <Link href={`/menu/${meal.slug}/${query ? `?${query}` : ""}`} className="meal-card-link" onClick={onNavigate}>
      <div className={`meal-art${meal.image && meal.image.kind !== "illustration" ? " has-photo" : ""}`}>
        <MealImage meal={meal} width={400} height={330} sizes={quickAdd ? "(max-width: 760px) 140px, 33vw" : "(max-width: 760px) 100vw, 33vw"} />
        {meal.image?.kind === "illustration" && <span className="image-label">Illustration</span>}
      </div>
      <div className="meal-copy">
        <MealBadges bestseller={bestseller} highDemand={highDemand} />
        <span className="meal-tag">{meal.diet === "Not specified" ? meal.category : formatDietLabel(meal.diet)}{meal.isSample ? " · sample" : ""}</span>
        <h3>{meal.name}</h3>
        {meal.description && <p className="meal-description">{meal.description}</p>}
        <div className="meal-price"><strong>{formatPrice(meal.price)}</strong><span>{meal.portion}</span></div>
        <span className="meal-card-action">Explore meal <span aria-hidden="true">↗</span></span>
      </div>
    </Link>
    {quickAdd && meal.options.length === 1 && <AddMealForm meal={meal} compact query={query} />}
  </article>;
}
