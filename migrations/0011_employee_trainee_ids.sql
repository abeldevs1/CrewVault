-- Migration 0011: Employee / Trainee identifiers
ALTER TABLE users ADD COLUMN employee_id TEXT;
ALTER TABLE users ADD COLUMN trainee_id TEXT;
ALTER TABLE users ADD COLUMN department TEXT;

CREATE UNIQUE INDEX IF NOT EXISTS idx_users_employee_id ON users(employee_id) WHERE employee_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS idx_users_trainee_id ON users(trainee_id) WHERE trainee_id IS NOT NULL;