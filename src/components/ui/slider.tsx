"use client";

import { cn } from "@/lib/utils";

interface SliderProps {
  id?: string;
  min: number;
  max: number;
  step?: number;
  value: number;
  onValueChange: (value: number) => void;
  ariaLabel?: string;
  className?: string;
}

/** Accessible range slider primitive. */
export function Slider({
  id,
  min,
  max,
  step = 1,
  value,
  onValueChange,
  ariaLabel,
  className,
}: SliderProps) {
  return (
    <input
      id={id}
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      aria-label={ariaLabel}
      onChange={(e) => onValueChange(Number(e.target.value))}
      className={cn(
        "h-2 w-36 cursor-pointer accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    />
  );
}
