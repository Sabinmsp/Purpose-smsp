"use client";

import { useGame } from "@/components/GameProvider";
import type { GoalCategory } from "@/types/database";

const labels: Record<GoalCategory, string> = {
  career: "Career",
  financial: "Money",
  physical: "Physical",
  mind: "Mind",
};

export default function LifeScreen() {
  const { lifeProfile, goals, player } = useGame();

  if (!lifeProfile) return null;

  return (
    <section className="px-4 pb-4">
      <p className="text-[10px] font-semibold tracking-[0.18em] text-zinc-500">LIFE</p>
      <h2 className="mt-1 text-[18px] font-semibold text-white">{player.name}</h2>

      <Card title="CURRENT" body={lifeProfile.current_situation} />
      <div className="flex justify-center py-2 text-zinc-600">↓</div>
      <Card title="DESTINATION" body={lifeProfile.destination} />
      <div className="flex justify-center py-2 text-zinc-600">↓</div>
      <Card title="WHY" body={lifeProfile.purpose} />

      <p className="mt-5 text-[10px] font-semibold tracking-[0.16em] text-zinc-500">GOALS</p>
      <div className="mt-2 space-y-2">
        {goals.map((goal) => (
          <div key={goal.id} className="rounded-2xl bg-[#171a22] p-3">
            <p className="text-[10px] tracking-[0.14em] text-zinc-500">
              {labels[goal.category].toUpperCase()}
            </p>
            <p className="mt-1 text-[14px] font-semibold text-white">{goal.title}</p>
            {goal.target_value ? (
              <p className="mt-1 text-[12px] text-zinc-400">
                {goal.current_value} / {goal.target_value} {goal.unit ?? ""}
              </p>
            ) : null}
          </div>
        ))}
      </div>
    </section>
  );
}

function Card({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-2xl bg-[#171a22] p-4">
      <p className="text-[10px] tracking-[0.16em] text-zinc-500">{title}</p>
      <p className="mt-2 text-[14px] leading-5 text-zinc-100">{body}</p>
    </div>
  );
}
