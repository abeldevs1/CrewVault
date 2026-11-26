import React from "react";
import { UserRole } from "@/types";
import { Shield, ShieldAlert, ShieldCheck } from "lucide-react";

interface RoleBadgeProps {
  role: UserRole;
  size?: "sm" | "md";
}

export function RoleBadge({ role, size = "sm" }: RoleBadgeProps) {
  const isSm = size === "sm";
  const base = isSm ? "px-2 py-0.5 text-[10px]" : "px-3 py-1 text-sm";

  if (role === "ADMIN") {
    return (
      <span
        className={`inline-flex items-center gap-1 font-bold rounded-full ${base}`}
        style={{
          background: "rgba(239,68,68,0.12)",
          color: "#f87171",
          border: "1px solid rgba(239,68,68,0.30)",
        }}
      >
        <ShieldAlert className={isSm ? "w-3 h-3" : "w-4 h-4"} />
        ADMIN
      </span>
    );
  }

  if (role === "MANAGER") {
    return (
      <span
        className={`inline-flex items-center gap-1 font-bold rounded-full ${base}`}
        style={{
          background: "rgba(34,197,94,0.12)",
          color: "#4ade80",
          border: "1px solid rgba(34,197,94,0.30)",
        }}
      >
        <ShieldCheck className={isSm ? "w-3 h-3" : "w-4 h-4"} />
        MANAGER
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1 font-semibold rounded-full ${base}`}
      style={{
        background: "rgba(250,204,21,0.10)",
        color: "#fde68a",
        border: "1px solid rgba(250,204,21,0.25)",
      }}
    >
      <Shield className={isSm ? "w-3 h-3" : "w-4 h-4"} />
      MEMBER
    </span>
  );
}
