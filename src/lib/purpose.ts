import { createClient } from "@/lib/supabase/client";
import { todayISO, yesterdayISO } from "@/lib/progress";
import type {
  DailyProgress,
  Goal,
  GoalCategory,
  LifeMission,
  LifeProfile,
  OnboardingInput,
  Profile,
} from "@/types/database";

const CATEGORY_XP: Record<GoalCategory, number> = {
  career: 60,
  financial: 40,
  physical: 40,
  mind: 50,
};

function supabase() {
  return createClient();
}

export async function getSessionUser() {
  const { data } = await supabase().auth.getUser();
  return data.user ?? null;
}

export async function fetchProfile(userId: string) {
  const { data, error } = await supabase()
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw error;
  return data as Profile | null;
}

export async function fetchLifeProfile(userId: string) {
  const { data, error } = await supabase()
    .from("life_profiles")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  return data as LifeProfile | null;
}

export async function fetchGoals(userId: string) {
  const { data, error } = await supabase()
    .from("goals")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data ?? []) as Goal[];
}

export async function fetchTodayMissions(userId: string, date = todayISO()) {
  const { data, error } = await supabase()
    .from("missions")
    .select("*")
    .eq("user_id", userId)
    .eq("mission_date", date)
    .order("is_main", { ascending: false });
  if (error) throw error;
  return (data ?? []) as LifeMission[];
}

export async function fetchDailyProgress(userId: string, date = todayISO()) {
  const { data, error } = await supabase()
    .from("daily_progress")
    .select("*")
    .eq("user_id", userId)
    .eq("date", date)
    .maybeSingle();
  if (error) throw error;
  return data as DailyProgress | null;
}

export async function touchStreak(profile: Profile) {
  const today = todayISO();
  if (profile.last_active_date === today) return profile;

  let streak = 1;
  if (profile.last_active_date === yesterdayISO()) {
    streak = profile.streak + 1;
  }

  const { data, error } = await supabase()
    .from("profiles")
    .update({
      streak,
      last_active_date: today,
      updated_at: new Date().toISOString(),
    })
    .eq("id", profile.id)
    .select("*")
    .single();
  if (error) throw error;
  return data as Profile;
}

function missionsFromGoals(userId: string, date: string, goals: Goal[]): Omit<
  LifeMission,
  "id" | "completed_at" | "created_at"
>[] {
  const mainCategory = goals.some((goal) => goal.category === "career")
    ? "career"
    : goals[0]?.category;

  return goals.map((goal) => {
    const isMain = goal.category === mainCategory;
    const xp = isMain ? 100 : CATEGORY_XP[goal.category];
    return {
      user_id: userId,
      title: goal.title,
      description: `Move ${goal.category} forward today.`,
      category: goal.category,
      xp,
      status: "pending" as const,
      is_main: isMain,
      mission_date: date,
    };
  });
}

export async function ensureTodayMissions(userId: string, goals: Goal[]) {
  const date = todayISO();
  const existing = await fetchTodayMissions(userId, date);
  if (existing.length > 0) {
    await supabase().from("daily_progress").upsert(
      {
        user_id: userId,
        date,
        xp: 0,
        missions_completed: existing.filter((item) => item.status === "completed").length,
        missions_total: existing.length,
      },
      { onConflict: "user_id,date", ignoreDuplicates: true },
    );
    return existing;
  }

  if (goals.length === 0) return [];

  const rows = missionsFromGoals(userId, date, goals);
  const { data, error } = await supabase().from("missions").insert(rows).select("*");

  if (error) {
    return fetchTodayMissions(userId, date);
  }

  const created = (data ?? []) as LifeMission[];
  await supabase().from("daily_progress").upsert(
    {
      user_id: userId,
      date,
      xp: 0,
      missions_completed: 0,
      missions_total: created.length,
    },
    { onConflict: "user_id,date" },
  );

  return created;
}

export async function saveOnboarding(userId: string, input: OnboardingInput) {
  const now = new Date().toISOString();
  const deadline = new Date();
  deadline.setDate(deadline.getDate() + 90);
  const deadlineISO = todayISO(deadline);

  const { error: nameError } = await supabase()
    .from("profiles")
    .update({ name: input.name, updated_at: now })
    .eq("id", userId);
  if (nameError) throw nameError;

  const { error: lifeError } = await supabase().from("life_profiles").upsert({
    user_id: userId,
    current_situation: input.currentSituation,
    destination: input.destination,
    purpose: input.purpose,
    updated_at: now,
  });
  if (lifeError) throw lifeError;

  const goalRows = [
    { category: "career" as const, title: input.career, target_value: null, unit: null },
    {
      category: "financial" as const,
      title: input.financial,
      target_value: input.financialTarget ?? null,
      unit: input.financialTarget ? "USD" : null,
    },
    { category: "physical" as const, title: input.physical, target_value: null, unit: null },
    { category: "mind" as const, title: input.mind, target_value: null, unit: null },
  ].map((goal) => ({
    user_id: userId,
    category: goal.category,
    title: goal.title,
    current_value: 0,
    target_value: goal.target_value,
    unit: goal.unit,
    deadline: deadlineISO,
    updated_at: now,
  }));

  const { data: existingGoals } = await supabase()
    .from("goals")
    .select("id")
    .eq("user_id", userId);

  if (!existingGoals?.length) {
    const { error: goalError } = await supabase().from("goals").insert(goalRows);
    if (goalError) throw goalError;
  }

  const goals = await fetchGoals(userId);
  const missions = await ensureTodayMissions(userId, goals);
  return { goals, missions };
}

export async function updateLifeProfile(
  userId: string,
  patch: Pick<LifeProfile, "current_situation" | "destination" | "purpose">,
) {
  const { data, error } = await supabase()
    .from("life_profiles")
    .upsert({
      user_id: userId,
      ...patch,
      updated_at: new Date().toISOString(),
    })
    .select("*")
    .single();
  if (error) throw error;
  return data as LifeProfile;
}

export async function updateGoalProgress(goalId: string, currentValue: number) {
  const { data, error } = await supabase()
    .from("goals")
    .update({ current_value: currentValue, updated_at: new Date().toISOString() })
    .eq("id", goalId)
    .select("*")
    .single();
  if (error) throw error;
  return data as Goal;
}

export async function startMission(missionId: string) {
  const { data, error } = await supabase()
    .from("missions")
    .update({ status: "active" })
    .eq("id", missionId)
    .neq("status", "completed")
    .select("*")
    .maybeSingle();
  if (error) throw error;
  return data as LifeMission | null;
}

export async function completeMission(missionId: string) {
  const { data, error } = await supabase().rpc("complete_mission", {
    p_mission_id: missionId,
  });
  if (error) throw error;
  return data as { ok?: boolean; reason?: string; xp?: number; mission_id?: string };
}

export async function loadPurposeState(userId: string) {
  let profile = await fetchProfile(userId);
  if (!profile) {
    const { data, error } = await supabase()
      .from("profiles")
      .insert({ id: userId, name: "Player" })
      .select("*")
      .single();
    if (error) throw error;
    profile = data as Profile;
  }

  profile = await touchStreak(profile);
  const lifeProfile = await fetchLifeProfile(userId);
  const goals = await fetchGoals(userId);
  const todayMissions = lifeProfile
    ? await ensureTodayMissions(userId, goals)
    : await fetchTodayMissions(userId);
  const daily = await fetchDailyProgress(userId);

  return { profile, lifeProfile, goals, todayMissions, daily };
}
