export type LocationId = "home" | "university" | "gym" | "work";
export type TabId = "home" | "world" | "missions" | "journey" | "profile";
export type WinCategory = "mental" | "physical" | "purpose" | "financial";
export type MissionStatus = "idle" | "in-progress";

export type Location = {
  id: LocationId;
  name: string;
  meaning: string;
  icon: string;
  image: string;
  activity: string;
  activityLabel: string;
  category: string;
  mockTime: string;
  mockDuration: string;
  missionId: string;
  accent: string;
  accentSoft: string;
  winCategory: WinCategory;
  activities: string[];
};

export type MissionTask = {
  id: string;
  label: string;
  xp: number;
};

export type Mission = {
  id: string;
  locationId: LocationId;
  title: string;
  description: string;
  progress: number;
  target: number;
  xpReward: number;
  coinReward: number;
  tasks: MissionTask[];
};

export type Player = {
  name: string;
  level: number;
  xp: number;
  xpToNext: number;
  streak: number;
  coins: number;
  gems: number;
  avatar: string;
  currentState: string;
  futureState: string;
  journeyProgress: number;
};

export type FourWin = {
  id: WinCategory;
  label: string;
  icon: string;
  current: number;
  target: number;
  bar: string;
};
