"use client";

import { useMemo, useSyncExternalStore } from "react";
import { getDailyHighDemandIds, getDailyRotationKey, isBestseller } from "@/lib/highlights";
import type { Meal } from "@/lib/types";

function subscribeNoop() {
  return () => {};
}

function getClientRotationKey() {
  return getDailyRotationKey(new Date());
}

function getServerRotationKey() {
  return 0;
}

export function useDailyHighDemandIds(meals: readonly Pick<Meal, "id" | "available" | "isSample" | "category">[]): Set<string> {
  const rotationKey = useSyncExternalStore(subscribeNoop, getClientRotationKey, getServerRotationKey);
  return useMemo(() => (rotationKey > 0 ? getDailyHighDemandIds(meals, new Date()) : new Set<string>()), [meals, rotationKey]);
}

export function MealBadges({ bestseller, highDemand }: { bestseller?: boolean; highDemand?: boolean }) {
  if (!bestseller && !highDemand) return null;
  return (
    <div className="meal-badges">
      {bestseller && <span className="meal-badge badge-bestseller"><span className="star-icon" aria-hidden="true">★</span> Bestseller</span>}
      {highDemand && <span className="meal-badge badge-demand"><span className="flame-icon" aria-hidden="true">🔥</span> High in Demand</span>}
    </div>
  );
}

export function MealDetailBadges({ meal, meals }: { meal: Meal; meals: readonly Meal[] }) {
  const highDemandIds = useDailyHighDemandIds(meals);
  return <MealBadges bestseller={isBestseller(meal)} highDemand={highDemandIds.has(meal.id)} />;
}
