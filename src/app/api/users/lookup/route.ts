import { NextResponse } from "next/server";
import { getDB } from "@/lib/db";
import { requireRole } from "@/lib/auth";

export async function GET(request: Request) {
  try {
    await requireRole(["MANAGER", "ADMIN"]);
    const { searchParams } = new URL(request.url);
    const employeeId = searchParams.get("employee_id");
    const traineeId = searchParams.get("trainee_id");
    const query = searchParams.get("q");
    const db = await getDB();

    let sql = "SELECT id, email, full_name, role, airline, department, employee_id, trainee_id, is_suspended, created_at FROM users WHERE 1=1";
    const params: any[] = [];
    if (employeeId) { sql += " AND employee_id = ?"; params.push(employeeId); }
    if (traineeId) { sql += " AND trainee_id = ?"; params.push(traineeId); }
    if (query) {
      sql += " AND (full_name LIKE ? OR email LIKE ? OR employee_id LIKE ? OR trainee_id LIKE ?)";
      const like = `%${query}%`;
      params.push(like, like, like, like);
    }
    sql += " ORDER BY created_at DESC LIMIT 50";
    const { results } = await db.prepare(sql).bind(...params).all<any>();
    return NextResponse.json({ success: true, users: results || [] });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed" }, { status: 500 });
  }
}