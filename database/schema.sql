CREATE TABLE IF NOT EXISTS listings (
 phone_hash TEXT PRIMARY KEY,
 instagram_url TEXT,
 facebook_url TEXT,
 consent_at TEXT NOT NULL,
 created_at TEXT NOT NULL,
 updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS rate_limits (
 bucket_key TEXT NOT NULL,
 action TEXT NOT NULL,
 window_start INTEGER NOT NULL,
 hits INTEGER NOT NULL,
 PRIMARY KEY(bucket_key,action,window_start)
);
CREATE INDEX IF NOT EXISTS rate_limits_window_idx ON rate_limits(window_start);