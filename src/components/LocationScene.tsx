"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { formatElapsed, useGame } from "@/components/GameProvider";

const PhaserGame = dynamic(() => import("@/game/PhaserGame"), {
  ssr: false,
});

export default function LocationScene() {
  const { location, status, elapsedSeconds } = useGame();
  const badgeTime =
    status === "in-progress" ? formatElapsed(elapsedSeconds) : location.mockDuration;

  return (
    <section className="px-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-[12px] font-semibold tracking-[0.08em] text-zinc-200">
          <span className="mr-1">{location.icon}</span>
          {location.name.toUpperCase()} • {location.mockTime}
        </p>
        <span
          className="rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-[0.04em]"
          style={{
            color: location.accent,
            background: location.accentSoft,
          }}
        >
          {location.category} • {location.activity} • {badgeTime}
        </span>
      </div>

      <div className="relative h-[min(34vh,240px)] min-h-[176px] overflow-hidden rounded-[18px] bg-black">
        <Image
          src={location.image}
          alt={`${location.name} pixel scene`}
          fill
          priority
          sizes="430px"
          className="object-cover object-[center_62%]"
        />
        <PhaserGame working={status === "in-progress"} />
      </div>
    </section>
  );
}
