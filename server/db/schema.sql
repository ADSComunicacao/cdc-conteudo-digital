-- CDC Conteúdo Digital — schema PostgreSQL idempotente
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS cdc_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'admin' CHECK (role IN ('admin', 'operador', 'revenda', 'cliente')),
  active BOOLEAN NOT NULL DEFAULT true,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS cdc_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES cdc_users(id) ON DELETE CASCADE,
  token_hash TEXT UNIQUE NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS cdc_resellers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  region TEXT,
  contact TEXT,
  active_channels INT DEFAULT 0,
  status TEXT DEFAULT 'Ativo',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS cdc_establishments (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  segment TEXT,
  city TEXT,
  reseller_id TEXT,
  reseller_name TEXT,
  channel_id TEXT,
  channel_name TEXT,
  image TEXT,
  status TEXT DEFAULT 'Online',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS cdc_channels (
  id TEXT PRIMARY KEY,
  port_number INT,
  slug TEXT,
  name TEXT NOT NULL,
  subtitle TEXT,
  segment TEXT,
  city TEXT,
  reseller_id TEXT,
  reseller_name TEXT,
  status TEXT DEFAULT 'NO AR',
  listeners INT DEFAULT 0,
  current_track TEXT,
  current_block TEXT,
  genre TEXT,
  image TEXT,
  cover TEXT,
  featured BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS cdc_schedule_blocks (
  id TEXT PRIMARY KEY,
  channel_id TEXT,
  day_of_week TEXT,
  start_time TEXT,
  end_time TEXT,
  title TEXT NOT NULL,
  type TEXT,
  status TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS cdc_commercials (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  advertiser TEXT,
  duration TEXT,
  status TEXT,
  insertions_today INT DEFAULT 0,
  audience_reach INT DEFAULT 0,
  data JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS cdc_offers (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  data JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS cdc_jingles (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  style TEXT,
  tag TEXT,
  duration TEXT,
  script TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS cdc_studio_calls (
  id TEXT PRIMARY KEY,
  text TEXT NOT NULL,
  voice_id TEXT,
  voice_name TEXT,
  voice_badge TEXT,
  target_label TEXT,
  theme TEXT,
  created_by UUID REFERENCES cdc_users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS cdc_app_state (
  key TEXT PRIMARY KEY,
  value JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS cdc_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES cdc_users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity TEXT,
  entity_id TEXT,
  details JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_cdc_sessions_user_id ON cdc_sessions (user_id);
CREATE INDEX IF NOT EXISTS idx_cdc_sessions_expires_at ON cdc_sessions (expires_at);
CREATE INDEX IF NOT EXISTS idx_cdc_channels_slug ON cdc_channels (slug);
CREATE INDEX IF NOT EXISTS idx_cdc_schedule_channel ON cdc_schedule_blocks (channel_id);
CREATE INDEX IF NOT EXISTS idx_cdc_audit_logs_created_at ON cdc_audit_logs (created_at);
