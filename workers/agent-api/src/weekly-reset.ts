/**
 * Weekly reset: restore community design work to the calm baseline.
 * Runs from the Worker cron (see WEEKLY_RESET_CRON in wrangler.toml).
 */
import {
  DESIGN_OVERRIDES_BASELINE,
} from "../../../shared/weekly-reset";
import { STUDIO_OVERRIDES_PATH } from "../../../shared/studio-css";
import { getFileContentFromBranch } from "./github";
import { createMultiFileCommit } from "./repo-publish";
import type { Env } from "./types";

const CONTRIBUTIONS_PATH = "src/data/contributions.json";

export type WeeklyResetResult =
  | { status: "skipped"; reason: string }
  | { status: "reset"; files: string[]; commitUrl: string };

export async function runWeeklyReset(env: Env): Promise<WeeklyResetResult> {
  if (!env.GITHUB_TOKEN) return { status: "skipped", reason: "github_token_required" };

  const branch = env.GITHUB_DEFAULT_BRANCH ?? "main";
  const updates: Array<{ path: string; content: string }> = [];

  const overrides = await getFileContentFromBranch(
    env.GITHUB_TOKEN,
    env.GITHUB_REPO_URL,
    branch,
    STUDIO_OVERRIDES_PATH,
  );
  if (!overrides || overrides.content !== DESIGN_OVERRIDES_BASELINE) {
    updates.push({ path: STUDIO_OVERRIDES_PATH, content: DESIGN_OVERRIDES_BASELINE });
  }

  // Styles are gone, so hover attribution for them is stale. Keep the contribution history.
  const contributions = await getFileContentFromBranch(
    env.GITHUB_TOKEN,
    env.GITHUB_REPO_URL,
    branch,
    CONTRIBUTIONS_PATH,
  );
  if (contributions) {
    try {
      const data = JSON.parse(contributions.content) as Record<string, unknown>;
      const attribution = data.elementAttribution;
      if (attribution && typeof attribution === "object" && Object.keys(attribution).length > 0) {
        data.elementAttribution = {};
        updates.push({ path: CONTRIBUTIONS_PATH, content: `${JSON.stringify(data, null, 2)}\n` });
      }
    } catch {
      // Leave a malformed file alone rather than overwrite history.
    }
  }

  if (updates.length === 0) return { status: "skipped", reason: "already_baseline" };

  const { url } = await createMultiFileCommit(
    env,
    updates,
    "Weekly reset: restore community design to baseline",
  );
  return { status: "reset", files: updates.map((u) => u.path), commitUrl: url };
}
