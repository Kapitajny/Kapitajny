import Image from "next/image";
import { getProduct } from "@/data/products";

/**
 * Scena z hero: rzutnik (zdjęcie produktu) wyświetla na ścianie kadr z okularami AI.
 * Snop światła ma kształt wachlarza z logo. Całość jest dekoracją – opis dla czytników w `aria-label`.
 */
export function HeroScene() {
  const projector = getProduct("rzutnik-wideo")!.images[0];
  const glasses = getProduct("okulary-ai")!.images[0];
  return (
    <div className="scene" role="img" aria-label="Rzutnik wideo wyświetla na ścianie obraz okularów AI">
      <div className="scene-floor" />
      <div className="scene-beam beam-in" />
      <div className="scene-frame">
        <div className="scene-frame-photo">
          <Image src={glasses.src} alt="" fill sizes="(min-width: 768px) 40vw, 80vw" className="object-contain" loading="eager" fetchPriority="high" />
        </div>
      </div>
      <div className="scene-projector">
        <Image src={projector.src} alt="" fill sizes="(min-width: 768px) 26vw, 52vw" className="object-contain" loading="eager" fetchPriority="high" />
      </div>
      <div className="scene-glow beam-in" />
    </div>
  );
}
