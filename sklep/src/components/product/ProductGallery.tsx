"use client";

import { useState } from "react";
import type { ProductImage } from "@/data/products";
import { ProductPhoto } from "./ProductPhoto";

/** Galeria: duże zdjęcie i miniatury (przyciski). Strzałki ←/→ przełączają ujęcia. */
export function ProductGallery({ images, productName }: { images: ProductImage[]; productName: string }) {
  const [index, setIndex] = useState(0);
  const current = images[index];

  return (
    <div
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") setIndex((i) => (i + 1) % images.length);
        if (e.key === "ArrowLeft") setIndex((i) => (i - 1 + images.length) % images.length);
      }}
    >
      <div className="plate aspect-[4/3]">
        <ProductPhoto key={index} image={current} sizes="(min-width: 1024px) 56vw, 100vw" eager={index === 0} padding="p-[10%]" className="[animation:beam_400ms_var(--ease-out)_both]" />
      </div>
      {images.length > 1 && (
        <ul className="mt-3 grid grid-cols-3 gap-3 sm:mt-4 sm:gap-4" aria-label={`Zdjęcia: ${productName}`}>
          {images.map((image, i) => (
            <li key={i}>
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Pokaż zdjęcie ${i + 1} z ${images.length}: ${image.alt}`}
                aria-current={i === index ? "true" : undefined}
                className={`plate block aspect-[4/3] w-full outline-offset-2 transition-[box-shadow,opacity] duration-200 ${
                  i === index ? "shadow-[inset_0_0_0_2px_var(--color-ink)]" : "opacity-75 hover:opacity-100"
                }`}
              >
                <ProductPhoto image={image} sizes="20vw" padding="p-[12%]" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
