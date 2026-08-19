"use client";

import BottomNavigation from "@/components/BottomNavigation";
import FourWins from "@/components/FourWins";
import Header from "@/components/Header";
import LifeScreen from "@/components/LifeScreen";
import LocationScene from "@/components/LocationScene";
import MissionCard from "@/components/MissionCard";
import MissionsScreen from "@/components/MissionsScreen";
import PhoneFrame, { HomeIndicator, StatusBar } from "@/components/PhoneFrame";
import { useGame } from "@/components/GameProvider";

export default function GameShell() {
  const { tab, loading, celebration, dismissCelebration } = useGame();

  return (
    <PhoneFrame>
      <div className="relative flex h-full flex-col bg-[#101218]">
        <StatusBar />
        <Header />

        <main className="min-h-0 flex-1 overflow-y-auto pb-2">
          {loading ? (
            <p className="px-5 pt-[max(70px,9cqh)] text-[13px] text-zinc-400">Loading your life...</p>
          ) : (
            <>
              {tab === "home" ? (
                <>
                  <LocationScene />
                  <MissionCard />
                  <FourWins />
                </>
              ) : null}
              {tab === "missions" ? <MissionsScreen /> : null}
              {tab === "life" ? <LifeScreen /> : null}
            </>
          )}
        </main>

        {!loading ? <BottomNavigation /> : null}
        <HomeIndicator />

        {celebration ? (
          <button
            type="button"
            onClick={dismissCelebration}
            className="absolute inset-0 z-30 flex items-center justify-center bg-black/60 px-8"
          >
            <div className="w-full rounded-2xl border border-amber-300/30 bg-[#16141c] px-6 py-8 text-center shadow-2xl">
              <p className="text-[11px] tracking-[0.22em] text-amber-200">
                {celebration.title}
              </p>
              <p className="mt-3 text-[22px] font-semibold text-white">
                +{celebration.xp} XP
              </p>
              <p className="mt-1 text-[16px] text-amber-300">
                +{celebration.coins} Coins
              </p>
            </div>
          </button>
        ) : null}
      </div>
    </PhoneFrame>
  );
}
