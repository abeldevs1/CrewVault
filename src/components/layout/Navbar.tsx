"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plane, Search, Bell, LogOut, User as UserIcon, Shield,
  Brain, Menu, X, Trophy, Award, BookOpen, GraduationCap, Users,
} from "lucide-react";
import { User } from "@/types";
import { RoleBadge } from "./RoleBadge";

interface NavbarProps {
  user: User | null;
}

export function Navbar({ user }: NavbarProps) {
  const router = useRouter();
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  useEffect(() => {
    if (user) {
      fetch("/api/notifications")
        .then((res) => res.json())
        .then((data) => {
          if (data.notifications) {
            const unread = data.notifications.filter((n: any) => !n.is_read).length;
            setUnreadCount(unread);
          }
        })
        .catch(() => {});
    }
  }, [user]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  return (
    <header
      className="sticky top-0 z-40 w-full px-4 lg:px-8 py-0"
      style={{
        background: "rgba(6, 11, 4, 0.94)",
        backdropFilter: "blur(20px) saturate(1.5)",
        WebkitBackdropFilter: "blur(20px) saturate(1.5)",
        borderBottom: "1px solid rgba(34,197,94,0.10)",
        boxShadow: "0 2px 20px -4px rgba(0,0,0,0.6)",
      }}
    >
      {/* Rasta tri-stripe top border */}
      <div className="rasta-stripe" />

      <div className="flex items-center justify-between gap-4 max-w-7xl mx-auto py-2.5">
        {/* Brand Logo */}
        <Link href={user ? "/for-you" : "/"} className="flex items-center gap-3 group shrink-0">
          <div
            className="w-10 h-10 rounded-xl p-0.5 shadow-lg group-hover:scale-105 transition-transform"
            style={{
              background: "linear-gradient(135deg, #22c55e 0%, #facc15 50%, #ef4444 100%)",
            }}
          >
            <div
              className="w-full h-full rounded-[10px] flex items-center justify-center"
              style={{ background: "#06110a" }}
            >
              <Plane className="w-5 h-5 text-green-400 transform -rotate-45 group-hover:rotate-0 transition-transform duration-300" />
            </div>
          </div>
          <div>
            <span className="text-xl font-extrabold tracking-tight text-white flex items-center gap-0.5">
              CREW
              <span
                style={{
                  background: "linear-gradient(135deg, #22c55e, #facc15)",
                  WebkitBackgroundClip: "text",
                  WebkitTextFillColor: "transparent",
                  backgroundClip: "text",
                }}
              >
                VAULT
              </span>
            </span>
            <span className="text-[10px] font-mono tracking-widest text-green-600/80 block -mt-1 uppercase">
              Cabin Crew Platform
            </span>
          </div>
        </Link>

        {/* Global Search Bar (Desktop) */}
        {user && (
          <form onSubmit={handleSearchSubmit} className="hidden md:flex flex-1 max-w-md mx-4">
            <div className="relative w-full">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-green-500/60" />
              <input
                type="text"
                placeholder="Search Q400 doors, CPR, safety, exams..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-sm rounded-xl text-green-100 placeholder-green-800/60 focus:outline-none transition-all"
                style={{
                  background: "rgba(14, 26, 10, 0.8)",
                  border: "1px solid rgba(34,197,94,0.15)",
                  boxShadow: "inset 0 1px 4px rgba(0,0,0,0.3)",
                }}
                onFocus={(e) => {
                  e.currentTarget.style.border = "1px solid rgba(250,204,21,0.45)";
                  e.currentTarget.style.boxShadow = "0 0 0 2px rgba(250,204,21,0.08), inset 0 1px 4px rgba(0,0,0,0.3)";
                }}
                onBlur={(e) => {
                  e.currentTarget.style.border = "1px solid rgba(34,197,94,0.15)";
                  e.currentTarget.style.boxShadow = "inset 0 1px 4px rgba(0,0,0,0.3)";
                }}
              />
            </div>
          </form>
        )}

        {/* User Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {user ? (
            <>
              {/* Mobile Search */}
              <Link
                href="/search"
                className="md:hidden p-2 text-green-400/70 hover:text-green-300 hover:bg-green-900/25 rounded-xl transition-colors"
              >
                <Search className="w-5 h-5" />
              </Link>

              {/* Notifications */}
              <Link
                href="/notifications"
                className="relative p-2 text-green-400/70 hover:text-yellow-300 hover:bg-yellow-900/20 rounded-xl transition-colors"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 flex items-center justify-center min-w-[18px] h-4 px-1 text-[10px] font-bold bg-yellow-500 text-black rounded-full animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </Link>

              {/* User Avatar + Dropdown */}
              <div className="relative">
                <button
                  id="user-menu-btn"
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="flex items-center gap-2.5 p-1.5 pl-2 rounded-xl transition-all text-left"
                  style={{
                    background: "rgba(14, 26, 10, 0.7)",
                    border: "1px solid rgba(34,197,94,0.18)",
                  }}
                >
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-white text-xs shadow shrink-0"
                    style={{
                      background: "linear-gradient(135deg, #16a34a, #22c55e)",
                    }}
                  >
                    {user.full_name ? user.full_name.charAt(0).toUpperCase() : "U"}
                  </div>
                  <div className="hidden sm:block pr-1">
                    <div className="text-xs font-semibold text-green-100 leading-tight">
                      {user.full_name}
                    </div>
                    <RoleBadge role={user.role} size="sm" />
                  </div>
                </button>

                {showDropdown && (
                  <div
                    className="absolute right-0 mt-2 w-56 rounded-2xl shadow-2xl py-2 z-50 animate-slide-up"
                    style={{
                      background: "rgba(6, 12, 4, 0.97)",
                      backdropFilter: "blur(20px)",
                      border: "1px solid rgba(34,197,94,0.14)",
                    }}
                  >
                    <div className="px-4 py-2.5" style={{ borderBottom: "1px solid rgba(34,197,94,0.10)" }}>
                      <p className="text-xs text-green-700">Signed in as</p>
                      <p className="text-sm font-semibold text-green-100 truncate">{user.email}</p>
                      <div className="mt-1.5">
                        <RoleBadge role={user.role} size="sm" />
                      </div>
                    </div>

                    <Link
                      href="/dashboard"
                      onClick={() => setShowDropdown(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-green-300 hover:bg-green-900/25 hover:text-green-200 transition-colors"
                    >
                      <UserIcon className="w-4 h-4 text-green-500" />
                      My Dashboard
                    </Link>

                    <Link
                      href="/recall"
                      onClick={() => setShowDropdown(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-yellow-300 hover:bg-yellow-900/25 hover:text-yellow-200 transition-colors"
                    >
                      <Brain className="w-4 h-4 text-yellow-400" />
                      Recall Studio
                    </Link>

                    {user.role === "ADMIN" && (
                      <Link
                        href="/admin"
                        onClick={() => setShowDropdown(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-red-400 hover:bg-red-900/20 transition-colors"
                      >
                        <Shield className="w-4 h-4" />
                        Admin Console
                      </Link>
                    )}

                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs text-red-400 hover:bg-red-900/20 transition-colors mt-1"
                      style={{ borderTop: "1px solid rgba(34,197,94,0.08)" }}
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>

              {/* Hamburger (mobile) */}
              <button
                type="button"
                id="mobile-menu-btn"
                onClick={() => setShowMobileMenu(!showMobileMenu)}
                className="md:hidden p-2 text-green-400/70 hover:text-green-300 hover:bg-green-900/25 rounded-xl transition-colors ml-1"
                aria-label="Toggle mobile menu"
              >
                {showMobileMenu
                  ? <X className="w-5 h-5 text-yellow-400" />
                  : <Menu className="w-5 h-5" />
                }
              </button>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                href="/login"
                className="text-xs font-semibold text-green-300 hover:text-white px-3 py-2 transition-colors"
              >
                Log In
              </Link>
              <Link
                href="/register"
                className="text-xs font-bold text-black px-4 py-2 rounded-xl shadow-lg transition-all"
                style={{
                  background: "linear-gradient(135deg, #22c55e, #facc15)",
                  boxShadow: "0 4px 14px rgba(34,197,94,0.35)",
                }}
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Dropdown */}
      {showMobileMenu && user && (
        <div
          className="md:hidden mt-0 pt-3 pb-3 px-1 space-y-1 animate-slide-up"
          style={{ borderTop: "1px solid rgba(34,197,94,0.10)" }}
        >
          <Link
            href="/recall"
            onClick={() => setShowMobileMenu(false)}
            className="flex items-center justify-between p-3 rounded-2xl text-xs font-bold"
            style={{
              background: "rgba(250,204,21,0.08)",
              border: "1px solid rgba(250,204,21,0.25)",
              color: "#fde68a",
            }}
          >
            <div className="flex items-center gap-2.5">
              <Brain className="w-4 h-4 text-yellow-400" />
              <span>Recall Studio (TypeToMemorize)</span>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] uppercase font-bold text-yellow-300"
              style={{ background: "rgba(250,204,21,0.15)" }}>
              Active Recall
            </span>
          </Link>

          {[
            { href: "/school-final", icon: Trophy, label: "School Final Hub", color: "text-yellow-400" },
            { href: "/curricula",    icon: Award,  label: "Curricula Pathways", color: "text-green-400" },
            { href: "/materials",   icon: BookOpen, label: "Study Materials Vault", color: "text-green-300" },
            { href: "/exams",       icon: GraduationCap, label: "Examination Hub", color: "text-yellow-300" },
            { href: "/discussions", icon: Users,  label: "Study Groups & Chat", color: "text-green-300" },
          ].map(({ href, icon: Icon, label, color }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setShowMobileMenu(false)}
              className={`flex items-center gap-2.5 p-2.5 rounded-xl text-slate-300 hover:text-white text-xs font-medium transition-colors hover:bg-green-900/20`}
            >
              <Icon className={`w-4 h-4 ${color}`} />
              <span>{label}</span>
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
