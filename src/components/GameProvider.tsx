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
import { getLocation, locations } from "@/data/locations";
import { player as fallbackPlayer } from "@/data/player";
import { createGuestState, loadGuestState, saveGuestState } from "@/data/guest";
import { REQUIRE_AUTH } from "@/lib/auth-mode";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/client";
import { todayISO, xpToLevel } from "@/lib/progress";
import {
  completeMission as completeMissionRpc,
  loadPurposeState,
  saveOnboarding as persistOnboarding,
  startMission as startMissionRemote,
} from "@/lib/purpose";
import type {
  DailyProgress,
  Goal,
  GoalCategory,
  LifeMission,
  LifeProfile,
  OnboardingInput,
  Profile,
} from "@/types/database";
import type { Location, LocationId, Player, TabId } from "@/types/game";

type Celebration = {
  title: string;
  xp: number;
  coins: number;
} | null;

type SessionUser = { id: string; email?: string };

type GameContextValue = {
  tab: TabId;
  setTab: (tab: TabId) => void;
  location: Location;
  locations: Location[];
  setLocation: (id: LocationId) => void;
  player: Player;
  status: "idle" | "in-progress";
  elapsedSeconds: number;
  celebration: Celebration;
  startMission: () => void;
  completeMission: () => void;
  dismissCelebration: () => void;
  user: SessionUser | null;
  loading: boolean;
  error: string | null;
  needsOnboarding: boolean;
  lifeProfile: LifeProfile | null;
  goals: Goal[];
  todayMissions: LifeMission[];
  daily: DailyProgress | null;
  mainMission: LifeMission | null;
  completingId: string | null;
  startLifeMission: (missionId: string) => Promise<void>;
  completeLifeMission: (missionId: string) => Promise<void>;
  saveOnboarding: (input: OnboardingInput) => Promise<void>;
  signOut: () => Promise<void>;
};

const GameContext = createContext<GameContextValue | null>(null);

const CATEGORY_LOCATION: Record<GoalCategory, LocationId> = {
  career: "university",
  financial: "work",
  physical: "gym",
  mind: "home",
};

function formatElapsed(total: number) {
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  return [hours, minutes, seconds]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
}

function toPlayer(profile: Profile | null): Player {
  const xpState = xpToLevel(profile?.xp ?? 0);
  return {
    ...fallbackPlayer,
    name: (profile?.name || fallbackPlayer.name).toUpperCase(),
    level: xpState.level,
    xp: xpState.xp,
    xpToNext: xpState.xpToNext,
    streak: profile?.streak ?? 0,
    coins: profile?.coins ?? 0,
    gems: fallbackPlayer.gems,
    createdAt: profile?.created_at ?? new Date().toISOString(),
    currentState: fallbackPlayer.currentState,
    futureState: fallbackPlayer.futureState,
    journeyProgress: 0,
  };
}

