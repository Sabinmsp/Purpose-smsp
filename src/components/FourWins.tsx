"use client";

import { useGame } from "@/components/GameProvider";
import type { GoalCategory } from "@/types/database";

const meta: Record<GoalCategory, { icon: string; bar: string; label: string }> = {
  career: { icon: "🧠", bar: "#4ade80", label: "Career" },
  physical: { icon: "❤️", bar: "#f87171", label: "Physical" },
  mind: { icon: "🌱", bar: "#f5c542", label: "Mind" },
  financial: { icon: "💰", bar: "#fb923c", label: "Money" },
};

const order: GoalCategory[] = ["career", "physical", "mind", "financial"];

export default function FourWins() {
  const { goals, todayMissions } = useGame();

  return (
    <section className="mx-4 mt-3 mb-1 grid grid-cols-4 gap-2">
      {order.map((category) => {
        const goal = goals.find((item) => item.category === category);
        const mission = todayMissions.find((item) => item.category === category);
        const done = mission?.status === "completed";
        const info = meta[category];
        const current = goal?.target_value
          ? Number(goal.current_value)
          : done
            ? 1
            : 0;
        const target = goal?.target_value ? Number(goal.target_value) : 1;
        const percent = Math.min(100, Math.round((current / Math.max(target, 1)) * 100));
        return (
          <div key={category} className="px-0.5 py-1 text-center">
            <div className="text-[16px] leading-none">{info.icon}</div>
            <p className="mt-1 text-[10px] font-medium text-zinc-400">{info.label}</p>
            <div className="mx-auto mt-1.5 h-[5px] w-full max-w-[48px] overflow-hidden rounded-full bg-[#2a3140]">
              <div
                className="h-full rounded-full"
                style={{ width: `${percent}%`, background: info.bar }}
              />
            </div>
          </div>
        );
      })}
    </section>
  );
}
