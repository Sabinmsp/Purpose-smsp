"use client";

import { type ReactNode } from "react";
import { useGame } from "@/components/GameProvider";

export default function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <div className="iphone-stage">
      <div className="iphone-17" aria-label="iPhone 17 Pro Max">
        <span className="iphone-btn iphone-btn-action" />
        <span className="iphone-btn iphone-btn-vol-up" />
        <span className="iphone-btn iphone-btn-vol-down" />
        <span className="iphone-btn iphone-btn-power" />
        <span className="iphone-btn iphone-btn-camera" />

        <div className="iphone-17-screen">{children}</div>
      </div>
    </div>
  );
}

function toPhoneClock(mockTime: string) {
  return mockTime.replace(/\s*(AM|PM)$/i, "").trim();
}

export function StatusBar() {
  const { location, player } = useGame();

  return (
    <div className="iphone-status">
      <div className="iphone-status-left">
        <p className="iphone-status-time">{toPhoneClock(location.mockTime)}</p>
        <span className="iphone-status-level">LV {player.level}</span>
      </div>
      <div className="iphone-island" aria-hidden="true">
        <span className="iphone-island-camera" />
        <span className="iphone-island-sensor" />
      </div>
      <div className="iphone-status-icons">
        <SignalIcon />
        <WifiIcon />
        <BatteryIcon />
      </div>
    </div>
  );
}

export function HomeIndicator() {
  return <div className="iphone-home-indicator" aria-hidden="true" />;
}

function SignalIcon() {
  return (
    <svg width="17" height="12" viewBox="0 0 17 12" fill="currentColor">
      <rect x="0" y="7.5" width="3" height="4.5" rx="0.7" />
      <rect x="4.5" y="5" width="3" height="7" rx="0.7" />
      <rect x="9" y="2.5" width="3" height="9.5" rx="0.7" />
      <rect x="13.5" y="0" width="3" height="12" rx="0.7" />
    </svg>
  );
}

function WifiIcon() {
  return (
    <svg width="16" height="12" viewBox="0 0 16 12" fill="none">
      <path
        d="M1.2 4.2C4.6 1.2 11.4 1.2 14.8 4.2"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M3.6 6.6C5.8 4.7 10.2 4.7 12.4 6.6"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M6.2 9C7.3 8 8.7 8 9.8 9"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="8" cy="11" r="1.1" fill="currentColor" />
    </svg>
  );
}

function BatteryIcon() {
  return (
    <svg width="27" height="13" viewBox="0 0 27 13" fill="none">
      <rect
        x="0.6"
        y="0.6"
        width="23"
        height="11.8"
        rx="2.6"
        stroke="currentColor"
        strokeOpacity="0.45"
        strokeWidth="1.2"
      />
      <rect x="2.2" y="2.2" width="19.6" height="8.6" rx="1.4" fill="currentColor" />
      <path
        d="M25.2 4.4C25.9 4.7 26.4 5.4 26.4 6.5C26.4 7.6 25.9 8.3 25.2 8.6V4.4Z"
        fill="currentColor"
        fillOpacity="0.45"
      />
    </svg>
  );
}
