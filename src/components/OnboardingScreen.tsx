"use client";

import { useState } from "react";
import { useGame } from "@/components/GameProvider";

const fields = [
  {
    key: "currentSituation" as const,
    label: "CURRENT SITUATION",
    placeholder: "Where are you right now?",
  },
  {
    key: "destination" as const,
    label: "DESTINATION",
    placeholder: "What are you trying to become?",
  },
  {
    key: "purpose" as const,
    label: "WHY",
    placeholder: "Why does this matter?",
  },
];

export default function OnboardingScreen() {
  const { player, saveOnboarding, error } = useGame();
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    name: player.name === "Player" ? "" : player.name,
    currentSituation: "",
    destination: "",
    purpose: "",
    career: "",
    financial: "",
    physical: "",
    mind: "",
  });

  function update(key: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit() {
    setBusy(true);
    try {
      await saveOnboarding({
        ...form,
        name: form.name || "Player",
      });
    } catch {
      // Error text comes from GameProvider.
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="px-5 pb-6 pt-[max(58px,7cqh)]">
      <p className="text-[10px] font-semibold tracking-[0.18em] text-zinc-500">PURPOSE</p>
      <h1 className="mt-2 text-[22px] font-bold text-white">Set your life direction</h1>
      <p className="mt-1 text-[13px] text-zinc-400">Four answers. Then today&apos;s missions.</p>

      <label className="mt-5 block text-[10px] font-semibold tracking-[0.16em] text-zinc-500">
        NAME
      </label>
      <input
        value={form.name}
        onChange={(event) => update("name", event.target.value)}
        placeholder="Your name"
        className="mt-1 w-full rounded-xl border border-white/10 bg-[#171a22] px-3 py-3 text-[14px] text-white outline-none"
      />

      {fields.map((field) => (
        <div key={field.key} className="mt-4">
          <label className="text-[10px] font-semibold tracking-[0.16em] text-zinc-500">
            {field.label}
          </label>
          <textarea
            value={form[field.key]}
            onChange={(event) => update(field.key, event.target.value)}
            placeholder={field.placeholder}
            rows={3}
            className="mt-1 w-full resize-none rounded-xl border border-white/10 bg-[#171a22] px-3 py-3 text-[14px] text-white outline-none"
          />
        </div>
      ))}

      <p className="mt-5 text-[10px] font-semibold tracking-[0.16em] text-zinc-500">
        90-DAY TARGETS
      </p>
      <GoalField label="Career" value={form.career} onChange={(value) => update("career", value)} />
      <GoalField
        label="Money"
        value={form.financial}
        onChange={(value) => update("financial", value)}
      />
      <GoalField
        label="Physical"
        value={form.physical}
        onChange={(value) => update("physical", value)}
      />
      <GoalField label="Mind" value={form.mind} onChange={(value) => update("mind", value)} />

      {error ? <p className="mt-3 text-[12px] text-rose-300">{error}</p> : null}

      <button
        type="button"
        disabled={
          busy ||
          !form.currentSituation ||
          !form.destination ||
          !form.purpose ||
          !form.career ||
          !form.financial ||
          !form.physical ||
          !form.mind
        }
        onClick={() => void submit()}
        className="mt-5 w-full rounded-xl bg-[#34c759] py-3 text-[13px] font-bold tracking-[0.12em] text-white disabled:opacity-50"
      >
        BEGIN
      </button>
    </section>
  );
}

function GoalField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="mt-2">
      <p className="text-[12px] text-zinc-400">{label}</p>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={`${label} target`}
        className="mt-1 w-full rounded-xl border border-white/10 bg-[#171a22] px-3 py-2.5 text-[13px] text-white outline-none"
      />
    </div>
  );
}
