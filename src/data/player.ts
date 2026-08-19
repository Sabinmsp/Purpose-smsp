import type { FourWin, Player } from "@/types/game";

export const player: Player = {
  name: "SABIN",
  level: 7,
  xp: 320,
  xpToNext: 700,
  streak: 6,
  coins: 1250,
  gems: 0,
  avatar: "/assets/character/sabin.png",
  createdAt: new Date().toISOString(),
  currentState: "Student / Current Work",
  futureState: "AI Engineer",
  journeyProgress: 38,
};

export const fourWins: FourWin[] = [
  { id: "mental", label: "Mental", icon: "🧠", current: 2, target: 3, bar: "#4ade80" },
  { id: "physical", label: "Physical", icon: "❤️", current: 1, target: 2, bar: "#f87171" },
  { id: "purpose", label: "Purpose", icon: "🌱", current: 1, target: 1, bar: "#f5c542" },
  { id: "financial", label: "Financial", icon: "💰", current: 2, target: 3, bar: "#fb923c" },
];
