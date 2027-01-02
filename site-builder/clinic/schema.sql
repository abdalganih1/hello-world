-- مواعيد · قاعدة بيانات D1 (عيادات، مستخدمين، مواعيد، زيارات، تنبيهات)
-- الأوقات كلها UTC بالميلي ثانية. العيادة إلها فرق توقيت ثابت tz (دقائق، سوريا +180).

CREATE TABLE IF NOT EXISTS clinics (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  doctor_name TEXT NOT NULL DEFAULT '',
  specialty TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT '',
  color TEXT NOT NULL DEFAULT '#0e7c86',
  tz INTEGER NOT NULL DEFAULT 180,
  settings TEXT NOT NULL DEFAULT '{}',
  icon512 BLOB,
  icon192 BLOB,
  icon_v INTEGER NOT NULL DEFAULT 1,
  active_until INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);

-- role: doctor | secretary | patient. رقم الهاتف فريد ضمن العيادة الوحدة.
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  clinic_id INTEGER NOT NULL,
  role TEXT NOT NULL,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  pin_hash TEXT NOT NULL,
  pin_salt TEXT NOT NULL,
  fails INTEGER NOT NULL DEFAULT 0,
  locked_until INTEGER NOT NULL DEFAULT 0,
  qr_token TEXT NOT NULL UNIQUE,
  file_no INTEGER,
  birth_year INTEGER,
  gender TEXT NOT NULL DEFAULT '',
  info TEXT NOT NULL DEFAULT '',
  active INTEGER NOT NULL DEFAULT 1,
  created_at INTEGER NOT NULL,
  UNIQUE (clinic_id, phone)
);
CREATE INDEX IF NOT EXISTS users_clinic_role ON users (clinic_id, role);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  clinic_id INTEGER NOT NULL,
  expires INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_user ON sessions (user_id);

-- status: requested | confirmed | done | cancelled | rejected | noshow
CREATE TABLE IF NOT EXISTS appointments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  clinic_id INTEGER NOT NULL,
  patient_id INTEGER NOT NULL,
  start_ts INTEGER NOT NULL,
  dur INTEGER NOT NULL DEFAULT 20,
  status TEXT NOT NULL,
  reason TEXT NOT NULL DEFAULT '',
  created_by TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  remind_day INTEGER NOT NULL DEFAULT 0,
  remind_hour INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS appts_clinic_start ON appointments (clinic_id, start_ts);
CREATE INDEX IF NOT EXISTS appts_patient ON appointments (patient_id, start_ts);
CREATE INDEX IF NOT EXISTS appts_remind ON appointments (status, start_ts);

-- سجل المريض: ملاحظة الطبيب بكل زيارة (الطبيب بس بيشوفها)
CREATE TABLE IF NOT EXISTS visits (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  clinic_id INTEGER NOT NULL,
  patient_id INTEGER NOT NULL,
  appointment_id INTEGER,
  note TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS visits_patient ON visits (patient_id, created_at);

CREATE TABLE IF NOT EXISTS push_subs (
  endpoint TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  clinic_id INTEGER NOT NULL,
  p256dh TEXT NOT NULL,
  auth TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS push_user ON push_subs (user_id);

-- حدود المحاولات حسب عنوان IP
CREATE TABLE IF NOT EXISTS rl (
  k TEXT PRIMARY KEY,
  n INTEGER NOT NULL,
  reset INTEGER NOT NULL
);
