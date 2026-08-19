"use client";

import { useGame } from "@/components/GameProvider";
import { useClock } from "@/hooks/useClock";
import { dayNumber } from "@/lib/progress";

export default function MissionsScreen() {
  const {
    lifeProfile,
    todayMissions,
    daily,
    player,
    startLifeMission,
    completeLifeMission,
    completingId,
  } = useGame();
  const { time } = useClock();

  const main = todayMissions.find((mission) => mission.is_main) ?? todayMissions[0];
  const sides = todayMissions.filter((mission) => mission.id !== main?.id);
  const completed = todayMissions.filter((mission) => mission.status === "completed").length;
  const total = todayMissions.length;
  const xp = daily?.xp ?? 0;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
  const day = dayNumber(player.createdAt);
  const destinationLines = (lifeProfile?.destination ?? "")
    .split(/[•,\n]/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 4);

  return (
    <section className="px-4 pb-4">
      <div className="flex items-center justify-between text-[11px] text-zinc-500">
        <span>{time}</span>
        <span>DAY {String(day).padStart(2, "0")}</span>
      </div>

      <p className="mt-4 text-center text-[10px] font-semibold tracking-[0.22em] text-zinc-500">
        PURPOSE
      </p>
      <h2 className="mt-1 text-center text-[13px] font-semibold tracking-[0.08em] text-white">
        YOUR LIFE IS HAPPENING NOW
      </h2>

      <div className="mt-4 rounded-[18px] bg-[#171a22] p-4">
        <p className="text-[10px] font-semibold tracking-[0.16em] text-zinc-500">DESTINATION</p>
        <div className="mt-2 space-y-1">
          {destinationLines.length > 0 ? (
            destinationLines.map((line) => (
              <p key={line} className="text-[15px] font-semibold text-white">
                {line}
              </p>
            ))
          ) : (
            <p className="text-[14px] text-zinc-400">Set your destination in Life.</p>
          )}
        </div>
        <p className="mt-3 text-[11px] text-zinc-500">
          Today {completed} / {total || 0} missions · {xp} XP
        </p>
        <div className="mt-2 h-[6px] overflow-hidden rounded-full bg-[#2a3140]">
          <div
            className="h-full rounded-full bg-[#34c759] transition-all duration-500"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>

      <p className="mt-5 text-[10px] font-semibold tracking-[0.16em] text-zinc-500">
        TODAY&apos;S MISSION
      </p>

      {main ? (
        <div className="mt-2 rounded-[18px] border border-[#34c759]/30 bg-[#171a22] p-4">
          <p className="text-[10px] font-semibold tracking-[0.16em] text-[#34c759]">
            ★ MAIN MISSION
          </p>
          <h3 className="mt-2 text-[18px] font-bold text-white">{main.title}</h3>
          <p className="mt-1 text-[13px] font-semibold text-[#34c759]">+{main.xp} XP</p>
          {main.status === "completed" ? (
            <p className="mt-4 text-[12px] font-bold tracking-[0.12em] text-[#34c759]">
              COMPLETED
            </p>
          ) : main.status === "active" ? (
            <button
              type="button"
              disabled={completingId === main.id}
              onClick={() => void completeLifeMission(main.id)}
              className="mt-4 w-full rounded-xl bg-white py-3 text-[13px] font-bold tracking-[0.12em] text-[#0b0d12] disabled:opacity-60"
            >
              COMPLETE MISSION
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void startLifeMission(main.id)}
              className="mt-4 w-full rounded-xl bg-[#34c759] py-3 text-[13px] font-bold tracking-[0.12em] text-white"
            >
              START MISSION
            </button>
          )}
        </div>
      ) : (
        <p className="mt-3 text-[13px] text-zinc-500">No missions yet. Finish Life setup.</p>
      )}

      <p className="mt-5 text-[10px] font-semibold tracking-[0.16em] text-zinc-500">
        SIDE MISSIONS
      </p>
      <div className="mt-2 space-y-2">
        {sides.map((mission) => {
          const done = mission.status === "completed";
          return (
            <button
              key={mission.id}
              type="button"
              disabled={done || completingId === mission.id}
              onClick={() =>
                void (mission.status === "pending"
                  ? startLifeMission(mission.id)
                  : completeLifeMission(mission.id))
              }
              className={`flex w-full items-center justify-between rounded-2xl bg-[#171a22] px-3 py-3 text-left transition ${
                done ? "opacity-70" : ""
              }`}
            >
              <span className="flex min-w-0 items-center gap-2 text-[13px] text-zinc-200">
                <span className={done ? "text-[#34c759]" : "text-zinc-500"}>
                  {done ? "✓" : "○"}
                </span>
                <span className={`truncate ${done ? "line-through text-zinc-500" : ""}`}>
                  {mission.title}
                </span>
              </span>
              <span className="shrink-0 text-[12px] font-semibold text-[#34c759]">
                +{mission.xp} XP
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-5">
        <div className="flex items-center justify-between text-[12px] text-zinc-400">
          <span>
            {completed} / {total} Missions
          </span>
          <span>{xp} XP</span>
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#2a3140]">
          <div
            className="h-full rounded-full bg-[#34c759] transition-all duration-500"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>
    </section>
  );
}
