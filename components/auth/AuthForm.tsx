"use client";

import { FormEvent, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { VestiaryLogo } from "@/components/brand/VestiaryLogo";
import { formatAuthError } from "@/lib/auth-error";
import { ensureSessionAfterSignUp } from "@/lib/ensure-session";
import { saveProfile } from "@/lib/save-profile";
import { supabase } from "@/lib/supabase";
import { uploadAvatar } from "@/lib/upload-avatar";

export type AuthMode = "login" | "register";

export function AuthForm() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleAvatarChange(file: File | null) {
    setAvatarFile(file);
    if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    setAvatarPreview(file ? URL.createObjectURL(file) : null);
  }

  function resetRegisterFields() {
    setDisplayName("");
    setBio("");
    handleAvatarChange(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const isLogin = mode === "login";

    try {
      if (isLogin) {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) throw signInError;
        router.push("/success");
        router.refresh();
        return;
      }

      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
      });
      if (signUpError) throw signUpError;
      if (!data.user) throw new Error("Sign up failed. Please try again.");

      await ensureSessionAfterSignUp(email, password, data.session);

      let avatarUrl: string | null = null;
      if (avatarFile) {
        avatarUrl = await uploadAvatar(data.user.id, avatarFile);
      }

      await saveProfile(data.user.id, {
        display_name: displayName.trim() || email.split("@")[0],
        bio: bio.trim() || null,
        avatar_url: avatarUrl,
      });

      router.push("/success");
      router.refresh();
    } catch (err) {
      setError(formatAuthError(err));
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
            resetRegisterFields();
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

        {!isLogin && (
          <>
            <div>
              <label
                htmlFor="displayName"
                className="mb-1.5 block font-body text-xs font-medium text-cyber-navy/60"
              >
                Display name
              </label>
              <input
                id="displayName"
                name="displayName"
                type="text"
                disabled={loading}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Your name"
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="bio"
                className="mb-1.5 block font-body text-xs font-medium text-cyber-navy/60"
              >
                Bio
              </label>
              <textarea
                id="bio"
                name="bio"
                rows={3}
                disabled={loading}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="A line about your style…"
                className={`${inputClass} resize-none`}
              />
            </div>

            <div>
              <span className="mb-1.5 block font-body text-xs font-medium text-cyber-navy/60">
                Avatar
              </span>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => fileInputRef.current?.click()}
                  className={[
                    "relative flex h-20 w-20 shrink-0 items-center justify-center",
                    "border-[3px] border-cyber-navy bg-brand-green/10",
                    "font-pixel text-[8px] uppercase text-cyber-navy/50",
                    "hover:bg-brand-green/20 disabled:opacity-60",
                  ].join(" ")}
                >
                  {avatarPreview ? (
                    <Image
                      src={avatarPreview}
                      alt="Avatar preview"
                      fill
                      className="object-cover"
                      unoptimized
                    />
                  ) : (
                    "Upload"
                  )}
                </button>
                <div className="font-body text-xs text-cyber-navy/60">
                  <p>Optional profile photo</p>
                  <p className="mt-1">JPEG, PNG, or WebP</p>
                  {avatarFile && (
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => handleAvatarChange(null)}
                      className="mt-2 font-semibold text-brand-green hover:underline"
                    >
                      Remove
                    </button>
                  )}
                </div>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                disabled={loading}
                onChange={(e) =>
                  handleAvatarChange(e.target.files?.[0] ?? null)
                }
              />
            </div>
          </>
        )}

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
