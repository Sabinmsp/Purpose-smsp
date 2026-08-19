"use client";

import { useGame } from "@/components/GameProvider";

export default function MissionCard() {
  const { location, mainMission, status, startMission, completeMission, completingId } =
    useGame();

  if (!mainMission) {
    return (
      <section className="mx-4 mt-3 rounded-[18px] bg-[#171a22] p-3.5">
        <p className="text-[10px] font-semibold tracking-[0.16em] text-zinc-500">
          CURRENT MISSION
        </p>
        <p className="mt-2 text-[13px] text-zinc-400">Open Missions to see what to do next.</p>
      </section>
    );
  }

  const done = mainMission.status === "completed";

  return (
    <section className="mx-4 mt-3 rounded-[18px] bg-[#171a22] p-3.5">
      <p className="text-[10px] font-semibold tracking-[0.16em] text-zinc-500">
        CURRENT MISSION
      </p>
      <h2 className="mt-1 text-[17px] font-bold text-white">{mainMission.title}</h2>
      <p className="mt-2 text-[13px] font-semibold" style={{ color: location.accent }}>
        +{mainMission.xp} XP
      </p>

      {done ? (
        <p className="mt-3.5 text-center text-[12px] font-bold tracking-[0.12em] text-[#34c759]">
          COMPLETED
        </p>
      ) : status === "idle" && mainMission.status !== "active" ? (
        <button
          type="button"
          onClick={startMission}
          className="mt-3.5 w-full rounded-[12px] py-3 text-[13px] font-bold tracking-[0.12em] text-white"
          style={{ background: location.accent }}
        >
          START MISSION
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
            disabled={completingId === mainMission.id}
            onClick={completeMission}
            className="rounded-[12px] bg-white py-2.5 text-[12px] font-bold tracking-[0.12em] text-[#0b0d12] disabled:opacity-60"
          >
            COMPLETE MISSION
          </button>
        </div>
      )}
    </section>
  );
}
