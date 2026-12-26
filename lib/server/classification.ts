import type { Article } from "../article";
import { suggestCategories } from "./category-selection";
import {
  classificationCandidates,
  readCandidates,
} from "./classification-candidates";

export async function classifyArticle(
  article: Article,
  signal?: AbortSignal,
  asOf = new Date().toISOString().slice(0, 10),
) {
  const answers = await classificationCandidates(article, asOf, signal);
  const { scores, contentUpgrade } = readCandidates(answers, asOf);
  return { ...suggestCategories(scores), contentUpgrade };
}
