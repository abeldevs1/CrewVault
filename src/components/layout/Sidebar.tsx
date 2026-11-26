"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Compass,
  BookOpen,
  FileUp,
  GraduationCap,
  MessageSquare,
  Bookmark,
  Bell,
  Megaphone,
  ShieldCheck,
  ShieldAlert,
  LayoutDashboard,
  Layers,
  Award,
  Trophy,
  Brain,
  Star,
  ChevronRight,
  Users,
  Plane,
} from "lucide-react";
import { User } from "@/types";

interface SidebarProps {
  user: User | null;
}

export function Sidebar({ user }: SidebarProps) {
  const pathname = usePathname();

  if (!user) return null;

  const isManagerOrAdmin = user.role === "MANAGER" || user.role === "ADMIN";
  const isAdmin = user.role === "ADMIN";

  const finalsNav = [
    { name: "School Final Hub", href: "/school-final", icon: Trophy, accent: "gold" },
    { name: "Recall Studio",    href: "/recall",        icon: Brain,  accent: "indigo" },
  ];

  const mainNav = [
    { name: "For You",              href: "/for-you",                 icon: Compass },
    { name: "Curricula Tracks",     href: "/curricula",               icon: Award },
    { name: "Study Materials",      href: "/materials",               icon: BookOpen },
    { name: "Examination Hub",      href: "/exams",                   icon: GraduationCap },
    { name: "Study Groups & Chat",  href: "/discussions",             icon: Users },
    { name: "Upload Content",       href: "/materials/upload",        icon: FileUp },
    { name: "Dashboard",            href: "/dashboard",               icon: LayoutDashboard },
    { name: "Community Posts",      href: "/posts",                   icon: MessageSquare },
    { name: "My Library",           href: "/dashboard?tab=bookmarks", icon: Bookmark },
    { name: "Notifications",        href: "/notifications",           icon: Bell },
    { name: "Announcements",        href: "/announcements",           icon: Megaphone },
  ];

  const moderationNav = [
    { name: "Moderation Queue", href: "/admin/moderation", icon: ShieldCheck },
  ];

  const adminNav = [
    { name: "Admin Console",      href: "/admin",         icon: ShieldAlert },
    { name: "Storage Governance", href: "/admin/storage", icon: Layers },
  ];

  const NavLink = ({
    item,
    activeClass,
    inactiveClass,
    iconActive,
  }: {
    item: { name: string; href: string; icon: React.ElementType };
    activeClass: string;
    inactiveClass: string;
    iconActive: string;
  }) => {
    const Icon = item.icon;
    const isActive =
      pathname === item.href ||
      (item.href !== "/" &&
        item.href !== "/dashboard" &&
        pathname.startsWith(item.href));
    return (
      <Link
        href={item.href}
        className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-all duration-200 group ${
          isActive ? activeClass : inactiveClass
        }`}
      >
        <Icon
          className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-110 ${
            isActive ? iconActive : "text-slate-500 group-hover:text-green-400"
          }`}
        />
        <span className="truncate">{item.name}</span>
        {isActive && (
          <ChevronRight className="w-3 h-3 ml-auto shrink-0 opacity-60" />
        )}
      </Link>
    );
  };

  return (
    <aside
      className="w-[240px] xl:w-[260px] shrink-0 hidden lg:flex flex-col sticky top-[65px] h-[calc(100vh-65px)]"
      style={{
        background:
          "linear-gradient(180deg, rgba(6,12,4,0.99) 0%, rgba(4,8,3,1) 100%)",
        borderRight: "1px solid rgba(34,197,94,0.08)",
      }}
    >
      {/* Rasta tri-stripe accent at top */}
      <div className="rasta-stripe" />

      <div className="flex-1 overflow-y-auto py-4 px-3 space-y-5">
        {/* ✈ School Finals — Top Priority */}
        <div>
          <div className="px-3 mb-2 flex items-center gap-1.5">
            <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
            <span className="text-[10px] font-extrabold tracking-widest text-yellow-400/80 uppercase">
              School Final Prep
            </span>
          </div>
          <nav className="space-y-1">
            {finalsNav.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href || pathname.startsWith(item.href + "/");
              const isGold = item.accent === "gold";
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-semibold transition-all duration-200 group ${
                    isActive
                      ? isGold
                        ? "bg-gradient-to-r from-yellow-500/20 to-amber-500/10 text-yellow-300 border border-yellow-500/35"
                        : "bg-gradient-to-r from-green-500/20 to-emerald-500/10 text-green-300 border border-green-500/30"
                      : isGold
                      ? "text-yellow-400/70 hover:text-yellow-300 hover:bg-yellow-500/10 border border-transparent"
                      : "text-green-400/70 hover:text-green-300 hover:bg-green-500/10 border border-transparent"
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-transform group-hover:scale-110 ${
                      isActive
                        ? isGold
                          ? "text-yellow-400"
                          : "text-green-400"
                        : isGold
                        ? "text-yellow-500/60"
                        : "text-green-500/60"
                    }`}
                  />
                  <span className="truncate">{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Divider */}
        <div
          className="h-px mx-2"
          style={{
            background:
              "linear-gradient(90deg, transparent, rgba(34,197,94,0.15), rgba(250,204,21,0.1), transparent)",
          }}
        />

        {/* Main Navigation */}
        <div>
          <span className="px-3 text-[10px] font-extrabold tracking-widest text-green-500/60 uppercase block mb-2">
            Learning Hub
          </span>
          <nav className="space-y-0.5">
            {mainNav.map((item) => (
              <NavLink
                key={item.name}
                item={item}
                activeClass="bg-gradient-to-r from-green-500/18 to-emerald-500/10 text-green-300 border border-green-500/25"
                inactiveClass="text-slate-400 hover:text-green-200 hover:bg-green-900/20 border border-transparent"
                iconActive="text-green-400"
              />
            ))}
          </nav>
        </div>

        {/* Management Section */}
        {isManagerOrAdmin && (
          <div>
            <div
              className="h-px mx-2 mb-4"
              style={{
                background:
                  "linear-gradient(90deg, transparent, rgba(34,197,94,0.12), transparent)",
              }}
            />
            <span className="px-3 text-[10px] font-extrabold tracking-widest text-green-500/60 uppercase block mb-2">
              Management
            </span>
            <nav className="space-y-0.5">
              {moderationNav.map((item) => (
                <NavLink
                  key={item.name}
                  item={item}
                  activeClass="bg-green-500/15 text-green-300 border border-green-500/25"
                  inactiveClass="text-slate-400 hover:text-green-200 hover:bg-green-900/20 border border-transparent"
                  iconActive="text-green-400"
                />
              ))}
            </nav>
          </div>
        )}

        {/* Admin Section */}
        {isAdmin && (
          <div>
            <div
              className="h-px mx-2 mb-4"
              style={{
                background:
                  "linear-gradient(90deg, transparent, rgba(250,204,21,0.12), transparent)",
              }}
            />
            <span className="px-3 text-[10px] font-extrabold tracking-widest text-yellow-500/60 uppercase block mb-2">
              Administration
            </span>
            <nav className="space-y-0.5">
              {adminNav.map((item) => (
                <NavLink
                  key={item.name}
                  item={item}
                  activeClass="bg-yellow-500/15 text-yellow-300 border border-yellow-500/25"
                  inactiveClass="text-slate-400 hover:text-yellow-200 hover:bg-yellow-900/20 border border-transparent"
                  iconActive="text-yellow-400"
                />
              ))}
            </nav>
          </div>
        )}
      </div>

      {/* Aircraft Badge Footer */}
      <div className="p-3" style={{ borderTop: "1px solid rgba(34,197,94,0.08)" }}>
        <div className="p-3 rounded-xl" style={{ background: "rgba(34,197,94,0.04)", border: "1px solid rgba(34,197,94,0.10)" }}>
          <div className="flex items-center gap-1.5 mb-1">
            <Plane className="w-3 h-3 text-green-400 -rotate-45" />
            <div className="text-[10px] text-green-500/70 uppercase tracking-wider font-bold">
              Aircraft Focus
            </div>
          </div>
          <div className="text-xs font-bold text-yellow-400 mt-0.5">
            {user.aircraft_studied && user.aircraft_studied.length > 0
              ? user.aircraft_studied.join(", ")
              : "Q400 / A320"}
          </div>
          <div className="text-[10px] text-slate-500 mt-0.5">
            {user.airline || "Aviation Platform"}
          </div>
        </div>
      </div>
    </aside>
  );
}
