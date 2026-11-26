import { NextResponse } from "next/server";
import { getDB, generateId } from "@/lib/db";
import { requireAuth, requireRole, getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    const db = await getDB();

    const isManager = user.role === "MANAGER" || user.role === "ADMIN";
    let sql = "SELECT t.*, u.full_name as assigned_to_name, a.full_name as assigned_by_name FROM assigned_tasks t LEFT JOIN users u ON t.assigned_to = u.id LEFT JOIN users a ON t.assigned_by = a.id";
    const params: any[] = [];
    if (!isManager) {
      sql += " WHERE t.assigned_to = ?";
      params.push(user.id);
    }
    sql += " ORDER BY t.created_at DESC";
    const { results } = await db.prepare(sql).bind(...params).all<any>();
    return NextResponse.json({ success: true, tasks: results || [] });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const manager = await requireRole(["MANAGER", "ADMIN"]);
    const body = await request.json();
    const { assigned_to, task_type, reference_id, title, description, due_at } = body;
    if (!assigned_to || !title || !task_type) {
      return NextResponse.json({ error: "assigned_to, task_type, title required" }, { status: 400 });
    }
    const db = await getDB();
    const id = generateId("task");
    await db
      .prepare("INSERT INTO assigned_tasks (id, assigned_to, assigned_by, task_type, reference_id, title, description, due_at) VALUES (?,?,?,?,?,?,?,?)")
      .bind(id, assigned_to, manager.id, task_type, reference_id || null, title, description || null, due_at || null)
      .run();
    return NextResponse.json({ success: true, task_id: id });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const { task_id, status } = body;
    if (!task_id) return NextResponse.json({ error: "task_id required" }, { status: 400 });
    const db = await getDB();
    const task = await db.prepare("SELECT * FROM assigned_tasks WHERE id = ?").bind(task_id).first<any>();
    if (!task) return NextResponse.json({ error: "Task not found" }, { status: 404 });
    if (task.assigned_to !== user.id && user.role === "MEMBER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const completedAt = status === "completed" ? new Date().toISOString() : null;
    await db
      .prepare("UPDATE assigned_tasks SET status = ?, completed_at = COALESCE(?, completed_at) WHERE id = ?")
      .bind(status || task.status, completedAt, task_id)
      .run();
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed" }, { status: 500 });
  }
}