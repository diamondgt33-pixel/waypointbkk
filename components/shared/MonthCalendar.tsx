"use client";

import type { AvailabilityStatus } from "@/lib/constants";

type DayStatus = "open" | AvailabilityStatus;

const STATUS_STYLE: Record<DayStatus, { bg: string; fg: string; strike?: boolean }> = {
  open: { bg: "#E4F1E7", fg: "#1F4D3F" },
  limited: { bg: "#FBEFD2", fg: "#7A5B12" },
  full: { bg: "#F5DEDA", fg: "#8A3B2B" },
  blocked: { bg: "#E7E3D8", fg: "rgba(43,26,18,0.5)", strike: true },
};

function pad(n: number) {
  return String(n).padStart(2, "0");
}
export function dateKey(d: Date) {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function MonthCalendar({
  month,
  onMonthChange,
  getStatus,
  onDayClick,
  clickableStatuses,
  monthLabel,
}: {
  month: Date;
  onMonthChange: (d: Date) => void;
  getStatus: (key: string) => DayStatus;
  onDayClick?: (key: string, status: DayStatus) => void;
  clickableStatuses?: DayStatus[];
  monthLabel?: string;
}) {
  const year = month.getFullYear();
  const m = month.getMonth();
  const firstWeekday = new Date(year, m, 1).getDay();
  const daysInMonth = new Date(year, m + 1, 0).getDate();
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const cells: (Date | null)[] = [
    ...Array(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => new Date(year, m, i + 1)),
  ];

  const label =
    monthLabel ?? month.toLocaleDateString("en-US", { month: "long", year: "numeric" });

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => onMonthChange(new Date(year, m - 1, 1))}
          className="rounded-full border border-line px-3 py-1 text-sm hover:bg-paper-dim"
          aria-label="Previous month"
        >
          ←
        </button>
        <span className="font-display text-lg font-medium">{label}</span>
        <button
          type="button"
          onClick={() => onMonthChange(new Date(year, m + 1, 1))}
          className="rounded-full border border-line px-3 py-1 text-sm hover:bg-paper-dim"
          aria-label="Next month"
        >
          →
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1.5 text-center text-xs text-mute">
        {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
          <div key={i} className="py-1">
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1.5">
        {cells.map((d, i) => {
          if (!d) return <div key={i} />;
          const key = dateKey(d);
          const isPast = d < today;
          const status: DayStatus = isPast ? "blocked" : getStatus(key);
          const style = STATUS_STYLE[status];
          const clickable = !isPast && !!onDayClick && (clickableStatuses ?? ["open"]).includes(status);
          return (
            <button
              key={i}
              type="button"
              disabled={!clickable}
              onClick={() => onDayClick?.(key, status)}
              style={{ background: style.bg, color: style.fg }}
              className={`flex aspect-square items-center justify-center rounded-lg text-sm font-medium transition ${
                clickable ? "cursor-pointer hover:brightness-95" : "cursor-default opacity-90"
              } ${style.strike ? "line-through" : ""}`}
            >
              {d.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}
