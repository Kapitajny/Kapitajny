"use client";

import { MinusIcon, PlusIcon } from "@/components/ui/Icons";

/** Wybór ilości: przyciski −/+ i pole liczbowe (dostępne z klawiatury i dla czytników ekranu). */
export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max,
  label,
  size = "md",
}: {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max: number;
  label: string;
  size?: "sm" | "md";
}) {
  const h = size === "sm" ? "h-10" : "h-[3.25rem]";
  const w = size === "sm" ? "w-10" : "w-12";
  return (
    <div className={`inline-flex ${h} items-stretch rounded-full border border-sand-deep bg-[#fffefb]`} role="group" aria-label={label}>
      <button
        type="button"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        className={`${w} inline-flex items-center justify-center rounded-l-full text-ink transition-colors hover:bg-sand disabled:cursor-not-allowed disabled:text-[#b5b2a9] disabled:hover:bg-transparent`}
        aria-label="Zmniejsz ilość"
      >
        <MinusIcon size={18} />
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={value}
        onChange={(e) => {
          const next = Number.parseInt(e.target.value, 10);
          if (Number.isFinite(next)) onChange(Math.max(min, Math.min(max, next)));
        }}
        className="w-10 bg-transparent text-center font-medium tnum outline-none [appearance:textfield] focus-visible:outline-2 focus-visible:outline-ink [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        aria-label="Ilość"
      />
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        className={`${w} inline-flex items-center justify-center rounded-r-full text-ink transition-colors hover:bg-sand disabled:cursor-not-allowed disabled:text-[#b5b2a9] disabled:hover:bg-transparent`}
        aria-label="Zwiększ ilość"
      >
        <PlusIcon size={18} />
      </button>
    </div>
  );
}
