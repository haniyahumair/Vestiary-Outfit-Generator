import { ReactNode } from "react";

type ProfileCardProps = {
  children: ReactNode;
  className?: string;
};

export function ProfileCard({ children, className = "" }: ProfileCardProps) {
  return (
    <section
      className={[
        "rounded-2xl border-[3px] border-cyber-navy bg-white p-5",
        "shadow-[4px_4px_0_0_#1E293B]",
        className,
      ].join(" ")}
    >
      {children}
    </section>
  );
}
