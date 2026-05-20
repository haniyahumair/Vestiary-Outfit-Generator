"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { VestiaryLogo } from "@/components/brand/VestiaryLogo";
import { supabase } from "@/lib/supabase";

export type AuthMode = "login" | "register";

export function AuthForm() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    const isLogin = mode === "login";

    try {
      if (isLogin) {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) throw signInError;
        router.push("/");
        router.refresh();
        return;
      }

      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
      });
      if (signUpError) throw signUpError;

      // Profile row is created by DB trigger; upsert when session exists immediately
      if (data.user && data.session) {
        const { error: profileError } = await supabase.from("profiles").upsert(
          { id: data.user.id, email: data.user.email ?? email },
          { onConflict: "id" },
        );
        if (profileError) throw profileError;
      }

      if (data.session) {
        router.push("/");
        router.refresh();
      } else {
        setMessage("Check your email to confirm your account, then log in.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  const isLogin = mode === "login";

  return (
    <div className="relative z-10 w-full max-w-md px-5">
      <div className="flex justify-center py-2">
        <VestiaryLogo variant="jacket" size="auth" priority />
      </div>

      <header className="mt-2 text-center">
        <p className="font-body text-sm text-cyber-navy/70">
          {isLogin ? "Log in to your wardrobe" : "Create your account"}
        </p>
      </header>

      <div
        className="mt-8 flex border-[3px] border-cyber-navy bg-white"
        role="tablist"
        aria-label="Authentication mode"
      >
        <button
          type="button"
          role="tab"
          aria-selected={isLogin}
          onClick={() => {
            setMode("login");
            setError(null);
            setMessage(null);
          }}
          className={[
            "flex-1 border-r-[3px] border-cyber-navy py-3 font-pixel text-xs font-bold uppercase tracking-wide transition-colors sm:text-sm",
            isLogin
              ? "bg-brand-blue text-white"
              : "bg-white text-cyber-navy hover:bg-brand-green/15",
          ].join(" ")}
        >
          Login
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={!isLogin}
          onClick={() => {
            setMode("register");
            setError(null);
            setMessage(null);
          }}
          className={[
            "flex-1 py-3 font-pixel text-xs font-bold uppercase tracking-wide transition-colors sm:text-sm",
            !isLogin
              ? "bg-brand-blue text-white"
              : "bg-white text-cyber-navy hover:bg-brand-green/15",
          ].join(" ")}
        >
          Register
        </button>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-4 border-[2px] border-cyber-navy bg-red-50 px-3 py-2 font-body text-xs text-red-700"
        >
          {error}
        </p>
      )}
      {message && (
        <p
          role="status"
          className="mt-4 border-[2px] border-cyber-navy bg-brand-green/15 px-3 py-2 font-body text-xs text-cyber-navy"
        >
          {message}
        </p>
      )}

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <div>
          <label
            htmlFor="email"
            className="mb-1.5 block font-body text-xs font-medium text-cyber-navy/60"
          >
            Email
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            disabled={loading}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className={inputClass}
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="mb-1.5 block font-body text-xs font-medium text-cyber-navy/60"
          >
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete={isLogin ? "current-password" : "new-password"}
            required
            minLength={6}
            disabled={loading}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className={inputClass}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className={[
            "w-full border-[3px] border-cyber-navy bg-brand-blue py-3.5",
            "font-pixel text-sm font-bold uppercase tracking-wide text-white",
            "pixel-btn-shadow transition-colors hover:bg-brand-blue/90",
            "disabled:cursor-not-allowed disabled:opacity-60",
            "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-green",
          ].join(" ")}
        >
          {loading ? "Please wait…" : isLogin ? "Log in" : "Register"}
        </button>
      </form>

      <p className="mt-6 text-center font-body text-xs text-cyber-navy/60">
        {isLogin ? (
          <>
            Don&apos;t have an account?{" "}
            <button
              type="button"
              onClick={() => setMode("register")}
              className="font-semibold text-brand-green underline-offset-2 hover:underline"
            >
              Register
            </button>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <button
              type="button"
              onClick={() => setMode("login")}
              className="font-semibold text-brand-green underline-offset-2 hover:underline"
            >
              Log in
            </button>
          </>
        )}
      </p>
    </div>
  );
}

const inputClass = [
  "w-full border-[3px] border-cyber-navy bg-white px-4 py-3",
  "font-body text-sm text-cyber-navy placeholder:text-cyber-navy/35",
  "outline-none transition-shadow disabled:opacity-60",
  "focus:shadow-[0_0_0_2px_var(--color-brand-green)]",
].join(" ");
