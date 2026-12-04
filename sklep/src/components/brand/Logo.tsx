import { LOGO_BOX, SYMBOL_BOX, SYMBOL_FAN, SYMBOL_STEM, WORDMARK } from "./logo-paths";

type Tone = "light" | "dark";

/** Kolory znaku: na jasnym tle grafit + szałwia, na ciemnym tle ciepła biel + rozjaśniona szałwia. */
const TONES: Record<Tone, { ink: string; fan: string }> = {
  light: { ink: "#252525", fan: "#718B76" },
  dark: { ink: "#F8F7F3", fan: "#93AB98" },
};

/** Logo poziome (symbol + logotyp). Wektor – ostre na ekranach Retina w każdym rozmiarze. */
export function Logo({ tone = "light", className = "h-7 w-auto", title = "Kadr" }: { tone?: Tone; className?: string; title?: string | null }) {
  const c = TONES[tone];
  return (
    <svg
      viewBox={`0 0 ${LOGO_BOX.width} ${LOGO_BOX.height}`}
      className={className}
      role={title ? "img" : undefined}
      aria-label={title ?? undefined}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <path fill={c.ink} d={SYMBOL_STEM} />
      <path fill={c.fan} d={SYMBOL_FAN} />
      <path fill={c.ink} d={WORDMARK} />
    </svg>
  );
}

/** Sam symbol (np. elementy dekoracyjne, ikona). */
export function LogoSymbol({ tone = "light", className = "h-6 w-auto" }: { tone?: Tone; className?: string }) {
  const c = TONES[tone];
  return (
    <svg viewBox={`0 0 ${SYMBOL_BOX.width} ${SYMBOL_BOX.height}`} className={className} aria-hidden="true" focusable="false">
      <path fill={c.ink} d={SYMBOL_STEM} />
      <path fill={c.fan} d={SYMBOL_FAN} />
    </svg>
  );
}
