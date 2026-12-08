"use client";

import Image from "next/image";
import { useState } from "react";
import type { SanityImage } from "@/lib/types";
import { urlFor } from "@/sanity/lib/image";

export function PhotoGallery({
  photos,
  name,
}: {
  photos: SanityImage[];
  name: string;
}) {
  const [active, setActive] = useState(0);
  return (
    <div className="relative">
      <div
        className="flex snap-x snap-mandatory overflow-x-auto"
        onScroll={(e) => {
          const el = e.currentTarget;
          setActive(Math.round(el.scrollLeft / el.clientWidth));
        }}
      >
        {photos.map((photo, i) => (
          <Image
            key={i}
            src={urlFor(photo).width(900).height(1000).fit("crop").url()}
            alt={`${name} — photo ${i + 1}`}
            width={900}
            height={1000}
            priority={i === 0}
            className="w-full flex-shrink-0 snap-center object-cover motion-safe:animate-fade-in"
          />
        ))}
      </div>
      {photos.length > 1 && (
        <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5">
          {photos.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 w-1.5 rounded-full transition-all duration-300 ${i === active ? "scale-110 bg-ivory" : "bg-ivory/50"}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
