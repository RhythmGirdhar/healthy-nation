import type { Meal } from "./types";

export const BESTSELLER_TAG = "bestseller";

const DAY_MS = 86_400_000;
// Shift UTC by +5:30 (IST) and -12:00 so each rotation window starts at 12:00 PM IST (06:30 UTC).
const IST_NOON_SHIFT_MS = -6.5 * 3_600_000;

export function isBestseller(meal: Pick<Meal, "tags">): boolean {
  return meal.tags.includes(BESTSELLER_TAG);
}

export function getDailyRotationKey(now: Date | number = Date.now()): number {
  const ms = typeof now === "number" ? now : now.getTime();
  return Math.floor((ms + IST_NOON_SHIFT_MS) / DAY_MS);
}

function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

export function getDailyHighDemandIds(
  meals: readonly Pick<Meal, "id" | "available" | "isSample" | "category">[],
  now: Date | number = Date.now(),
  count = 3,
): Set<string> {
  const available = meals.filter((meal) => meal.available && !meal.isSample);
  const mains = available.filter((meal) => meal.category !== "Sides");
  const pool = (mains.length >= count ? mains : available).map((meal) => meal.id).sort();
  if (pool.length <= count) return new Set(pool);

  const key = getDailyRotationKey(now);
  const nextRandom = mulberry32(Math.imul(key, 2_654_435_761) ^ 0x484e3132);
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(nextRandom() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return new Set(pool.slice(0, count));
}
