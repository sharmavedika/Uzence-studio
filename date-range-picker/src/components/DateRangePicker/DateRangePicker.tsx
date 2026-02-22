import React, { useState } from "react";
import type { DateRange, Timezone } from "./types";

export interface DateRangePickerProps {
  label?: string;
}

type SelectionPhase = "idle" | "selectingEnd";

const TIMEZONES: Timezone[] = [
  "UTC",
  "Asia/Kolkata",
  "America/New_York",
  "Europe/London",
];

export const DateRangePicker: React.FC<DateRangePickerProps> = ({
  label = "Select Date Range",
}) => {
  const [range, setRange] = useState<DateRange>({
    start: null,
    end: null,
  });

  const [timezone, setTimezone] = useState<Timezone>("UTC");
  const [phase, setPhase] = useState<SelectionPhase>("idle");
  const [hoveredDate, setHoveredDate] = useState<number | null>(null);

  const [visibleMonth, setVisibleMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const getDaysInMonth = (date: Date) =>
    new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();

  const getFirstDayOfWeek = (date: Date) =>
    new Date(date.getFullYear(), date.getMonth(), 1).getDay();

  const formatInTimezone = (timestamp: number | null) => {
    if (!timestamp) return "Not selected";

    return new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      dateStyle: "medium",
      timeStyle: "medium",
    }).format(new Date(timestamp));
  };

  const handleSelect = (timestamp: number) => {
    if (phase === "idle") {
      setRange({ start: timestamp, end: null });
      setPhase("selectingEnd");
    } else {
      if (range.start && timestamp < range.start) {
        setRange({ start: timestamp, end: range.start });
      } else {
        setRange({ start: range.start, end: timestamp });
      }
      setPhase("idle");
    }
  };

  const goToPreviousMonth = () => {
    setVisibleMonth(
      new Date(
        visibleMonth.getFullYear(),
        visibleMonth.getMonth() - 1,
        1
      )
    );
  };

  const goToNextMonth = () => {
    setVisibleMonth(
      new Date(
        visibleMonth.getFullYear(),
        visibleMonth.getMonth() + 1,
        1
      )
    );
  };

  const daysInMonth = getDaysInMonth(visibleMonth);
  const firstDayOffset = getFirstDayOfWeek(visibleMonth);

  const daysArray: (number | null)[] = [];

  for (let i = 0; i < firstDayOffset; i++) {
    daysArray.push(null);
  }

  for (let day = 1; day <= daysInMonth; day++) {
    daysArray.push(day);
  }

  const isSameDay = (a: number | null, b: number) => {
    if (!a) return false;

    const dateA = new Date(a);
    const dateB = new Date(b);

    return (
      dateA.getFullYear() === dateB.getFullYear() &&
      dateA.getMonth() === dateB.getMonth() &&
      dateA.getDate() === dateB.getDate()
    );
  };

  return (
    <div className="p-4 border rounded-lg w-[420px] bg-white shadow">
      <h2 className="text-lg font-semibold mb-4">{label}</h2>

      <div className="space-y-2 text-sm">
        <div>
          <strong>Start:</strong> {formatInTimezone(range.start)}
        </div>

        <div>
          <strong>End:</strong> {formatInTimezone(range.end)}
        </div>

        <div>
          <strong>Timezone:</strong>
          <select
            className="ml-2 border rounded px-2 py-1"
            value={timezone}
            onChange={(e) => setTimezone(e.target.value)}
          >
            {TIMEZONES.map((tz) => (
              <option key={tz} value={tz}>
                {tz}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-6">
        <div className="flex items-center justify-between mb-3">
          <button
            type="button"
            onClick={goToPreviousMonth}
            className="px-2 py-1 border rounded hover:bg-gray-200"
          >
            ◀
          </button>

          <div className="font-semibold">
            {visibleMonth.toLocaleString("default", {
              month: "long",
              year: "numeric",
            })}
          </div>

          <button
            type="button"
            onClick={goToNextMonth}
            className="px-2 py-1 border rounded hover:bg-gray-200"
          >
            ▶
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold mb-2">
          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>

        <div role="grid" className="grid grid-cols-7 gap-1">
          {daysArray.map((day, index) => {
            if (!day) return <div key={index} />;

            const cellDate = new Date(
              visibleMonth.getFullYear(),
              visibleMonth.getMonth(),
              day
            );

            const timestamp = cellDate.getTime();

            const isStart = isSameDay(range.start, timestamp);
            const isEnd = isSameDay(range.end, timestamp);

            let previewStart = range.start;
            let previewEnd = range.end;

            if (phase === "selectingEnd" && range.start && hoveredDate) {
              if (hoveredDate < range.start) {
                previewStart = hoveredDate;
                previewEnd = range.start;
              } else {
                previewStart = range.start;
                previewEnd = hoveredDate;
              }
            }

            const isInRange =
              previewStart &&
              previewEnd &&
              timestamp > previewStart &&
              timestamp < previewEnd;

            let baseStyle =
              "p-2 text-sm border transition-colors duration-200";

            let style = "hover:bg-gray-200";

            if (isStart && isEnd) {
              style = "bg-blue-600 text-white rounded";
            } else if (isStart) {
              style = "bg-blue-600 text-white rounded-l-full";
            } else if (isEnd) {
              style = "bg-blue-600 text-white rounded-r-full";
            } else if (isInRange) {
              style = "bg-blue-100 text-blue-900";
            } else {
              baseStyle += " rounded";
            }

            return (
              <button
                key={index}
                type="button"
                role="gridcell"
                aria-selected={isStart || isEnd}
                aria-label={`${new Date(timestamp).toDateString()} ${
                  isStart ? "Start date" : isEnd ? "End date" : ""
                }`}
                className={`${baseStyle} ${style}`}
                onClick={() => handleSelect(timestamp)}
                onMouseEnter={() => {
                  if (phase === "selectingEnd") {
                    setHoveredDate(timestamp);
                  }
                }}
                onMouseLeave={() => {
                  if (phase === "selectingEnd") {
                    setHoveredDate(null);
                  }
                }}
              >
                {day}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};