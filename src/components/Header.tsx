"use client";

import Image from "next/image";
import { useGame } from "@/components/GameProvider";

export default function Header() {
  const { player } = useGame();
  const xpPercent = Math.min(100, Math.round((player.xp / player.xpToNext) * 100));

  return (
    <header className="shrink-0 px-4 pb-3 pt-[max(54px,6.8cqh)]">
      <div className="flex items-center gap-3">
        <Image
          src={player.avatar}
          alt={`${player.name} avatar`}
          width={48}
          height={48}
          className="h-12 w-12 rounded-[12px] object-cover"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h1 className="text-[16px] font-bold tracking-[0.12em] text-white">
              {player.name}
            </h1>
            <span className="text-[12px] font-semibold text-[#ff9f1c]">
              LV {player.level}
            </span>
          </div>
          <div className="mt-1.5 flex items-center gap-2">
            <div className="h-[7px] min-w-0 flex-1 overflow-hidden rounded-full bg-[#2a3140]">
              <div
                className="h-full rounded-full bg-[#3b82f6]"
                style={{ width: `${xpPercent}%` }}
              />
            </div>
            <span className="shrink-0 text-[11px] font-medium text-zinc-400">
              {player.xp} / {player.xpToNext} XP
            </span>
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-4 text-[13px] font-semibold text-zinc-100">
        <span className="flex items-center gap-1.5">
          <span className="text-[15px]">🔥</span>
          {player.streak}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="text-[15px]">🪙</span>
          {player.coins.toLocaleString()}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="text-[15px]">💎</span>
          {player.gems}
        </span>
      </div>
    </header>
  );
}
