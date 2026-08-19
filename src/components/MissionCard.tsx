"use client";

import { useGame } from "@/components/GameProvider";

export default function MissionCard() {
  const { location, mission, status, startMission, completeMission } = useGame();
  const percent = Math.round((mission.progress / mission.target) * 100);

  return (
    <section className="mx-4 mt-3 rounded-[18px] bg-[#171a22] p-3.5">
      <p className="text-[10px] font-semibold tracking-[0.16em] text-zinc-500">
        CURRENT MISSION
      </p>
      <h2 className="mt-1 text-[17px] font-bold text-white">{mission.title}</h2>
      <div className="mt-1 flex items-center justify-between gap-2 text-[12px] text-zinc-400">
        <span>{mission.description}</span>
        <span className="font-semibold text-zinc-300">
          {mission.progress} / {mission.target}
        </span>
      </div>

      <div className="mt-2.5 h-[6px] overflow-hidden rounded-full bg-[#2a3140]">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${percent}%`, background: location.accent }}
        />
      </div>

      <ul className="mt-3 space-y-2">
        {mission.tasks.map((task, index) => {
          const done = index < mission.progress;
          return (
            <li key={task.id} className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] border"
                  style={
                    done
                      ? {
                          background: location.accent,
                          borderColor: location.accent,
                          color: "#0b0d12",
                        }
                      : { borderColor: "#4b5563", color: "transparent" }
                  }
                >
                  {done ? (
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                      <path
                        d="M2 5.2L4.1 7.2L8 2.8"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : null}
                </span>
                <span
                  className={`truncate text-[13px] ${done ? "text-zinc-300" : "text-zinc-500"}`}
                >
                  {task.label}
                </span>
              </div>
              {done ? (
                <span
                  className="shrink-0 text-[12px] font-semibold"
                  style={{ color: location.accent }}
                >
                  +{task.xp} XP
                </span>
              ) : null}
            </li>
          );
        })}
      </ul>

      {status === "idle" ? (
        <button
          type="button"
          onClick={startMission}
          className="mt-3.5 w-full rounded-[12px] py-3 text-[13px] font-bold tracking-[0.12em] text-white"
          style={{ background: location.accent }}
        >
          CONTINUE MISSION
        </button>
      ) : (
        <div className="mt-3.5 grid grid-cols-1 gap-2">
          <div
            className="rounded-[12px] border py-2.5 text-center text-[12px] font-bold tracking-[0.12em]"
            style={{ borderColor: location.accent, color: location.accent }}
          >
            MISSION IN PROGRESS
          </div>
          <button
            type="button"
            onClick={completeMission}
            className="rounded-[12px] bg-white py-2.5 text-[12px] font-bold tracking-[0.12em] text-[#0b0d12]"
          >
            COMPLETE MISSION
          </button>
        </div>
      )}
    </section>
  );
}
