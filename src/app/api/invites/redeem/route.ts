import { NextResponse } from "next/server";
import { getDB, generateId } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { token, user_id } = body;
    if (!token || !user_id) return NextResponse.json({ error: "token and user_id required" }, { status: 400 });
    const db = await getDB();

    const inv = await db.prepare("SELECT * FROM invite_tokens WHERE token = ?").bind(token).first<any>();
    if (!inv) return NextResponse.json({ error: "Invalid invite token" }, { status: 404 });
    if (inv.expires_at && new Date(inv.expires_at) < new Date()) {
      return NextResponse.json({ error: "Invite expired" }, { status: 410 });
    }
    if (inv.uses >= inv.max_uses) {
      return NextResponse.json({ error: "Invite usage limit reached" }, { status: 410 });
    }

    // Record redemption
    await db
      .prepare("INSERT INTO invite_redemptions (id, token_id, user_id) VALUES (?,?,?)")
      .bind(generateId("invred"), inv.id, user_id)
      .run();
    await db.prepare("UPDATE invite_tokens SET uses = uses + 1 WHERE id = ?").bind(inv.id).run();

    return NextResponse.json({ success: true, message: "Invite redeemed." });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Failed" }, { status: 500 });
  }
}