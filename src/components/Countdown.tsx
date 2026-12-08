"use client";

import { useEffect, useState } from "react";

interface CountdownProps {
  targetIso?: string;
  compact?: boolean;
}

interface TimeParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function computeRemaining(targetMs: number): TimeParts {
  const diff = Math.max(0, targetMs - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

export function Countdown({
  targetIso = "2027-08-14T10:00:00+01:00",
  compact = false,
}: CountdownProps) {
  const targetMs = new Date(targetIso).getTime();
  const [parts, setParts] = useState<TimeParts>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  useEffect(() => {
    const immediate = setTimeout(() => {
      setParts(computeRemaining(targetMs));
    }, 0);
    const timer = setInterval(() => {
      setParts(computeRemaining(targetMs));
    }, 1000);
    return () => {
      clearTimeout(immediate);
      clearInterval(timer);
    };
  }, [targetMs]);

  const items = [
    { label: "Days", value: parts.days },
    { label: "Hrs", value: parts.hours },
    { label: "Min", value: parts.minutes },
    { label: "Sec", value: parts.seconds },
  ];

  return (
    <div
      className={`grid grid-cols-4 ${compact ? "gap-2 sm:gap-3" : "gap-3 sm:gap-4"}`}
      aria-label="Countdown to AFRIFEST 2027"
    >
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-xl bg-[#000000]/80 border border-[#9AA0B5]/20 px-2.5 py-2 sm:px-3.5 sm:py-2.5 text-center"
        >
          <div className="font-display text-lg sm:text-2xl font-bold text-[#F3EADF] tabular-nums leading-none">
            {String(item.value).padStart(2, "0")}
          </div>
          <div className="mt-1 text-[10px] sm:text-xs uppercase tracking-widest text-[#9AA0B5]">
            {item.label}
          </div>
        </div>
      ))}
    </div>
  );
}
