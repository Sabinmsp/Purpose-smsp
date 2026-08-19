"use client";

import { useState } from "react";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/client";

export default function AuthScreen() {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  if (!isSupabaseConfigured()) {
    return (
      <section className="px-5 pt-[max(58px,7cqh)]">
        <p className="text-[10px] font-semibold tracking-[0.18em] text-zinc-500">PURPOSE</p>
        <h1 className="mt-2 text-[22px] font-bold text-white">Add Supabase to continue</h1>
        <p className="mt-2 text-[13px] leading-5 text-zinc-400">
          Copy <code className="text-zinc-200">.env.example</code> to{" "}
          <code className="text-zinc-200">.env.local</code>, paste your project URL and anon key,
          run <code className="text-zinc-200">supabase/schema.sql</code>, then restart the app.
        </p>
      </section>
    );
  }

  async function submitPassword() {
    setBusy(true);
    setMessage("");
    try {
      const supabase = createClient();
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
        });
        if (error) throw error;
        setMessage("Account created. If email confirmation is on, check your inbox.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not sign in.");
    } finally {
      setBusy(false);
    }
  }

  async function sendMagicLink() {
    setBusy(true);
    setMessage("");
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      });
      if (error) throw error;
      setMessage("Magic link sent. Check your email.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not send link.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="px-5 pt-[max(58px,7cqh)]">
      <p className="text-[10px] font-semibold tracking-[0.18em] text-zinc-500">PURPOSE</p>
      <h1 className="mt-2 text-[22px] font-bold text-white">Your life is happening now</h1>
      <p className="mt-1 text-[13px] text-zinc-400">
        Sign in to keep your missions, XP, and destination.
      </p>

      <form
        className="mt-6 space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          void submitPassword();
        }}
      >
        <input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Email"
          className="w-full rounded-xl border border-white/10 bg-[#171a22] px-3 py-3 text-[14px] text-white outline-none"
        />
        <input
          type="password"
          required
          minLength={6}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Password"
          className="w-full rounded-xl border border-white/10 bg-[#171a22] px-3 py-3 text-[14px] text-white outline-none"
        />
        <button
          type="submit"
          disabled={busy}
          className="w-full rounded-xl bg-[#34c759] py-3 text-[13px] font-bold tracking-[0.12em] text-white disabled:opacity-60"
        >
          {mode === "signin" ? "SIGN IN" : "CREATE ACCOUNT"}
        </button>
      </form>

      <button
        type="button"
        disabled={busy || !email}
        onClick={() => void sendMagicLink()}
        className="mt-2 w-full rounded-xl border border-white/10 py-3 text-[12px] font-semibold tracking-[0.1em] text-zinc-300 disabled:opacity-60"
      >
        EMAIL MAGIC LINK
      </button>

      <button
        type="button"
        onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
        className="mt-4 w-full text-[12px] text-zinc-500"
      >
        {mode === "signin" ? "Need an account? Create one" : "Already have an account? Sign in"}
      </button>

      {message ? <p className="mt-3 text-[12px] text-amber-200">{message}</p> : null}
    </section>
  );
}
