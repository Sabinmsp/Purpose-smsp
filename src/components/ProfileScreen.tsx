"use client";

import Image from "next/image";
import { useGame } from "@/components/GameProvider";

export default function ProfileScreen() {
  const { player, location } = useGame();

  return (
    <section className="px-4 pb-4">
      <p className="text-[10px] font-semibold tracking-[0.18em] text-zinc-500">
        PROFILE
      </p>
      <div className="mt-4 flex items-center gap-3">
        <Image
          src={player.avatar}
          alt={`${player.name} avatar`}
          width={64}
          height={64}
          className="h-16 w-16 rounded-[14px] object-cover"
        />
        <div>
          <h2 className="text-[20px] font-semibold tracking-[0.14em] text-white">
            {player.name}
          </h2>
          <p className="text-[12px] text-zinc-400">
            Level {player.level} · {location.name}
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2">
        <Stat label="XP" value={`${player.xp} / ${player.xpToNext}`} />
        <Stat label="Streak" value={`${player.streak} days`} />
        <Stat label="Coins" value={player.coins.toLocaleString()} />
        <Stat label="Gems" value={String(player.gems)} />
      </div>

      <div className="mt-4 rounded-2xl border border-white/8 bg-[#12141c] p-4">
        <p className="text-[10px] tracking-[0.16em] text-zinc-500">PATH</p>
        <p className="mt-2 text-[13px] text-zinc-200">
          {player.currentState} → {player.futureState}
        </p>
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-white/8 bg-[#12141c] p-3">
      <p className="text-[10px] tracking-[0.14em] text-zinc-500">{label}</p>
      <p className="mt-1 text-[14px] font-semibold text-white">{value}</p>
    </div>
  );
}
