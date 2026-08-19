"use client";

import { useGame } from "@/components/GameProvider";

export default function FourWins() {
  const { fourWins } = useGame();

  return (
    <section className="mx-4 mt-3 mb-1 grid grid-cols-4 gap-2">
      {fourWins.map((win) => {
        const percent = Math.round((win.current / win.target) * 100);
        return (
          <div key={win.id} className="px-0.5 py-1 text-center">
            <div className="text-[16px] leading-none">{win.icon}</div>
            <p className="mt-1 text-[10px] font-medium text-zinc-400">{win.label}</p>
            <p className="text-[12px] font-semibold text-zinc-100">
              {win.current} / {win.target}
            </p>
            <div className="mx-auto mt-1.5 h-[5px] w-full max-w-[48px] overflow-hidden rounded-full bg-[#2a3140]">
              <div
                className="h-full rounded-full"
                style={{ width: `${percent}%`, background: win.bar }}
              />
            </div>
          </div>
        );
      })}
    </section>
  );
}
