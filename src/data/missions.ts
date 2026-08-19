import type { Mission } from "@/types/game";

export const missions: Mission[] = [
  {
    id: "live-with-discipline",
    locationId: "home",
    title: "Live With Discipline",
    description: "Complete 4 daily life tasks",
    progress: 2,
    target: 4,
    xpReward: 80,
    coinReward: 30,
    tasks: [
      { id: "cook", label: "Cook a healthy meal", xp: 80 },
      { id: "laundry", label: "Do laundry", xp: 80 },
      { id: "shower", label: "Take a shower", xp: 80 },
      { id: "sleep", label: "Sleep on time", xp: 80 },
    ],
  },
  {
    id: "build-careeros",
    locationId: "university",
    title: "Build CareerOS",
    description: "Build job matching functionality",
    progress: 3,
    target: 5,
    xpReward: 120,
    coinReward: 50,
    tasks: [
      { id: "research", label: "Research and plan", xp: 100 },
      { id: "feature", label: "Build feature", xp: 120 },
      { id: "ai", label: "AI integration", xp: 120 },
      { id: "testing", label: "Testing", xp: 80 },
      { id: "deploy", label: "Deploy", xp: 100 },
    ],
  },
  {
    id: "push-day",
    locationId: "gym",
    title: "Push Day",
    description: "Complete 5 push-day movements",
    progress: 3,
    target: 5,
    xpReward: 100,
    coinReward: 40,
    tasks: [
      { id: "warmup", label: "Warm up", xp: 50 },
      { id: "chest", label: "Chest", xp: 100 },
      { id: "shoulders", label: "Shoulders", xp: 100 },
      { id: "triceps", label: "Triceps", xp: 80 },
      { id: "stretch", label: "Stretch", xp: 50 },
    ],
  },
  {
    id: "complete-shift",
    locationId: "work",
    title: "Complete Shift",
    description: "Finish the pizza shop shift",
    progress: 3,
    target: 5,
    xpReward: 90,
    coinReward: 70,
    tasks: [
      { id: "prep", label: "Prep ingredients", xp: 60 },
      { id: "pizzas", label: "Make pizzas", xp: 120 },
      { id: "serve", label: "Serve customers", xp: 80 },
      { id: "clean", label: "Clean station", xp: 70 },
      { id: "finish", label: "Finish shift", xp: 90 },
    ],
  },
];

export function getMission(id: string) {
  const mission = missions.find((item) => item.id === id);
  if (!mission) {
    throw new Error(`Unknown mission: ${id}`);
  }
  return mission;
}
