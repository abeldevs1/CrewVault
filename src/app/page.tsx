import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Plane, BookOpen, GraduationCap, Sparkles, ArrowRight, Shield, Zap } from "lucide-react";

export default async function HomePage() {
  const user = await getCurrentUser();
  if (user) {
    redirect("/for-you");
  }

  return (
    <div className="min-h-[calc(100vh-80px)] flex flex-col">
      {/* ── Hero Section ── */}
      <section className="flex-1 flex flex-col items-center justify-center text-center px-4 py-16 relative overflow-hidden">
        {/* Background glow orbs */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-20 left-1/4 w-96 h-96 rounded-full opacity-10 blur-3xl"
            style={{ background: "radial-gradient(circle, #22c55e, transparent)" }} />
          <div className="absolute top-1/3 right-1/4 w-80 h-80 rounded-full opacity-8 blur-3xl"
            style={{ background: "radial-gradient(circle, #facc15, transparent)" }} />
          <div className="absolute bottom-0 left-1/3 w-72 h-72 rounded-full opacity-7 blur-3xl"
            style={{ background: "radial-gradient(circle, #ef4444, transparent)" }} />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto space-y-8">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold"
            style={{
              background: "rgba(34,197,94,0.10)",
              border: "1px solid rgba(34,197,94,0.25)",
              color: "#4ade80",
            }}>
            <Sparkles className="w-3.5 h-3.5" />
            Cabin Crew Knowledge & Examination Platform
          </div>

          {/* Main headline */}
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-extrabold tracking-tight leading-tight">
            <span className="text-white">Master Your</span>
            <br />
            <span
              style={{
                background: "linear-gradient(135deg, #22c55e 0%, #facc15 50%, #ef4444 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                backgroundClip: "text",
              }}
            >
              Aviation Exams
            </span>
          </h1>

          <p className="text-green-200/60 text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
            CrewVault connects cabin crew, trainees, and instructors. Share study guides, generate
            grounded practice questions, and take adaptive mock exams — all in one platform.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <Link
              href="/register"
              id="cta-register"
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl font-bold text-sm text-black transition-all hover:-translate-y-0.5"
              style={{
                background: "linear-gradient(135deg, #22c55e 0%, #facc15 100%)",
                boxShadow: "0 6px 24px rgba(34,197,94,0.40)",
              }}
            >
              Get Started Free
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/login"
              id="cta-login"
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl font-semibold text-sm text-green-200 transition-all hover:text-white"
              style={{
                background: "rgba(14,26,10,0.7)",
                border: "1px solid rgba(34,197,94,0.20)",
              }}
            >
              Sign In
            </Link>
          </div>

          {/* Trust indicators */}
          <div className="flex items-center justify-center gap-6 pt-4 text-xs text-green-700">
            <span className="flex items-center gap-1"><Shield className="w-3.5 h-3.5 text-green-600" /> No credit card required</span>
            <span className="flex items-center gap-1"><Zap className="w-3.5 h-3.5 text-yellow-600" /> Instant access</span>
            <span className="flex items-center gap-1"><Plane className="w-3.5 h-3.5 text-green-600 -rotate-45" /> Aviation-specific AI</span>
          </div>
        </div>
      </section>

      {/* ── Core Feature Cards ── */}
      <section className="px-4 pb-16 max-w-5xl mx-auto w-full">
        <p className="text-center text-xs text-green-700 font-bold uppercase tracking-widest mb-6">How It Works</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              icon: BookOpen,
              title: "1. SHARE & EXTRACT",
              desc: "Upload PDFs, DOCX, PPTX notes. Documents are auto-converted into clean Markdown and question banks are extracted.",
              color: "green",
              border: "rgba(34,197,94,0.20)",
              bg: "rgba(34,197,94,0.06)",
              iconBg: "rgba(34,197,94,0.12)",
              iconColor: "#4ade80",
            },
            {
              icon: GraduationCap,
              title: "2. IMMUTABLE EXAMS",
              desc: "Take timed practice & mock exams with frozen question snapshots. Track topic accuracy over time.",
              color: "yellow",
              border: "rgba(250,204,21,0.20)",
              bg: "rgba(250,204,21,0.04)",
              iconBg: "rgba(250,204,21,0.10)",
              iconColor: "#fde68a",
            },
            {
              icon: Sparkles,
              title: "3. AI STUDY PACKS",
              desc: "Identify weak areas and receive AI-generated Study Packs and targeted practice tests grounded in your materials.",
              color: "red",
              border: "rgba(239,68,68,0.20)",
              bg: "rgba(239,68,68,0.04)",
              iconBg: "rgba(239,68,68,0.10)",
              iconColor: "#fca5a5",
            },
          ].map(({ icon: Icon, title, desc, border, bg, iconBg, iconColor }) => (
            <div
              key={title}
              className="p-6 rounded-2xl group cursor-default transition-all duration-300 hover:-translate-y-1"
              style={{ background: bg, border: `1px solid ${border}` }}
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform"
                style={{ background: iconBg }}
              >
                <Icon className="w-6 h-6" style={{ color: iconColor }} />
              </div>
              <h3 className="text-sm font-extrabold text-white mb-2 tracking-wide">{title}</h3>
              <p className="text-xs text-green-200/50 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
