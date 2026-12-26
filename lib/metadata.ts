import { z } from "zod";
import {
  CATEGORIES,
  MAX_CATEGORIES,
  MAX_CATEGORY_RUNNER_UPS,
} from "./categories";

export const contentUpgradeSchema = z
  .enum(["SeniorMindset", "ScalingFast"])
  .nullable();
export const metadataSchema = z.object({
  description: z.string(),
  categories: z.array(z.enum(CATEGORIES)).max(MAX_CATEGORIES),
  categoryRunnerUps: z.array(z.enum(CATEGORIES)).max(MAX_CATEGORY_RUNNER_UPS),
  contentUpgrade: contentUpgradeSchema,
});
export type MetadataSuggestions = z.infer<typeof metadataSchema>;
export type PublishingMetadata = Omit<MetadataSuggestions, "categoryRunnerUps">;
export const emptyMetadata: MetadataSuggestions = {
  description: "",
  categories: [],
  categoryRunnerUps: [],
  contentUpgrade: null,
};
