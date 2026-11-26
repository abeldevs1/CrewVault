"use client";

import React, { useState, useEffect } from "react";
import { Megaphone, Plus, Pin, Clock, User } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";

interface Announcement {
  id: string;
  title: string;
  content: string;
  author_name?: string;
  is_pinned: number;
  created_at: string;
  expires_at?: string | null;
}

export default function AnnouncementsPage() {
  const [items, setItems] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isPinned, setIsPinned] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/announcements");
      const data = await res.json();
      setItems(data.announcements || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/announcements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content, is_pinned: isPinned }),
      });
      if (res.ok) {
        setTitle("");
        setContent("");
        setIsPinned(false);
        setShowForm(false);
        fetchItems();
      } else {
        const d = await res.json();
        alert(d.error || "Failed to create announcement");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="glass-panel p-6 rounded-3xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 text-xs font-semibold mb-1">
            <Megaphone className="w-3.5 h-3.5" />
            Announcements
          </div>
          <h1 className="text-2xl font-extrabold text-white">Campus Announcements</h1>
          <p className="text-xs text-slate-400">Official updates from instructors and administrators.</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-black font-semibold text-xs rounded-xl flex items-center gap-1.5"
        >
          <Plus className="w-3.5 h-3.5" />
          New Announcement
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="glass-card p-5 rounded-2xl space-y-3">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title"
            className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 text-sm text-white"
            required
          />
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Content"
            className="w-full px-3 py-2 rounded-xl bg-slate-900/60 border border-slate-700 text-sm text-white min-h-[120px]"
            required
          />
          <label className="flex items-center gap-2 text-xs text-slate-300">
            <input type="checkbox" checked={isPinned} onChange={(e) => setIsPinned(e.target.checked)} />
            Pin this announcement
          </label>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 bg-gradient-to-r from-green-500 to-yellow-500 text-black font-bold text-xs rounded-xl"
          >
            {saving ? "Publishing..." : "Publish"}
          </button>
        </form>
      )}

      {loading ? (
        <div className="text-center py-12 text-slate-400 text-sm">Loading announcements...</div>
      ) : items.length === 0 ? (
        <div className="glass-card p-12 rounded-3xl text-center text-slate-400 text-sm">
          No announcements yet.
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((a) => (
            <div key={a.id} className="glass-card p-5 rounded-2xl space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  {a.is_pinned ? <Pin className="w-4 h-4 text-yellow-400" /> : null}
                  {a.title}
                </h3>
                <span className="text-[10px] text-slate-500 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {new Date(a.created_at).toLocaleDateString()}
                </span>
              </div>
              <p className="text-xs text-slate-300 whitespace-pre-wrap">{a.content}</p>
              {a.author_name && (
                <div className="text-[10px] text-slate-500 flex items-center gap-1">
                  <User className="w-3 h-3" />
                  {a.author_name}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