export function GameProvider({ children }: { children: ReactNode }) {
  const [tab, setTab] = useState<TabId>("home");
  const [locationId, setLocationId] = useState<LocationId>("home");
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loading, setLoading] = useState(() => REQUIRE_AUTH && isSupabaseConfigured());
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<Profile | null>(
    () => (REQUIRE_AUTH ? null : createGuestState().profile),
  );
  const [lifeProfile, setLifeProfile] = useState<LifeProfile | null>(
    () => (REQUIRE_AUTH ? null : createGuestState().lifeProfile),
  );
  const [goals, setGoals] = useState<Goal[]>(
    () => (REQUIRE_AUTH ? [] : createGuestState().goals),
  );
  const [todayMissions, setTodayMissions] = useState<LifeMission[]>(
    () => (REQUIRE_AUTH ? [] : createGuestState().todayMissions),
  );
  const [daily, setDaily] = useState<DailyProgress | null>(
    () => (REQUIRE_AUTH ? null : createGuestState().daily),
  );
  const [status, setStatus] = useState<"idle" | "in-progress">("idle");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [celebration, setCelebration] = useState<Celebration>(null);
  const [completingId, setCompletingId] = useState<string | null>(null);

  const location = getLocation(locationId);
  const player = toPlayer(profile);
  const mainMission =
    todayMissions.find((mission) => mission.is_main) ?? todayMissions[0] ?? null;

  const refresh = useCallback(async (userId: string) => {
    const state = await loadPurposeState(userId);
    setProfile(state.profile);
    setLifeProfile(state.lifeProfile);
    setGoals(state.goals);
    setTodayMissions(state.todayMissions);
    setDaily(state.daily);
  }, []);

  useEffect(() => {
    if (!REQUIRE_AUTH) {
      const guest = loadGuestState();
      queueMicrotask(() => {
        setProfile(guest.profile);
        setLifeProfile(guest.lifeProfile);
        setGoals(guest.goals);
        setTodayMissions(guest.todayMissions);
        setDaily(guest.daily);
      });
      return;
    }

    if (!isSupabaseConfigured()) {
      return;
    }

    const supabase = createClient();
    let active = true;

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user
        ? { id: session.user.id, email: session.user.email }
        : null;
      setUser(nextUser);
      if (!nextUser) {
        setProfile(null);
        setLifeProfile(null);
        setGoals([]);
        setTodayMissions([]);
        setDaily(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      loadPurposeState(nextUser.id)
        .then((state) => {
          if (!active) return;
          setProfile(state.profile);
          setLifeProfile(state.lifeProfile);
          setGoals(state.goals);
          setTodayMissions(state.todayMissions);
          setDaily(state.daily);
          setError(null);
        })
        .catch((err: unknown) => {
          if (!active) return;
          setError(err instanceof Error ? err.message : "Could not load your life data.");
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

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

  const startLifeMission = useCallback(
    async (missionId: string) => {
      const current = todayMissions.find((item) => item.id === missionId);
      if (!current || current.status === "completed") return;
      setLocation(CATEGORY_LOCATION[current.category]);
      setTodayMissions((items) =>
        items.map((item) =>
          item.id === missionId && item.status !== "completed"
            ? { ...item, status: "active" }
            : item,
        ),
      );
      setStatus("in-progress");
      setElapsedSeconds(0);
      if (REQUIRE_AUTH && user) {
        await startMissionRemote(missionId);
      } else if (profile && lifeProfile && daily) {
        saveGuestState({
          profile,
          lifeProfile,
          goals,
          todayMissions: todayMissions.map((item) =>
            item.id === missionId && item.status !== "completed"
              ? { ...item, status: "active" }
              : item,
          ),
          daily,
        });
      }
    },
    [daily, goals, lifeProfile, profile, setLocation, todayMissions, user],
  );

  const completeLifeMission = useCallback(
    async (missionId: string) => {
      const current = todayMissions.find((item) => item.id === missionId);
      if (!current || current.status === "completed" || completingId) return;

      setCompletingId(missionId);
      setError(null);
      try {
        if (!REQUIRE_AUTH || !user) {
          const awardedXp = current.xp;
          const coins = Math.max(10, Math.floor(awardedXp / 4));
          const nextMissions = todayMissions.map((item) =>
            item.id === missionId
              ? {
                  ...item,
                  status: "completed" as const,
                  completed_at: new Date().toISOString(),
                }
              : item,
          );
          const nextProfile = profile
            ? {
                ...profile,
                xp: profile.xp + awardedXp,
                coins: profile.coins + coins,
                updated_at: new Date().toISOString(),
              }
            : profile;
          const nextDaily = daily
            ? {
                ...daily,
                date: todayISO(),
                xp: daily.xp + awardedXp,
                missions_completed: daily.missions_completed + 1,
              }
            : daily;
          setTodayMissions(nextMissions);
          if (nextProfile) setProfile(nextProfile);
          if (nextDaily) setDaily(nextDaily);
          if (nextProfile && lifeProfile && nextDaily) {
            saveGuestState({
              profile: nextProfile,
              lifeProfile,
              goals,
              todayMissions: nextMissions,
              daily: nextDaily,
            });
          }
          setStatus("idle");
          setElapsedSeconds(0);
          setCelebration({
            title: "MISSION COMPLETE",
            xp: awardedXp,
            coins,
          });
          return;
        }

        const result = await completeMissionRpc(missionId);
        const ok = Boolean(result && typeof result === "object" && "ok" in result && result.ok);
        if (!ok) return;
        const awardedXp =
          result && typeof result === "object" && "xp" in result && typeof result.xp === "number"
            ? result.xp
            : current.xp;
        await refresh(user.id);
        setStatus("idle");
        setElapsedSeconds(0);
        setCelebration({
          title: "MISSION COMPLETE",
          xp: awardedXp,
          coins: Math.max(10, Math.floor(awardedXp / 4)),
        });
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Could not complete mission.");
        if (user) await refresh(user.id);
      } finally {
        setCompletingId(null);
      }
    },
    [completingId, daily, goals, lifeProfile, profile, refresh, todayMissions, user],
  );

  const startMission = useCallback(() => {
    if (mainMission) void startLifeMission(mainMission.id);
  }, [mainMission, startLifeMission]);

  const completeMission = useCallback(() => {
    if (mainMission) void completeLifeMission(mainMission.id);
  }, [completeLifeMission, mainMission]);

  const saveOnboarding = useCallback(
    async (input: OnboardingInput) => {
      if (!user) return;
      setError(null);
      try {
        await persistOnboarding(user.id, input);
        await refresh(user.id);
        setTab("missions");
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Could not save your life profile.");
        throw err;
      }
    },
    [refresh, user],
  );

  const signOut = useCallback(async () => {
    if (!isSupabaseConfigured()) return;
    await createClient().auth.signOut();
  }, []);

  const dismissCelebration = useCallback(() => setCelebration(null), []);

  const value = useMemo<GameContextValue>(
    () => ({
      tab,
      setTab,
      location,
      locations,
      setLocation,
      player,
      status,
      elapsedSeconds,
      celebration,
      startMission,
      completeMission,
      dismissCelebration,
      user,
      loading,
      error,
      needsOnboarding: REQUIRE_AUTH ? Boolean(user && !loading && !lifeProfile) : false,
      lifeProfile,
      goals,
      todayMissions,
      daily,
      mainMission,
      completingId,
      startLifeMission,
      completeLifeMission,
      saveOnboarding,
      signOut,
    }),
    [
      tab,
      location,
      player,
      status,
      elapsedSeconds,
      celebration,
      startMission,
      completeMission,
      dismissCelebration,
      setLocation,
      user,
      loading,
      error,
      lifeProfile,
      goals,
      todayMissions,
      daily,
      mainMission,
      completingId,
      startLifeMission,
      completeLifeMission,
      saveOnboarding,
      signOut,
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
