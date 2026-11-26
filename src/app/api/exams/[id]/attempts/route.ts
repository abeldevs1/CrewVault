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

    const exam = await db.prepare("SELECT id, title, max_attempts FROM exams WHERE id = ?").bind(id).first<any>();
    if (!exam) return NextResponse.json({ error: "Exam not found" }, { status: 404 });

    // Count attempts for current user
    const usedRow = await db
      .prepare("SELECT COUNT(*) as c FROM exam_sessions WHERE exam_id = ? AND user_id = ?")
      .bind(id, user.id)
      .first<any>();
    const completedRow = await db
      .prepare("SELECT COUNT(*) as c FROM exam_sessions WHERE exam_id = ? AND user_id = ? AND status = 'completed'")
      .bind(id, user.id)
      .first<any>();

    let extra = 0;
    try {
      const ov = await db
        .prepare("SELECT extra_attempts, reason, reset_at FROM exam_attempt_overrides WHERE exam_id = ? AND user_id = ?")
        .bind(id, user.id)
        .first<any>();
      if (ov) extra = Number(ov.extra_attempts || 0);
    } catch (e) {}

    const isManager = user.role === "MANAGER" || user.role === "ADMIN";

    // Managers/Admins can view all users' attempt summaries
    let allAttempts: any[] = [];
    if (isManager) {
      const { results } = await db
        .prepare(
          `SELECT u.id, u.full_name, u.email,
                  COUNT(es.id) as total_sessions,
                  SUM(CASE WHEN es.status='completed' THEN 1 ELSE 0 END) as completed
           FROM users u
           LEFT JOIN exam_sessions es ON es.user_id = u.id AND es.exam_id = ?
           GROUP BY u.id
           HAVING total_sessions > 0
           ORDER BY u.full_name`
        )
        .bind(id)
        .all<any>();
      allAttempts = results || [];
    }

    return NextResponse.json({
      success: true,
      exam,
      user_attempts: {
        used_sessions: Number(usedRow?.c || 0),
        completed: Number(completedRow?.c || 0),
        max_attempts: Number(exam.max_attempts || 0),
        extra_attempts: extra,
        remaining: Math.max(0, Number(exam.max_attempts || 0) + extra - Number(completedRow?.c || 0)),
      },
      all_attempts: allAttempts,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to fetch attempts" }, { status: 500 });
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
    const idv = generateId("att_ov");

    if (reset) {
      // Delete completed sessions for that user/exam to reset attempts
      await db.prepare("DELETE FROM exam_sessions WHERE exam_id = ? AND user_id = ?").bind(id, user_id).run();
    }

    // Upsert override
    const existing = await db
      .prepare("SELECT id FROM exam_attempt_overrides WHERE exam_id = ? AND user_id = ?")
      .bind(id, user_id)
      .first<any>();

    if (existing) {
      await db
        .prepare("UPDATE exam_attempt_overrides SET extra_attempts = ?, reason = ?, granted_by = ?, reset_at = ? WHERE exam_id = ? AND user_id = ?")
        .bind(extra_attempts, reason || null, manager.id, reset ? new Date().toISOString() : null, id, user_id)
        .run();
    } else {
      await db
        .prepare("INSERT INTO exam_attempt_overrides (id, exam_id, user_id, extra_attempts, reason, granted_by, reset_at) VALUES (?,?,?,?,?,?,?)")
        .bind(idv, id, user_id, extra_attempts, reason || null, manager.id, reset ? new Date().toISOString() : null)
        .run();
    }

    // Audit log
    try {
      await db
        .prepare("INSERT INTO audit_logs (id, actor_id, action, target_type, target_id, details_json) VALUES (?,?,?,?,?,?)")
        .bind(generateId("audit"), manager.id, reset ? "EXAM_ATTEMPTS_RESET" : "EXAM_ATTEMPTS_GRANTED", "exam", id, JSON.stringify({ user_id, extra_attempts, reason }))
        .run();
    } catch (e) {}

    return NextResponse.json({ success: true, message: "Attempt override saved." });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed to update attempts" }, { status: 500 });
  }
}