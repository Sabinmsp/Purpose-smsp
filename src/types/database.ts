export type GoalCategory = "career" | "financial" | "physical" | "mind";
export type LifeMissionStatus = "pending" | "active" | "completed";

export type Profile = {
  id: string;
  name: string;
  xp: number;
  coins: number;
  streak: number;
  last_active_date: string | null;
  created_at: string;
  updated_at: string;
};

export type LifeProfile = {
  user_id: string;
  current_situation: string;
  destination: string;
  purpose: string;
  updated_at: string;
};

export type Goal = {
  id: string;
  user_id: string;
  category: GoalCategory;
  title: string;
  current_value: number;
  target_value: number | null;
  unit: string | null;
  deadline: string | null;
  created_at: string;
  updated_at: string;
};

export type LifeMission = {
  id: string;
  user_id: string;
  title: string;
  description: string;
  category: GoalCategory;
  xp: number;
  status: LifeMissionStatus;
  is_main: boolean;
  mission_date: string;
  completed_at: string | null;
  created_at: string;
};

export type DailyProgress = {
  user_id: string;
  date: string;
  xp: number;
  missions_completed: number;
  missions_total: number;
};

export type OnboardingInput = {
  name: string;
  currentSituation: string;
  destination: string;
  purpose: string;
  career: string;
  financial: string;
  physical: string;
  mind: string;
  financialTarget?: number;
};

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Partial<Profile> & { id: string };
        Update: Partial<Profile>;
        Relationships: [];
      };
      life_profiles: {
        Row: LifeProfile;
        Insert: Partial<LifeProfile> & { user_id: string };
        Update: Partial<LifeProfile>;
        Relationships: [];
      };
      goals: {
        Row: Goal;
        Insert: Partial<Goal> & { user_id: string; category: GoalCategory; title: string };
        Update: Partial<Goal>;
        Relationships: [];
      };
      missions: {
        Row: LifeMission;
        Insert: Partial<LifeMission> & {
          user_id: string;
          title: string;
          category: GoalCategory;
        };
        Update: Partial<LifeMission>;
        Relationships: [];
      };
      daily_progress: {
        Row: DailyProgress;
        Insert: DailyProgress;
        Update: Partial<DailyProgress>;
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      complete_mission: {
        Args: { p_mission_id: string };
        Returns: { ok: boolean; reason?: string; xp?: number; mission_id?: string };
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
