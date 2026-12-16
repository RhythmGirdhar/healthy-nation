import { describe, expect, it } from "vitest";
import { catalogData } from "@/data/catalog";
import { searchMeals, sortMeals } from "./meal-search";

describe("fuzzy meal search", () => {
  const meals = catalogData.meals;
  const periPeriMeals = meals.filter((meal) => meal.name.includes("Peri Peri"));

  it("returns all meals in original order when query is empty or punctuation only", () => {
    expect(searchMeals(meals, "")).toEqual(meals);
    expect(searchMeals(meals, "   ")).toEqual(meals);
    expect(searchMeals(meals, "&&&")).toEqual(meals);
  });

  it("matches Peri Peri dishes for typo queries like Perri, periperi, and perry", () => {
    const perri = searchMeals(meals, "Perri");
    expect(perri.map((meal) => meal.id)).toEqual(periPeriMeals.map((meal) => meal.id));

    const periperi = searchMeals(meals, "periperi");
    expect(periperi.map((meal) => meal.id)).toEqual(periPeriMeals.map((meal) => meal.id));

    const perry = searchMeals(meals, "perry");
    expect(perry.map((meal) => meal.id)).toEqual(periPeriMeals.map((meal) => meal.id));
  });

  it("matches multi-word queries with typos in every word", () => {
    const results = searchMeals(meals, "perri paner");
    const expected = meals.filter((meal) => meal.name.includes("Peri Peri") && meal.name.includes("Paneer"));
    expect(results.map((meal) => meal.id)).toEqual(expected.map((meal) => meal.id));
  });

  it("handles common dish spelling mistakes across the menu", () => {
    expect(searchMeals(meals, "chiken").length).toBeGreaterThan(15);
    expect(searchMeals(meals, "chikn").every((meal) => meal.name.includes("Chicken"))).toBe(true);
    expect(searchMeals(meals, "makni").map((meal) => meal.name)).toEqual(
      expect.arrayContaining(["Makhani Paneer Meal", "Makhani Chicken Meal", "Paneer Makhani Wrap", "Chicken Makhani Wrap"]),
    );
    expect(searchMeals(meals, "rogun josh").map((meal) => meal.name)).toEqual([
      "Paneer Rogan Josh Meal",
      "Chicken Rogan Josh Meal",
    ]);
    expect(searchMeals(meals, "ceasar").map((meal) => meal.name)).toEqual(["Caesar Salad"]);
    expect(searchMeals(meals, "falafal").map((meal) => meal.name)).toEqual([
      "Falafel & Hummus",
      "Falafel Hummus Sandwich",
    ]);
    expect(searchMeals(meals, "smothie").length).toBe(5);
    expect(searchMeals(meals, "sandwitch").length).toBe(7);
    expect(searchMeals(meals, "blubery").map((meal) => meal.name)).toEqual(["Royal Blueberry Smoothie"]);
    expect(searchMeals(meals, "straberry").map((meal) => meal.name)).toEqual(["Strawberry Smoothie"]);
  });

  it("does not confuse distinct words or return false matches for off-menu foods", () => {
    const pasta = searchMeals(meals, "pasta");
    expect(pasta.map((meal) => meal.name)).toEqual([
      "Pesto Pasta Paneer Salad",
      "Pesto Pasta Chicken Salad",
    ]);

    for (const offMenu of ["pizza", "burger", "biryani", "dosa", "coffee", "xyz"]) {
      expect(searchMeals(meals, offMenu)).toEqual([]);
    }
  });

  it("ranks exact dish name matches ahead of category or fuzzy matches", () => {
    const results = searchMeals(meals, "wrap");
    expect(results.every((meal) => meal.name.toLowerCase().includes("wrap") || meal.category === "Wraps")).toBe(true);
    expect(results[0].name).toContain("Wrap");
  });

  it("sorts meals by price ascending and descending while keeping null prices last", () => {
    const sample = [
      { id: "a", price: 300 },
      { id: "b", price: null },
      { id: "c", price: 180 },
      { id: "d", price: 240 },
    ];
    expect(sortMeals(sample, "").map((entry) => entry.id)).toEqual(["a", "b", "c", "d"]);
    expect(sortMeals(sample, "price-asc").map((entry) => entry.id)).toEqual(["c", "d", "a", "b"]);
    expect(sortMeals(sample, "price-desc").map((entry) => entry.id)).toEqual(["a", "d", "c", "b"]);
  });
});
