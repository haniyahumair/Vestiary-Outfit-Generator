"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ProfileCard } from "@/components/profile/ProfileCard";
import { ToggleSwitch } from "@/components/profile/ToggleSwitch";
import { formatAuthError } from "@/lib/auth-error";
import { saveProfile } from "@/lib/save-profile";
import { supabase } from "@/lib/supabase";

type Profile = {
  display_name: string | null;
  bio: string | null;
  avatar_url: string | null;
};

const STATS = [
  { value: 12, label: "Items" },
  { value: 5, label: "Outfits" },
  { value: 8, label: "AI Picks" },
] as const;

function PersonIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden
    >
      <circle cx="12" cy="8" r="4" />
      <path d="M4 20c0-4 4-6 8-6s8 2 8 6" />
    </svg>
  );
}

function GearIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden
    >
      <circle cx="12" cy="12" r="3" />
      <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
    </svg>
  );
}

function LogOutIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

export function ProfilePage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [privateCloset, setPrivateCloset] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        router.replace("/login");
        return;
      }

      setUserId(user.id);

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("display_name, bio, avatar_url")
        .eq("id", user.id)
        .maybeSingle();

      if (profileError) {
        setError(profileError.message);
      } else if (profile) {
        const p = profile as Profile;
        setDisplayName(p.display_name ?? "");
        setBio(p.bio ?? "");
        setAvatarUrl(p.avatar_url);
      } else {
        setDisplayName(user.email?.split("@")[0] ?? "User");
      }

      setLoading(false);
    }

    load();
  }, [router]);

  async function handleSave() {
    if (!userId) return;
    setSaving(true);
    setError(null);
    setSaveMessage(null);

    try {
      await saveProfile(userId, {
        display_name: displayName.trim() || "User",
        bio: bio.trim() || null,
        avatar_url: avatarUrl,
      });
      setSaveMessage("Changes saved!");
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.replace("/login");
    router.refresh();
  }

  if (loading) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-studio-white">
        <p className="font-body text-sm text-cyber-navy/60">Loading profile…</p>
      </main>
    );
  }

  return (
    <main className="relative min-h-dvh bg-studio-white pb-24">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-gradient-to-b from-brand-green/20 to-transparent"
        aria-hidden
      />

      <div className="relative z-10 mx-auto max-w-lg px-5 pt-10">
        {/* Profile header */}
        <header className="flex flex-col items-center text-center">
          <div className="relative h-28 w-28 overflow-hidden rounded-full border-[3px] border-cyber-navy bg-white shadow-[4px_4px_0_0_#1E293B]">
            {avatarUrl ? (
              <Image
                src={avatarUrl}
                alt=""
                fill
                className="object-cover"
                unoptimized
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-brand-green">
                <PersonIcon className="h-14 w-14" />
              </div>
            )}
          </div>
          <h1 className="mt-4 font-pixel text-xl text-cyber-navy">
            {displayName || "User"}
          </h1>
          <p className="mt-1 font-body text-sm text-cyber-navy/60">
            {bio || "Fashion enthusiast"}
          </p>
        </header>

        {/* Stats */}
        <ProfileCard className="mt-8">
          <div className="grid grid-cols-3 divide-x-[2px] divide-cyber-navy/15">
            {STATS.map((stat) => (
              <div key={stat.label} className="px-2 text-center first:pl-0 last:pr-0">
                <p className="font-pixel text-2xl text-brand-green">{stat.value}</p>
                <p className="mt-1 font-body text-xs text-cyber-navy/55">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </ProfileCard>

        {/* Edit profile */}
        <ProfileCard className="mt-5">
          <div className="mb-4 flex items-center gap-2">
            <PersonIcon className="h-5 w-5 text-brand-green" />
            <h2 className="font-pixel text-sm text-cyber-navy">Edit Profile</h2>
          </div>

          <label
            htmlFor="profile-name"
            className="font-body text-[10px] font-semibold uppercase tracking-wider text-cyber-navy/50"
          >
            Name
          </label>
          <input
            id="profile-name"
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="mt-1.5 w-full rounded-xl border-[3px] border-cyber-navy bg-white px-4 py-3 font-body text-sm text-cyber-navy outline-none focus:shadow-[0_0_0_2px_var(--color-brand-green)]"
          />

          <label
            htmlFor="profile-bio"
            className="mt-4 block font-body text-[10px] font-semibold uppercase tracking-wider text-cyber-navy/50"
          >
            Bio
          </label>
          <textarea
            id="profile-bio"
            rows={2}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Fashion enthusiast"
            className="mt-1.5 w-full resize-none rounded-xl border-[3px] border-cyber-navy bg-white px-4 py-3 font-body text-sm text-cyber-navy outline-none focus:shadow-[0_0_0_2px_var(--color-brand-green)]"
          />

          {error && (
            <p className="mt-3 font-body text-xs text-red-600" role="alert">
              {error}
            </p>
          )}
          {saveMessage && (
            <p className="mt-3 font-body text-xs text-brand-green" role="status">
              {saveMessage}
            </p>
          )}

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className={[
              "mt-5 w-full rounded-xl border-[3px] border-cyber-navy bg-brand-green py-3.5",
              "font-pixel text-sm font-bold uppercase tracking-wide text-white",
              "shadow-[4px_4px_0_0_#1E293B] transition-all hover:bg-brand-green/90",
              "active:translate-x-1 active:translate-y-1 active:shadow-[2px_2px_0_0_#1E293B]",
              "disabled:cursor-not-allowed disabled:opacity-60",
            ].join(" ")}
          >
            {saving ? "Saving…" : "Save Changes"}
          </button>
        </ProfileCard>

        {/* Settings */}
        <ProfileCard className="mt-5">
          <div className="mb-2 flex items-center gap-2">
            <GearIcon className="h-5 w-5 text-brand-green" />
            <h2 className="font-pixel text-sm text-cyber-navy">Settings</h2>
          </div>

          <div className="divide-y divide-cyber-navy/10">
            <ToggleSwitch
              label="Private Closet"
              description="Only you can see"
              checked={privateCloset}
              onChange={setPrivateCloset}
            />
            <ToggleSwitch
              label="Notifications"
              description="Get updates"
              checked={notifications}
              onChange={setNotifications}
            />
          </div>
        </ProfileCard>

        {/* Log out */}
        <button
          type="button"
          onClick={handleLogout}
          className={[
            "mt-5 flex w-full items-center justify-center gap-2 rounded-2xl",
            "border-[3px] border-cyber-navy bg-white py-4",
            "font-body text-sm font-semibold text-red-600",
            "shadow-[4px_4px_0_0_#1E293B] transition-colors hover:bg-red-50",
          ].join(" ")}
        >
          <LogOutIcon className="h-5 w-5" />
          Log Out
        </button>
      </div>

      {/* Footer mascot */}
      <div
        className="pointer-events-none fixed bottom-4 left-1/2 -translate-x-1/2 opacity-20"
        aria-hidden
      >
        <Image
          src="/mascot/wardrobe-sprite.png"
          alt=""
          width={80}
          height={80}
          className="h-16 w-auto object-contain"
        />
      </div>
    </main>
  );
}
