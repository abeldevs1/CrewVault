import { NextResponse } from "next/server";
import { getDB, generateId } from "@/lib/db";
import { requireRole, getCurrentUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getCurrentUser();
    const db = await getDB();
    const { results } = await db
      .prepare("SELECT * FROM recall_sets WHERE is_published = 1 ORDER BY created_at DESC")
      .all<any>();
    return NextResponse.json({ success: true, sets: results || [] });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const manager = await requireRole(["MANAGER", "ADMIN"]);
    const body = await request.json();
    const { title, category, type, content } = body;
    if (!title || !type || !content) {
      return NextResponse.json({ error: "title, type, content required" }, { status: 400 });
    }
    const db = await getDB();
    const id = generateId("rcset");
    await db
      .prepare("INSERT INTO recall_sets (id, title, category, type, content_json, published_by) VALUES (?,?,?,?,?,?)")
      .bind(id, title, category || null, type, JSON.stringify(content), manager.id)
      .run();
    return NextResponse.json({ success: true, set_id: id });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed" }, { status: 500 });
  }
}