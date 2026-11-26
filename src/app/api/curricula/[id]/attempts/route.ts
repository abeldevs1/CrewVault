import { NextResponse } from "next/server";
import { getDB, generateId } from "@/lib/db";
import { requireRole, getCurrentUser } from "@/lib/auth";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    const db = await getDB();

    const curriculum = await db.prepare("SELECT id, title, max_attempts FROM curricula WHERE id = ?").bind(id).first<any>();
    if (!curriculum) return NextResponse.json({ error: "Curriculum not found" }, { status: 404 });

    const prog = await db
      .prepare("SELECT * FROM user_curriculum_progress WHERE curriculum_id = ? AND user_id = ?")
      .bind(id, user.id)
      .first<any>();

    let extra = 0;
    try {
      const ov = await db
        .prepare("SELECT extra_attempts, reason FROM curriculum_attempt_overrides WHERE curriculum_id = ? AND user_id = ?")
        .bind(id, user.id)
        .first<any>();
      if (ov) extra = Number(ov.extra_attempts || 0);
    } catch (e) {}

    const isManager = user.role === "MANAGER" || user.role === "ADMIN";
    let allProgress: any[] = [];
    if (isManager) {
      const { results } = await db
        .prepare(
          `SELECT u.id, u.full_name, u.email, p.status, p.safety_final_score, p.service_final_score, p.school_final_score, p.graduated_at
           FROM users u
           LEFT JOIN user_curriculum_progress p ON p.user_id = u.id AND p.curriculum_id = ?
           WHERE p.id IS NOT NULL
           ORDER BY u.full_name`
        )
        .bind(id)
        .all<any>();
      allProgress = results || [];
    }

    return NextResponse.json({
      success: true,
      curriculum,
      user_progress: prog || null,
      extra_attempts: extra,
      all_progress: allProgress,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to fetch course attempts" }, { status: 500 });
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const manager = await requireRole(["MANAGER", "ADMIN"]);
    const { id } = await params;
    const body = await request.json();
    const { user_id, extra_attempts = 0, reason, reset = false } = body;
    if (!user_id) return NextResponse.json({ error: "user_id required" }, { status: 400 });

    const db = await getDB();
    if (reset) {
      await db.prepare("DELETE FROM user_curriculum_progress WHERE curriculum_id = ? AND user_id = ?").bind(id, user_id).run();
    }

    const existing = await db
      .prepare("SELECT id FROM curriculum_attempt_overrides WHERE curriculum_id = ? AND user_id = ?")
      .bind(id, user_id)
      .first<any>();

    if (existing) {
      await db
        .prepare("UPDATE curriculum_attempt_overrides SET extra_attempts = ?, reason = ?, granted_by = ? WHERE curriculum_id = ? AND user_id = ?")
        .bind(extra_attempts, reason || null, manager.id, id, user_id)
        .run();
    } else {
      await db
        .prepare("INSERT INTO curriculum_attempt_overrides (id, curriculum_id, user_id, extra_attempts, reason, granted_by) VALUES (?,?,?,?,?,?)")
        .bind(generateId("cur_att"), id, user_id, extra_attempts, reason || null, manager.id)
        .run();
    }

    try {
      await db
        .prepare("INSERT INTO audit_logs (id, actor_id, action, target_type, target_id, details_json) VALUES (?,?,?,?,?,?)")
        .bind(generateId("audit"), manager.id, reset ? "COURSE_PROGRESS_RESET" : "COURSE_ATTEMPTS_GRANTED", "curriculum", id, JSON.stringify({ user_id, extra_attempts, reason }))
        .run();
    } catch (e) {}

    return NextResponse.json({ success: true, message: "Course attempt override saved." });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to update course attempts" }, { status: 500 });
  }
}