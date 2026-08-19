import { todayISO, totalXpForLevel } from "@/lib/progress";
import type { DailyProgress, Goal, LifeMission, LifeProfile, Profile } from "@/types/database";

const GUEST_ID = "guest-local";

export type GuestState = {
  profile: Profile;
  lifeProfile: LifeProfile;
  goals: Goal[];
  todayMissions: LifeMission[];
  daily: DailyProgress;
};

export function createGuestState(): GuestState {
  const now = new Date().toISOString();
  const date = todayISO();
  const created = new Date();
  created.setDate(created.getDate() - 6);

  const profile: Profile = {
    id: GUEST_ID,
    name: "SABIN",
    xp: totalXpForLevel(7, 320),
    coins: 1250,
    streak: 6,
    last_active_date: date,
    created_at: created.toISOString(),
    updated_at: now,
  };

  const lifeProfile: LifeProfile = {
    user_id: GUEST_ID,
    current_situation:
      "Studying AI, working part-time, limited savings and trying to break into software/AI.",
    destination: "AI Engineer • Financial Freedom • Strong Body • Meaningful Life",
    purpose: "Build a life I am proud of, help my family, and use technology to help people.",
    updated_at: now,
  };

  const goals: Goal[] = [
    {
      id: "goal-career",
      user_id: GUEST_ID,
      category: "career",
      title: "Get an AI/software role",
      current_value: 0,
      target_value: 1,
      unit: "offer",
      deadline: null,
      created_at: now,
      updated_at: now,
    },
    {
      id: "goal-financial",
      user_id: GUEST_ID,
      category: "financial",
      title: "Build $7,000 savings",
      current_value: 0,
      target_value: 7000,
      unit: "USD",
      deadline: null,
      created_at: now,
      updated_at: now,
    },
    {
      id: "goal-physical",
      user_id: GUEST_ID,
      category: "physical",
      title: "Train consistently",
      current_value: 0,
      target_value: 90,
      unit: "sessions",
      deadline: null,
      created_at: now,
      updated_at: now,
    },
    {
      id: "goal-mind",
      user_id: GUEST_ID,
      category: "mind",
      title: "Build Purpose MVP",
      current_value: 1,
      target_value: 1,
      unit: "mvp",
      deadline: null,
      created_at: now,
      updated_at: now,
    },
  ];

  const todayMissions: LifeMission[] = [
    {
      id: "mission-main",
      user_id: GUEST_ID,
      title: "Build database persistence",
      description: "Save life state so progress survives refresh.",
      category: "mind",
      xp: 100,
      status: "pending",
      is_main: true,
      mission_date: date,
      completed_at: null,
      created_at: now,
    },
    {
      id: "mission-gym",
      user_id: GUEST_ID,
      title: "Train at gym",
      description: "Physical work today.",
      category: "physical",
      xp: 40,
      status: "pending",
      is_main: false,
      mission_date: date,
      completed_at: null,
      created_at: now,
    },
    {
      id: "mission-jobs",
      user_id: GUEST_ID,
      title: "Apply to 3 AI jobs",
      description: "Career action today.",
      category: "career",
      xp: 60,
      status: "pending",
      is_main: false,
      mission_date: date,
      completed_at: null,
      created_at: now,
    },
    {
      id: "mission-study",
      user_id: GUEST_ID,
      title: "Study AI for 60 min",
      description: "Mind action today.",
      category: "mind",
      xp: 50,
      status: "pending",
      is_main: false,
      mission_date: date,
      completed_at: null,
      created_at: now,
    },
    {
      id: "mission-money",
      user_id: GUEST_ID,
      title: "Save / earn money",
      description: "Financial action today.",
      category: "financial",
      xp: 40,
      status: "pending",
      is_main: false,
      mission_date: date,
      completed_at: null,
      created_at: now,
    },
  ];

  const daily: DailyProgress = {
    user_id: GUEST_ID,
    date,
    xp: 0,
    missions_completed: 0,
    missions_total: todayMissions.length,
  };

  return { profile, lifeProfile, goals, todayMissions, daily };
}

const STORAGE_KEY = "purpose-guest-v1";

export function loadGuestState(): GuestState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createGuestState();
    const parsed = JSON.parse(raw) as GuestState;
    if (parsed.daily?.date !== todayISO()) {
      const fresh = createGuestState();
      fresh.profile = {
        ...parsed.profile,
        last_active_date: todayISO(),
        streak: parsed.profile.streak,
      };
      return fresh;
    }
    return parsed;
  } catch {
    return createGuestState();
  }
}

export function saveGuestState(state: GuestState) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}
