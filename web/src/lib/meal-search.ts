import type { Meal } from "./types";

type SearchableMeal = Pick<Meal, "name" | "category" | "description" | "ingredients">;

function normalize(text: string): string {
  return text
    .toLocaleLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function tokenize(text: string): string[] {
  const clean = normalize(text);
  return clean ? clean.split(" ") : [];
}

function collapseRepeats(word: string): string {
  return word.replace(/(.)\1+/g, "$1");
}

function isSubsequence(needle: string, haystack: string): boolean {
  let i = 0;
  for (let j = 0; j < haystack.length && i < needle.length; j += 1) {
    if (needle[i] === haystack[j]) i += 1;
  }
  return i === needle.length;
}

function editDistance(a: string, b: string): number {
  if (a === b) return 0;
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = 0; i <= m; i += 1) dp[i][0] = i;
  for (let j = 0; j <= n; j += 1) dp[0][j] = j;

  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let best = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost,
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        best = Math.min(best, dp[i - 2][j - 2] + 1);
      }
      dp[i][j] = best;
    }
  }
  return dp[m][n];
}

function scoreTokenAgainstWord(queryToken: string, collapsedQuery: string, word: string): number | null {
  if (word === queryToken) return 0;
  if (word.startsWith(queryToken)) return 1;
  if (word.includes(queryToken)) return 2;

  const collapsedWord = collapseRepeats(word);
  if (collapsedQuery.length >= 3) {
    if (collapsedWord === collapsedQuery) return 3;
    if (collapsedWord.startsWith(collapsedQuery)) return 4;
  }

  if (queryToken.length >= 4 && word.length >= 3) {
    const distance = editDistance(queryToken, word);
    const maxDistance = queryToken.length >= 7 ? 2 : 1;
    if (distance <= maxDistance) return 5 + distance;

    if (
      queryToken.length >= 5 &&
      word.length >= queryToken.length + 2 &&
      queryToken[0] === word[0] &&
      distance === 2 &&
      isSubsequence(queryToken, word)
    ) {
      return 7;
    }

    if (
      collapsedQuery.length >= 4 &&
      collapsedWord.length >= 4 &&
      collapsedQuery[0] === collapsedWord[0] &&
      editDistance(collapsedQuery, collapsedWord) <= 1
    ) {
      return 6;
    }

    if (word.length > queryToken.length && queryToken[0] === word[0]) {
      const sameLengthPrefix = word.slice(0, queryToken.length);
      const longerPrefix = word.slice(0, queryToken.length + 1);
      if (editDistance(queryToken, sameLengthPrefix) <= 1 || editDistance(queryToken, longerPrefix) <= 1) {
        return 7;
      }
    }
  }

  return null;
}

function bestWordScore(queryToken: string, collapsedQuery: string, words: readonly string[]): number | null {
  let best: number | null = null;
  for (const word of words) {
    const score = scoreTokenAgainstWord(queryToken, collapsedQuery, word);
    if (score !== null && (best === null || score < best)) {
      best = score;
      if (best === 0) return 0;
    }
  }
  return best;
}

function scoreMeal(meal: SearchableMeal, normalizedQuery: string, queryTokens: readonly string[]): number | null {
  const normalizedName = normalize(meal.name);
  const nameWords = normalizedName ? normalizedName.split(" ") : [];
  const namePairs: string[] = [];
  for (let i = 0; i < nameWords.length - 1; i += 1) {
    namePairs.push(nameWords[i] + nameWords[i + 1]);
  }
  const primaryTerms = [...nameWords, ...namePairs];
  const secondaryTerms = tokenize([meal.category, meal.description, ...meal.ingredients].join(" "));

  let total = 0;
  for (const token of queryTokens) {
    const collapsed = collapseRepeats(token);
    const primary = bestWordScore(token, collapsed, primaryTerms);
    const secondary = primary === 0 ? null : bestWordScore(token, collapsed, secondaryTerms);
    const weightedSecondary = secondary === null ? null : secondary + 20;

    if (primary === null && weightedSecondary === null) return null;
    if (primary !== null && weightedSecondary !== null) total += Math.min(primary, weightedSecondary);
    else total += primary ?? weightedSecondary!;
  }

  if (normalizedName.includes(normalizedQuery)) {
    total -= 0.5;
  }
  return total;
}

export function searchMeals<T extends SearchableMeal>(meals: readonly T[], query: string): T[] {
  const normalizedQuery = normalize(query);
  if (!normalizedQuery) return [...meals];
  const queryTokens = normalizedQuery.split(" ");

  const ranked: { meal: T; score: number; index: number }[] = [];
  for (let index = 0; index < meals.length; index += 1) {
    const meal = meals[index];
    const score = scoreMeal(meal, normalizedQuery, queryTokens);
    if (score !== null) ranked.push({ meal, score, index });
  }

  ranked.sort((a, b) => a.score - b.score || a.index - b.index);
  return ranked.map((entry) => entry.meal);
}

export type MealSort = "" | "price-asc" | "price-desc";

export function sortMeals<T extends Pick<Meal, "price">>(meals: readonly T[], sort: MealSort): T[] {
  if (!sort) return [...meals];
  return [...meals].sort((a, b) => {
    if (a.price === null && b.price === null) return 0;
    if (a.price === null) return 1;
    if (b.price === null) return -1;
    return sort === "price-asc" ? a.price - b.price : b.price - a.price;
  });
}
