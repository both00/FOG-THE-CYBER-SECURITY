-- FOG THE CYBER database schema. server.js also creates these tables automatically.
CREATE TABLE IF NOT EXISTS learners (
  id UUID PRIMARY KEY,
  username VARCHAR(20) NOT NULL,
  email VARCHAR(254) NOT NULL,
  password_salt TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  xp INTEGER NOT NULL DEFAULT 0,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE UNIQUE INDEX IF NOT EXISTS learners_username_lower ON learners (LOWER(username));
CREATE UNIQUE INDEX IF NOT EXISTS learners_email_lower ON learners (LOWER(email));
CREATE TABLE IF NOT EXISTS lesson_progress (
  user_id UUID NOT NULL REFERENCES learners(id) ON DELETE CASCADE,
  lesson_id VARCHAR(80) NOT NULL,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, lesson_id)
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES learners(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_expiry_idx ON sessions(expires_at);
