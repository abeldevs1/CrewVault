-- Migration 0010: Attempt management & security hardening
ALTER TABLE exams ADD COLUMN max_attempts INTEGER DEFAULT 0;
ALTER TABLE curricula ADD COLUMN max_attempts INTEGER DEFAULT 0;

CREATE TABLE IF NOT EXISTS exam_attempt_overrides (
  id TEXT PRIMARY KEY,
  exam_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  extra_attempts INTEGER NOT NULL DEFAULT 0,
  reset_at DATETIME,
  reason TEXT,
  granted_by TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(exam_id, user_id)
);

CREATE TABLE IF NOT EXISTS curriculum_attempt_overrides (
  id TEXT PRIMARY KEY,
  curriculum_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  extra_attempts INTEGER NOT NULL DEFAULT 0,
  reset_at DATETIME,
  reason TEXT,
  granted_by TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(curriculum_id, user_id)
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  actor_id TEXT,
  action TEXT NOT NULL,
  target_type TEXT,
  target_id TEXT,
  details_json TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_exam_attempt_overrides_exam ON exam_attempt_overrides(exam_id);
CREATE INDEX IF NOT EXISTS idx_curriculum_attempt_overrides_curriculum ON curriculum_attempt_overrides(curriculum_id);