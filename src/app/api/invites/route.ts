import { NextResponse } from "next/server";
import { getDB, generateId } from "@/lib/db";
import { requireRole, getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
    const isManager = user.role === "MANAGER" || user.role === "ADMIN";
    if (!isManager) return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
    const db = await getDB();
    const { results } = await db
      .prepare("SELECT * FROM invite_tokens ORDER BY created_at DESC")
      .all<any>();
    return NextResponse.json({ success: true, invites: results || [] });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const manager = await requireRole(["MANAGER", "ADMIN"]);
    const body = await request.json();
    const { max_uses = 1, expires_at, note } = body;
    const db = await getDB();
    const id = generateId("inv");
    const token = crypto.randomUUID().replace(/-/g, "");
    await db
      .prepare("INSERT INTO invite_tokens (id, token, created_by, max_uses, expires_at, note) VALUES (?,?,?,?,?,?)")
      .bind(id, token, manager.id, max_uses || 1, expires_at || null, note || null)
      .run();
    const base = process.env.NEXT_PUBLIC_BASE_URL || "";
    return NextResponse.json({
      success: true,
      invite_id: id,
      token,
      link: `${base}/register?invite=${token}`,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed" }, { status: 500 });
  }
}