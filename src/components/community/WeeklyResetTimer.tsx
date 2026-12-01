"use client";

import { useEffect, useState } from "react";
import { formatResetCountdown, nextWeeklyReset } from "@shared/weekly-reset";

/** Header chip: countdown to the Monday 00:00 UTC reset of community designs. */
export function WeeklyResetTimer() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 30_000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, []);

  if (!now) return null;
  const next = nextWeeklyReset(now);
  const label = formatResetCountdown(next.getTime() - now.getTime());

  return (
    <span
      className="weekly-reset-timer"
      data-design-id="site-header.reset-timer"
      data-source-file="src/components/community/WeeklyResetTimer.tsx"
      title={`Community designs reset to the default look every Monday 00:00 UTC (next: ${next.toLocaleString()})`}
    >
      <span aria-hidden="true">↺</span> Design resets in {label}
    </span>
  );
}
