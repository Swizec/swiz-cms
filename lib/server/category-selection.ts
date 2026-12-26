import {
  MAX_CATEGORIES,
  MAX_CATEGORY_RUNNER_UPS,
  type Category,
} from "../categories";
import calibration from "./category-calibration.json";
import profile from "./category-profile.json";

export type CategoryScore = { category: Category; probability: number };

// Broad format labels stay available in the manual picker. They contributed
// many false positives and are rarely used in the author's recent archive.
export const MANUAL_CATEGORIES: readonly Category[] = [
  "Uncategorized",
  "Lesson",
  "Insights",
  "Tips",
  "Tutorial",
  "Programming Lessons",
  "Thoughts",
  "Opinion",
  "Technical",
  "Programming",
];

function logit(probability: number) {
  const clipped = Math.max(
    calibration.probabilityClip,
    Math.min(1 - calibration.probabilityClip, probability),
  );
  return Math.log(clipped / (1 - clipped));
}

// Native predicate evidence combines with a smoothed five-year usage prior at
// a fitted weight. A rare subject can still be decisive. This ranking
// score is not a measured probability that the historical tag will match.
export function categoryRelevance({ category, probability }: CategoryScore) {
  const prior =
    (profile.categories[category].count + calibration.priorPseudocount) /
    calibration.priorDenominator;
  return (
    1 /
    (1 + Math.exp(-logit(probability) - calibration.priorWeight * logit(prior)))
  );
}

export function categoryCutoff(bestRelevance: number) {
  // An exact upper boundary belongs to the lower band: 90% -> 80%.
  return Math.min(0.9, Math.max(0.7, (Math.ceil(bestRelevance * 10) - 1) / 10));
}

export function suggestCategories(scores: CategoryScore[]) {
  const ranked = scores
    .filter(
      ({ category, probability }) =>
        !MANUAL_CATEGORIES.includes(category) && probability > 0,
    )
    .map((score) => ({
      ...score,
      relevance: categoryRelevance(score),
    }))
    .sort(
      (a, b) =>
        b.relevance - a.relevance ||
        (a.category < b.category ? -1 : a.category > b.category ? 1 : 0),
    );
  // Only candidates eligible for automatic selection can set the score band.
  const eligible = ranked.filter(({ probability }) => probability >= 0.7);
  const cutoff = categoryCutoff(eligible[0]?.relevance ?? 0);
  const distinctCategories = (matches: CategoryScore[]) => [
    ...new Set(matches.map(({ category }) => category)),
  ];
  const categories = distinctCategories(
    eligible.filter(({ relevance }) => relevance >= cutoff),
  ).slice(0, MAX_CATEGORIES);
  const categoryRunnerUps = distinctCategories(ranked)
    .filter((category) => !categories.includes(category))
    .slice(0, MAX_CATEGORY_RUNNER_UPS);
  return { categories, categoryRunnerUps };
}

export function selectCategories(scores: CategoryScore[]): Category[] {
  return suggestCategories(scores).categories;
}
