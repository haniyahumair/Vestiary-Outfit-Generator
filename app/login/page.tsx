import { AuthForm } from "@/components/auth/AuthForm";
import { PixelDust } from "@/components/auth/PixelDust";

export default function LoginPage() {
  return (
    <main className="relative min-h-dvh bg-studio-white">
      <PixelDust />
      <div className="flex min-h-dvh items-center justify-center py-10">
        <AuthForm />
      </div>
    </main>
  );
}
