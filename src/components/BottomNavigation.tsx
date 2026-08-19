"use client";

import { useGame } from "@/components/GameProvider";
import type { TabId } from "@/types/game";

const tabs: { id: TabId; label: string; icon: "home" | "world" | "missions" | "journey" | "profile" }[] = [
  { id: "home", label: "HOME", icon: "home" },
  { id: "world", label: "WORLD", icon: "world" },
  { id: "missions", label: "MISSIONS", icon: "missions" },
  { id: "journey", label: "JOURNEY", icon: "journey" },
  { id: "profile", label: "PROFILE", icon: "profile" },
];

export default function BottomNavigation() {
  const { tab, setTab, location } = useGame();

  return (
    <nav className="mt-auto shrink-0 border-t border-white/6 bg-[#12141b] px-1 pb-4 pt-1.5">
      <div className="grid grid-cols-5">
        {tabs.map((item) => {
          const active = tab === item.id;
          const color = active ? location.accent : "#7d8393";
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className="flex flex-col items-center gap-0.5 py-1 text-[9px] font-semibold tracking-[0.08em]"
              style={{ color }}
            >
              <TabIcon name={item.icon} />
              {item.label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

function TabIcon({
  name,
}: {
  name: "home" | "world" | "missions" | "journey" | "profile";
}) {
  const common = {
    width: 20,
    height: 20,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
  };

  if (name === "home") {
    return (
      <svg {...common}>
        <path d="M4 10.5L12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1v-9.5Z" />
      </svg>
    );
  }
  if (name === "world") {
    return (
      <svg {...common}>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c2.5 3 3.8 6 3.8 9s-1.3 6-3.8 9c-2.5-3-3.8-6-3.8-9s1.3-6 3.8-9Z" />
      </svg>
    );
  }
  if (name === "missions") {
    return (
      <svg {...common}>
        <path d="M8 5h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z" />
        <path d="M8 5V4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1" />
        <path d="M10 11h6M10 15h6" />
      </svg>
    );
  }
  if (name === "journey") {
    return (
      <svg {...common}>
        <path d="M5 19V10M10 19V5M15 19v-7M20 19V8" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <circle cx="12" cy="8" r="3.2" />
      <path d="M5.5 19.2c.8-3.2 3.3-5 6.5-5s5.7 1.8 6.5 5" />
    </svg>
  );
}
