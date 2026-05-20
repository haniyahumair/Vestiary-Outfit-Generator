export function formatAuthError(err: unknown): string {
  if (err && typeof err === "object") {
    const e = err as {
      message?: string;
      details?: string;
      hint?: string;
      code?: string;
      status?: number;
    };

    if (e.status === 500) {
      return (
        "Signup failed on the server. In Supabase → SQL Editor, run " +
        "supabase/migrations/004_fix_signup_500.sql to remove the broken auth trigger, then try again."
      );
    }

    const parts = [e.message, e.details, e.hint].filter(Boolean);
    if (parts.length > 0) return parts.join(" — ");
  }
  if (err instanceof Error) return err.message;
  return "Something went wrong";
}
