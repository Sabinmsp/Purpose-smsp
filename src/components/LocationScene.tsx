"use client";

import Image from "next/image";
import { useGame } from "@/components/GameProvider";

export default function LocationScene() {
  const { location, locations, setLocation } = useGame();

  return (
    <section className="px-4">
      <div className="relative h-[min(36vh,250px)] min-h-[180px] overflow-hidden rounded-[18px] bg-black">
        <Image
          src={location.image}
          alt={`${location.name} pixel scene`}
          fill
          priority
          sizes="430px"
          className="object-cover object-[center_62%]"
        />
        <p className="absolute left-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-[11px] font-semibold text-white">
          {location.icon} {location.name}
        </p>
      </div>

      <div className="mt-2 flex justify-between gap-1">
        {locations.map((item) => {
          const selected = item.id === location.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setLocation(item.id)}
              className="flex h-9 w-9 items-center justify-center rounded-full text-[16px]"
              style={{
                background: selected ? item.accentSoft : "transparent",
                boxShadow: selected ? `0 0 0 1px ${item.accent}` : "none",
              }}
              aria-label={item.name}
            >
              {item.icon}
            </button>
          );
        })}
      </div>
    </section>
  );
}
