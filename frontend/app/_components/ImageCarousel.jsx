"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default function ImageCarousel({
  slides = [],
  ariaLabel = "Galeri foto berita",
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartX = useRef(null);

  if (slides.length === 0) return null;

  const total = slides.length;
  const hasMultiple = total > 1;
  const activeSlide = slides[activeIndex];

  function goTo(index) {
    setActiveIndex(((index % total) + total) % total);
  }

  function handleTouchStart(event) {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  }

  function handleTouchEnd(event) {
    if (touchStartX.current === null || !hasMultiple) return;
    const endX = event.changedTouches[0]?.clientX ?? touchStartX.current;
    const deltaX = endX - touchStartX.current;
    touchStartX.current = null;

    if (Math.abs(deltaX) > 40) {
      goTo(deltaX < 0 ? activeIndex + 1 : activeIndex - 1);
    }
  }

  function handleKeyDown(event) {
    if (!hasMultiple) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(activeIndex - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(activeIndex + 1);
    }
  }

  return (
    <figure className="mb-10">
      <div
        className="relative overflow-hidden rounded-[28px] bg-gray-100 shadow-lg outline-none focus-visible:ring-2 focus-visible:ring-[#246b45] focus-visible:ring-offset-2"
        tabIndex={hasMultiple ? 0 : undefined}
        onKeyDown={handleKeyDown}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        aria-roledescription={hasMultiple ? "carousel" : undefined}
        aria-label={hasMultiple ? ariaLabel : undefined}
      >
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${activeIndex * 100}%)` }}
        >
          {slides.map((slide, index) => (
            <div
              key={`${slide.src}-${index}`}
              className="relative h-[280px] w-full shrink-0 sm:h-[420px]"
            >
              <Image
                src={slide.src}
                alt={slide.alt}
                fill
                priority={index === 0}
                sizes="(max-width: 768px) 100vw, 768px"
                unoptimized
                className={slide.fit || "object-cover"}
              />
            </div>
          ))}
        </div>

        {hasMultiple && (
          <>
            <span className="pointer-events-none absolute right-4 top-4 rounded-full bg-black/55 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">
              {activeIndex + 1} / {total}
            </span>

            <button
              type="button"
              onClick={() => goTo(activeIndex - 1)}
              aria-label="Foto sebelumnya"
              className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-[#1d5138] shadow-md transition hover:scale-105 hover:bg-white sm:left-4 sm:h-11 sm:w-11"
            >
              <ChevronLeft size={22} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => goTo(activeIndex + 1)}
              aria-label="Foto berikutnya"
              className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-[#1d5138] shadow-md transition hover:scale-105 hover:bg-white sm:right-4 sm:h-11 sm:w-11"
            >
              <ChevronRight size={22} aria-hidden="true" />
            </button>

            <div className="absolute inset-x-0 bottom-4 flex justify-center gap-2">
              {slides.map((_, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => goTo(index)}
                  aria-label={`Lihat foto ${index + 1}`}
                  aria-current={index === activeIndex ? "true" : undefined}
                  className={`h-2.5 rounded-full transition-all ${
                    index === activeIndex
                      ? "w-7 bg-white shadow"
                      : "w-2.5 bg-white/60 hover:bg-white/85"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {activeSlide?.caption && (
        <figcaption className="mt-3 text-center text-sm text-gray-500">
          {activeSlide.caption}
        </figcaption>
      )}
    </figure>
  );
}
