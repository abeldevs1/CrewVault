-- Migration 0012: Recall studio progress & assignable tasks
CREATE TABLE IF NOT EXISTS recall_sets (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT,
  type TEXT NOT NULL,
  content_json TEXT NOT NULL,
  published_by TEXT,
  is_published INTEGER DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS recall_progress (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  recall_set_id TEXT,
  local_key TEXT,
  sessions INTEGER DEFAULT 0,
  best_accuracy REAL DEFAULT 0,
  best_wpm REAL DEFAULT 0,
  last_practiced DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS assigned_tasks (
  id TEXT PRIMARY KEY,
  assigned_to TEXT NOT NULL,
  assigned_by TEXT,
  task_type TEXT NOT NULL,
  reference_id TEXT,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'pending',
  due_at DATETIME,
  completed_at DATETIME,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_recall_progress_user ON recall_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_assigned_tasks_user ON assigned_tasks(assigned_to);