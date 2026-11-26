import { NextResponse } from "next/server";
import { getDB, generateId } from "@/lib/db";
import { requireAuth, getCurrentUser } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    const db = await getDB();
    const { results } = await db
      .prepare("SELECT * FROM recall_progress WHERE user_id = ? ORDER BY updated_at DESC")
      .bind(user.id)
      .all<any>();
    return NextResponse.json({ success: true, progress: results || [] });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const { recall_set_id, local_key, sessions, best_accuracy, best_wpm } = body;
    const db = await getDB();
    const id = generateId("rcp");

    const existing = await db
      .prepare("SELECT id FROM recall_progress WHERE user_id = ? AND (recall_set_id = ? OR local_key = ?)")
      .bind(user.id, recall_set_id || null, local_key || null)
      .first<any>();

    if (existing) {
      await db
        .prepare("UPDATE recall_progress SET sessions = ?, best_accuracy = ?, best_wpm = ?, last_practiced = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
        .bind(sessions ?? 0, best_accuracy ?? 0, best_wpm ?? 0, existing.id)
        .run();
    } else {
      await db
        .prepare("INSERT INTO recall_progress (id, user_id, recall_set_id, local_key, sessions, best_accuracy, best_wpm, last_practiced) VALUES (?,?,?,?,?,?,?,CURRENT_TIMESTAMP)")
        .bind(id, user.id, recall_set_id || null, local_key || null, sessions ?? 0, best_accuracy ?? 0, best_wpm ?? 0)
        .run();
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed" }, { status: 500 });
  }
}