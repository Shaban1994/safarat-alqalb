-- جدول المشاركين في دورة «اعرف ضغطك»
-- max_step: 0 بدأ، 1-3 آخر محور أنهاه، 4 قدّم الاختبار، 5 حصل على الشهادة
CREATE TABLE IF NOT EXISTS participants (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  doctor TEXT NOT NULL,
  governorate TEXT NOT NULL,
  consent_at TEXT NOT NULL,
  started_at TEXT NOT NULL,
  last_seen_at TEXT,
  max_step INTEGER NOT NULL DEFAULT 0,
  quiz_attempts INTEGER NOT NULL DEFAULT 0,
  first_score INTEGER,
  best_score INTEGER,
  quiz_total INTEGER,
  certificate_at TEXT,
  user_agent TEXT
);
CREATE INDEX IF NOT EXISTS idx_participants_doctor ON participants (doctor);
CREATE INDEX IF NOT EXISTS idx_participants_gov ON participants (governorate);
