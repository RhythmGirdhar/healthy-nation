import { describe, expect, it } from "vitest";
import { catalogData } from "@/data/catalog";
import { getDailyHighDemandIds, getDailyRotationKey, isBestseller } from "./highlights";

describe("menu highlights", () => {
  it("recognizes all 10 configured bestsellers on the live menu", () => {
    const bestsellers = catalogData.meals.filter(isBestseller);
    expect(bestsellers).toHaveLength(10);
    expect(bestsellers.map((meal) => meal.id)).toEqual(expect.arrayContaining([
      "makhani-chicken-meal",
      "makhani-paneer-meal",
      "paneer-rogan-josh-meal",
      "chicken-rogan-josh-meal",
      "paneer-tikka-wrap",
      "chicken-tikka-wrap",
      "peri-peri-paneer-cheesy-bowl",
      "peri-peri-chicken-cheesy-bowl",
      "asian-paneer-power-bowl",
      "asian-chicken-power-bowl",
    ]));
  });

  it("rotates the 3 high-in-demand dishes daily at 12:00 PM IST (06:30 UTC)", () => {
    const beforeNoon = new Date("2026-04-16T06:29:59Z");
    const atNoon = new Date("2026-04-16T06:30:00Z");
    const eveningSameWindow = new Date("2026-04-16T16:00:00Z");
    const nextMorningSameWindow = new Date("2026-04-17T06:29:59Z");
    const nextNoon = new Date("2026-04-17T06:30:00Z");

    expect(getDailyRotationKey(atNoon)).toBe(getDailyRotationKey(beforeNoon) + 1);
    expect(getDailyRotationKey(eveningSameWindow)).toBe(getDailyRotationKey(atNoon));
    expect(getDailyRotationKey(nextMorningSameWindow)).toBe(getDailyRotationKey(atNoon));
    expect(getDailyRotationKey(nextNoon)).toBe(getDailyRotationKey(atNoon) + 1);

    const picksAtNoon = getDailyHighDemandIds(catalogData.meals, atNoon);
    const picksEvening = getDailyHighDemandIds(catalogData.meals, eveningSameWindow);
    const picksReversedInput = getDailyHighDemandIds([...catalogData.meals].reverse(), atNoon);
    const picksNextNoon = getDailyHighDemandIds(catalogData.meals, nextNoon);

    expect(picksAtNoon.size).toBe(3);
    expect([...picksAtNoon]).toEqual([...picksEvening]);
    expect([...picksAtNoon]).toEqual([...picksReversedInput]);
    expect([...picksAtNoon]).not.toEqual([...picksNextNoon]);
  });
});
