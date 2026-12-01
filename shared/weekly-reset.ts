/**
 * Weekly reset of community design work.
 *
 * Every Monday 00:00 UTC the agent Worker cron restores src/app/design-overrides.css
 * to this baseline and clears hover attribution, so the site returns to its calm default.
 * The site header shows a countdown to the next reset.
 */
export const WEEKLY_RESET_CRON = "0 0 * * 1";

export const DESIGN_OVERRIDES_BASELINE = `/**
 * Community design overrides — appended at publish time.
 * Do not edit locked facts; CSS-only presentation changes scoped to data-design-id.
 * This file is reset to this baseline every Monday 00:00 UTC (see shared/weekly-reset.ts).
 */
`;

/** Next Monday 00:00 UTC strictly after `now`. */
export function nextWeeklyReset(now: Date = new Date()): Date {
  const next = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );
  const daysUntilMonday = (8 - next.getUTCDay()) % 7 || 7;
  next.setUTCDate(next.getUTCDate() + daysUntilMonday);
  return next;
}

export function formatResetCountdown(ms: number): string {
  const totalMinutes = Math.max(0, Math.floor(ms / 60_000));
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}
