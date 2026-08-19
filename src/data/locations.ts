import type { Location } from "@/types/game";

export const locations: Location[] = [
  {
    id: "home",
    name: "Home",
    meaning: "Life + Recovery",
    icon: "🏠",
    image: "/assets/locations/home.png",
    activity: "Cooking",
    activityLabel: "Cooking",
    category: "LIFE",
    mockTime: "9:15 PM",
    mockDuration: "24m",
    missionId: "live-with-discipline",
    accent: "#34c759",
    accentSoft: "rgba(52, 199, 89, 0.16)",
    winCategory: "purpose",
    activities: ["Cooking", "Laundry", "Shower", "Sleep"],
  },
  {
    id: "university",
    name: "University",
    meaning: "Learning + Future Building",
    icon: "🎓",
    image: "/assets/locations/university.png",
    activity: "Focused",
    activityLabel: "Focused",
    category: "CAREER",
    mockTime: "11:48 PM",
    mockDuration: "52m",
    missionId: "build-careeros",
    accent: "#6d7cff",
    accentSoft: "rgba(109, 124, 255, 0.16)",
    winCategory: "mental",
    activities: ["Coding", "AI Projects", "Assignments", "Study", "Job Applications"],
  },
  {
    id: "gym",
    name: "Gym",
    meaning: "Physical",
    icon: "💪",
    image: "/assets/locations/gym.png",
    activity: "Workout",
    activityLabel: "Workout",
    category: "PHYSICAL",
    mockTime: "6:30 PM",
    mockDuration: "61m",
    missionId: "push-day",
    accent: "#ff7a45",
    accentSoft: "rgba(255, 122, 69, 0.16)",
    winCategory: "physical",
    activities: ["Workout", "Strength", "Cardio", "Stretch"],
  },
  {
    id: "work",
    name: "Pizza Shop",
    meaning: "Income + Responsibility",
    icon: "🍕",
    image: "/assets/locations/work.png",
    activity: "Shift",
    activityLabel: "Shift",
    category: "FINANCIAL",
    mockTime: "8:15 PM",
    mockDuration: "3h 24m",
    missionId: "complete-shift",
    accent: "#ff5c4d",
    accentSoft: "rgba(255, 92, 77, 0.16)",
    winCategory: "financial",
    activities: ["Prepare", "Cook", "Serve", "Clean"],
  },
];

export function getLocation(id: Location["id"]) {
  const location = locations.find((item) => item.id === id);
  if (!location) {
    throw new Error(`Unknown location: ${id}`);
  }
  return location;
}
