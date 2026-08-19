"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { fourWins as initialFourWins, player as initialPlayer } from "@/data/player";
import { getLocation, locations } from "@/data/locations";
import { missions as initialMissions } from "@/data/missions";
import type {
  FourWin,
  Location,
  LocationId,
  Mission,
  MissionStatus,
  Player,
  TabId,
} from "@/types/game";

type Celebration = {
  title: string;
  xp: number;
  coins: number;
} | null;

type GameContextValue = {
  tab: TabId;
  setTab: (tab: TabId) => void;
  location: Location;
  locations: Location[];
  setLocation: (id: LocationId) => void;
  mission: Mission;
  missions: Mission[];
  player: Player;
  fourWins: FourWin[];
  status: MissionStatus;
  elapsedSeconds: number;
  celebration: Celebration;
  startMission: () => void;
  completeMission: () => void;
  dismissCelebration: () => void;
};

const GameContext = createContext<GameContextValue | null>(null);

function formatElapsed(total: number) {
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  return [hours, minutes, seconds]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
}

export function GameProvider({ children }: { children: ReactNode }) {
  const [tab, setTab] = useState<TabId>("home");
  const [locationId, setLocationId] = useState<LocationId>("home");
  const [missions, setMissions] = useState<Mission[]>(initialMissions);
  const [player, setPlayer] = useState<Player>(initialPlayer);
  const [fourWins, setFourWins] = useState<FourWin[]>(initialFourWins);
  const [status, setStatus] = useState<MissionStatus>("idle");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [celebration, setCelebration] = useState<Celebration>(null);

  const location = getLocation(locationId);
  const mission = missions.find((item) => item.id === location.missionId) ?? missions[1];

  useEffect(() => {
    if (status !== "in-progress") return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((value) => value + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [status]);

  useEffect(() => {
    if (!celebration) return;
    const timer = window.setTimeout(() => setCelebration(null), 2400);
    return () => window.clearTimeout(timer);
  }, [celebration]);

  const setLocation = useCallback((id: LocationId) => {
    setLocationId(id);
    setStatus("idle");
    setElapsedSeconds(0);
  }, []);

  const startMission = useCallback(() => {
    setStatus("in-progress");
  }, []);

  const completeMission = useCallback(() => {
    const current = missions.find((item) => item.id === location.missionId);
    if (!current) return;

    const nextTask = current.tasks[current.progress];
    const nextProgress = Math.min(current.progress + 1, current.target);
    const awardedXp = nextTask?.xp ?? current.xpReward;
    const awardedCoins = current.coinReward;

    setMissions((items) =>
      items.map((item) =>
        item.id === current.id ? { ...item, progress: nextProgress } : item,
      ),
    );

    setPlayer((value) => {
      let xp = value.xp + awardedXp;
      let level = value.level;
      let xpToNext = value.xpToNext;
      while (xp >= xpToNext) {
        xp -= xpToNext;
        level += 1;
        xpToNext = Math.round(xpToNext * 1.15);
      }
      return {
        ...value,
        xp,
        level,
        xpToNext,
        coins: value.coins + awardedCoins,
        journeyProgress: Math.min(100, value.journeyProgress + 3),
      };
    });

    setFourWins((items) =>
      items.map((item) =>
        item.id === location.winCategory && item.current < item.target
          ? { ...item, current: item.current + 1 }
          : item,
      ),
    );

    setStatus("idle");
    setElapsedSeconds(0);
    setCelebration({
      title: "MISSION COMPLETE",
      xp: awardedXp,
      coins: awardedCoins,
    });
  }, [location.missionId, location.winCategory, missions]);

  const dismissCelebration = useCallback(() => setCelebration(null), []);

  const value = useMemo<GameContextValue>(
    () => ({
      tab,
      setTab,
      location,
      locations,
      setLocation,
      mission,
      missions,
      player,
      fourWins,
      status,
      elapsedSeconds,
      celebration,
      startMission,
      completeMission,
      dismissCelebration,
    }),
    [
      tab,
      location,
      mission,
      missions,
      player,
      fourWins,
      status,
      elapsedSeconds,
      celebration,
      setLocation,
      startMission,
      completeMission,
      dismissCelebration,
    ],
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error("useGame must be used inside GameProvider");
  }
  return context;
}

export { formatElapsed };
