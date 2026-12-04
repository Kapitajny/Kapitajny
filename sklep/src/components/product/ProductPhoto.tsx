import Image from "next/image";
import type { ProductImage } from "@/data/products";

/**
 * Zdjęcie produktu na planszy w kolorze tła marki. Pliki z przezroczystym tłem „stoją” na planszy;
 * `zoom` pokazuje powiększony fragment tego samego zdjęcia (ujęcie szczegółu w galerii).
 * Rodzic musi nadać wymiary (np. `aspect-[4/3]`).
 */
export function ProductPhoto({
  image,
  sizes,
  eager,
  padding = "p-[9%]",
  className = "",
}: {
  image: ProductImage;
  sizes: string;
  /** Zdjęcie widoczne od razu po wejściu – ładowane bez opóźnienia (LCP). */
  eager?: boolean;
  padding?: string;
  className?: string;
}) {
  return (
    <div className={`relative h-full w-full overflow-hidden ${className}`}>
      <div className={`absolute inset-0 ${image.zoom ? "" : padding}`}>
        <div className="relative h-full w-full" style={image.zoom ? { transform: `scale(${image.zoom.scale})`, transformOrigin: image.zoom.origin } : undefined}>
          <Image
            src={image.src}
            alt={image.alt}
            fill
            sizes={sizes}
            quality={85}
            loading={eager ? "eager" : undefined}
            fetchPriority={eager ? "high" : undefined}
            className="object-contain"
          />
        </div>
      </div>
    </div>
  );
}
