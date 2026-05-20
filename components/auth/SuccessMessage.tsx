"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export function SuccessMessage() {
  const [email, setEmail] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      setEmail(user?.email ?? null);
      setLoading(false);
    });
  }, []);

  return (
    <div className="w-full max-w-md border-[3px] border-cyber-navy bg-white p-8 text-center pixel-border-sm">
      <h1 className="font-pixel text-lg text-cyber-navy sm:text-xl">
        Success!
      </h1>
      <p className="mt-4 font-body text-sm text-cyber-navy/80">
        {loading
          ? "Checking session…"
          : "You have successfully logged in. Supabase auth is working."}
      </p>
      {email && (
        <p className="mt-2 font-body text-xs text-cyber-navy/60">
          Signed in as <span className="font-medium text-cyber-navy">{email}</span>
        </p>
      )}
      <Link
        href="/login"
        className="mt-8 inline-block font-body text-xs font-semibold text-brand-green underline-offset-2 hover:underline"
      >
        Back to login
      </Link>
    </div>
  );
}
