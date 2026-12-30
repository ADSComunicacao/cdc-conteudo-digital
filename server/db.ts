import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import pg from 'pg';
import {
  hashPassword,
  hashSessionToken,
  isUserRole,
  normalizeEmail,
  publicUser,
  SESSION_TTL_MS,
  type PublicUser,
  type UserRole,
} from './auth';
import type { DatabaseState } from './store';

const { Pool } = pg;

const APP_STATE_KEY = 'cdc_state';

export type DbMode = 'connected' | 'memory';

interface MemoryUser {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  active: boolean;
  last_login_at: string | null;
  created_at: string;
  updated_at: string;
}

interface MemorySession {
  id: string;
  user_id: string;
  token_hash: string;
  expires_at: string;
  revoked_at: string | null;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
}

let pool: pg.Pool | null = null;
let dbMode: DbMode = 'memory';
let tableCount = 0;
let persistChain: Promise<void> = Promise.resolve();

const memoryUsers = new Map<string, MemoryUser>();
const memoryUsersByEmail = new Map<string, string>();
const memorySessions = new Map<string, MemorySession>();
const memoryAppState = new Map<string, DatabaseState>();

function schemaPath(): string {
  return path.resolve(process.cwd(), 'server/db/schema.sql');
}

export function getDbMode(): DbMode {
  return dbMode;
}

export function getTableCount(): number {
  return tableCount;
}

export function isDbConnected(): boolean {
  return dbMode === 'connected' && pool !== null;
}

export async function query<T extends pg.QueryResultRow = pg.QueryResultRow>(
  text: string,
  params?: unknown[]
): Promise<pg.QueryResult<T>> {
  if (!pool) throw new Error('PostgreSQL não está conectado');
  return pool.query<T>(text, params);
}

function addMinutes(time: string, mins: number): string {
  const [hRaw, mRaw] = (time || '00:00').split(':');
  const h = Number(hRaw) || 0;
  const m = Number(mRaw) || 0;
  const total = h * 60 + m + (Number(mins) || 0);
  const hh = Math.floor(total / 60) % 24;
  const mm = ((total % 60) + 60) % 60;
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

async function countCdcTables(): Promise<number> {
  if (!pool) return 0;
  const result = await pool.query<{ count: string }>(
    `SELECT count(*)::text AS count
     FROM information_schema.tables
     WHERE table_schema = 'public' AND table_name LIKE 'cdc_%'`
  );
  return Number(result.rows[0]?.count || 0);
}

async function applySchema(): Promise<void> {
  if (!pool) return;
  const sql = fs.readFileSync(schemaPath(), 'utf-8');
  await pool.query(sql);
}

export async function loadAppState(): Promise<DatabaseState | null> {
  if (pool) {
    const result = await pool.query<{ value: DatabaseState }>(
      'SELECT value FROM cdc_app_state WHERE key = $1',
      [APP_STATE_KEY]
    );
    return result.rows[0]?.value ?? null;
  }
  return memoryAppState.get(APP_STATE_KEY) ?? null;
}

async function persistRelational(client: pg.PoolClient, state: DatabaseState): Promise<void> {
  await client.query('DELETE FROM cdc_schedule_blocks');
  await client.query('DELETE FROM cdc_commercials');
  await client.query('DELETE FROM cdc_offers');
  await client.query('DELETE FROM cdc_jingles');
  await client.query('DELETE FROM cdc_studio_calls');
  await client.query('DELETE FROM cdc_establishments');
  await client.query('DELETE FROM cdc_channels');
  await client.query('DELETE FROM cdc_resellers');

  for (const r of state.resellers) {
    await client.query(
      `INSERT INTO cdc_resellers (id, name, region, contact, active_channels, status)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (id) DO UPDATE SET
         name = EXCLUDED.name,
         region = EXCLUDED.region,
         contact = EXCLUDED.contact,
         active_channels = EXCLUDED.active_channels,
         status = EXCLUDED.status`,
      [r.id, r.name, r.region ?? null, r.contact ?? null, r.activeChannels ?? 0, r.status ?? 'Ativo']
    );
  }

  for (const ch of state.featuredChannels) {
    await client.query(
      `INSERT INTO cdc_channels (
         id, port_number, slug, name, subtitle, segment, city, reseller_id, reseller_name,
         status, listeners, current_track, current_block, genre, image, cover, featured, updated_at
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17, now())
       ON CONFLICT (id) DO UPDATE SET
         port_number = EXCLUDED.port_number,
         slug = EXCLUDED.slug,
         name = EXCLUDED.name,
         subtitle = EXCLUDED.subtitle,
         segment = EXCLUDED.segment,
         city = EXCLUDED.city,
         reseller_id = EXCLUDED.reseller_id,
         reseller_name = EXCLUDED.reseller_name,
         status = EXCLUDED.status,
         listeners = EXCLUDED.listeners,
         current_track = EXCLUDED.current_track,
         current_block = EXCLUDED.current_block,
         genre = EXCLUDED.genre,
         image = EXCLUDED.image,
         cover = EXCLUDED.cover,
         featured = EXCLUDED.featured,
         updated_at = now()`,
      [
        ch.id,
        ch.portNumber,
        ch.slug,
        ch.name,
        ch.subtitle,
        ch.segment,
        ch.city,
        ch.resellerId,
        ch.resellerName,
        ch.status,
        ch.listeners,
        ch.currentTrack,
        ch.currentBlock,
        ch.genre,
        ch.image,
        ch.cover,
        Boolean(ch.featured),
      ]
    );
  }

  for (const e of state.establishments) {
    await client.query(
      `INSERT INTO cdc_establishments (
         id, name, segment, city, reseller_id, reseller_name, channel_id, channel_name, image, status
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       ON CONFLICT (id) DO UPDATE SET
         name = EXCLUDED.name,
         segment = EXCLUDED.segment,
         city = EXCLUDED.city,
         reseller_id = EXCLUDED.reseller_id,
         reseller_name = EXCLUDED.reseller_name,
         channel_id = EXCLUDED.channel_id,
         channel_name = EXCLUDED.channel_name,
         image = EXCLUDED.image,
         status = EXCLUDED.status`,
      [
        e.id,
        e.name,
        e.segment,
        e.city,
        e.resellerId,
        e.resellerName,
        e.channelId,
        e.channelName,
        e.image,
        e.status,
      ]
    );
  }

  for (const block of state.schedule) {
    await client.query(
      `INSERT INTO cdc_schedule_blocks (
         id, channel_id, day_of_week, start_time, end_time, title, type, status
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
       ON CONFLICT (id) DO UPDATE SET
         channel_id = EXCLUDED.channel_id,
         day_of_week = EXCLUDED.day_of_week,
         start_time = EXCLUDED.start_time,
         end_time = EXCLUDED.end_time,
         title = EXCLUDED.title,
         type = EXCLUDED.type,
         status = EXCLUDED.status`,
      [
        block.id,
        block.channelId,
        block.day,
        block.time,
        addMinutes(block.time, block.durationMin),
        block.title,
        block.type,
        block.isNowPlaying ? 'NO AR' : 'programado',
      ]
    );
  }

  for (const c of state.commercials) {
    await client.query(
      `INSERT INTO cdc_commercials (
         id, title, advertiser, duration, status, insertions_today, audience_reach, data, updated_at
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb, now())
       ON CONFLICT (id) DO UPDATE SET
         title = EXCLUDED.title,
         advertiser = EXCLUDED.advertiser,
         duration = EXCLUDED.duration,
         status = EXCLUDED.status,
         insertions_today = EXCLUDED.insertions_today,
         audience_reach = EXCLUDED.audience_reach,
         data = EXCLUDED.data,
         updated_at = now()`,
      [
        c.id,
        c.title,
        c.clientName,
        `${c.durationSec}s`,
        c.status,
        c.playsCount,
        c.audienceReach,
        JSON.stringify(c),
      ]
    );
  }

  for (const o of state.offers) {
    await client.query(
      `INSERT INTO cdc_offers (id, title, data)
       VALUES ($1, $2, $3::jsonb)
       ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, data = EXCLUDED.data`,
      [o.id, o.title, JSON.stringify(o)]
    );
  }

  for (const j of state.jingles) {
    await client.query(
      `INSERT INTO cdc_jingles (id, title, style, tag, duration, script)
       VALUES ($1,$2,$3,$4,$5,$6)
       ON CONFLICT (id) DO UPDATE SET
         title = EXCLUDED.title,
         style = EXCLUDED.style,
         tag = EXCLUDED.tag,
         duration = EXCLUDED.duration,
         script = EXCLUDED.script`,
      [j.id, j.title, j.style, j.tag, j.duration, j.script]
    );
  }

  for (const call of state.studioCalls) {
    await client.query(
      `INSERT INTO cdc_studio_calls (
         id, text, voice_id, voice_name, voice_badge, target_label, theme
       ) VALUES ($1,$2,$3,$4,$5,$6,$7)
       ON CONFLICT (id) DO UPDATE SET
         text = EXCLUDED.text,
         voice_id = EXCLUDED.voice_id,
         voice_name = EXCLUDED.voice_name,
         voice_badge = EXCLUDED.voice_badge,
         target_label = EXCLUDED.target_label,
         theme = EXCLUDED.theme`,
      [call.id, call.text, call.voiceId, call.voiceName, call.voiceBadge, call.targetLabel, call.theme ?? null]
    );
  }
}

export async function persistAppState(state: DatabaseState): Promise<void> {
  if (!pool) {
    memoryAppState.set(APP_STATE_KEY, structuredClone(state));
    return;
  }
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(
      `INSERT INTO cdc_app_state (key, value, updated_at)
       VALUES ($1, $2::jsonb, now())
       ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`,
      [APP_STATE_KEY, JSON.stringify(state)]
    );
    await persistRelational(client, state);
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export function queuePersistAppState(state: DatabaseState): Promise<void> {
  const snapshot = structuredClone(state);
  persistChain = persistChain
    .then(() => persistAppState(snapshot))
    .catch((err) => {
      console.error('[CDC DB] Falha ao persistir estado:', err instanceof Error ? err.message : err);
    });
  return persistChain;
}

async function ensureAdminFromEnv(): Promise<void> {
  const emailRaw = process.env.CDC_ADMIN_EMAIL;
  const password = process.env.CDC_ADMIN_PASSWORD;
  if (!emailRaw || !password) return;

  const email = normalizeEmail(emailRaw);
  const name = (process.env.CDC_ADMIN_NAME || 'Administrador CDC').trim();
  const passwordHash = hashPassword(password);

  if (pool) {
    await pool.query(
      `INSERT INTO cdc_users (name, email, password_hash, role, active, updated_at)
       VALUES ($1, $2, $3, 'admin', true, now())
       ON CONFLICT (email) DO UPDATE SET
         password_hash = EXCLUDED.password_hash,
         name = EXCLUDED.name,
         role = 'admin',
         active = true,
         updated_at = now()`,
      [name, email, passwordHash]
    );
    return;
  }

  const existingId = memoryUsersByEmail.get(email);
  if (existingId) {
    const user = memoryUsers.get(existingId);
    if (user) {
      user.password_hash = passwordHash;
      user.name = name;
      user.role = 'admin';
      user.active = true;
      user.updated_at = new Date().toISOString();
    }
    return;
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const user: MemoryUser = {
    id,
    name,
    email,
    password_hash: passwordHash,
    role: 'admin',
    active: true,
    last_login_at: null,
    created_at: now,
    updated_at: now,
  };
  memoryUsers.set(id, user);
  memoryUsersByEmail.set(email, id);
}

export async function initDatabase(seed: DatabaseState): Promise<DatabaseState> {
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (databaseUrl) {
    try {
      pool = new Pool({ connectionString: databaseUrl, max: 10 });
      await pool.query('SELECT 1');
      await applySchema();
      dbMode = 'connected';
      tableCount = await countCdcTables();
      console.log(`[CDC DB] PostgreSQL conectado (${tableCount} tabelas cdc_*).`);
    } catch (err) {
      console.error(
        '[CDC DB] Falha ao conectar no PostgreSQL; usando memória:',
        err instanceof Error ? err.message : err
      );
      try {
        await pool?.end();
      } catch {
        // ignore
      }
      pool = null;
      dbMode = 'memory';
      tableCount = 0;
    }
  } else {
    dbMode = 'memory';
    tableCount = 0;
    console.log('[CDC DB] DATABASE_URL ausente; persistência em memória.');
  }

  await ensureAdminFromEnv();

  const existing = await loadAppState();
  if (existing) return existing;

  await persistAppState(seed);
  return seed;
}

export async function findUserByEmail(email: string): Promise<(MemoryUser & { password_hash: string }) | null> {
  const normalized = normalizeEmail(email);
  if (pool) {
    const result = await pool.query<MemoryUser>(
      `SELECT id, name, email, password_hash, role, active, last_login_at, created_at, updated_at
       FROM cdc_users WHERE email = $1`,
      [normalized]
    );
    return result.rows[0] ?? null;
  }
  const id = memoryUsersByEmail.get(normalized);
  return id ? memoryUsers.get(id) ?? null : null;
}

export async function findUserById(id: string): Promise<MemoryUser | null> {
  if (pool) {
    const result = await pool.query<MemoryUser>(
      `SELECT id, name, email, password_hash, role, active, last_login_at, created_at, updated_at
       FROM cdc_users WHERE id = $1`,
      [id]
    );
    return result.rows[0] ?? null;
  }
  return memoryUsers.get(id) ?? null;
}

export async function listUsers(): Promise<PublicUser[]> {
  if (pool) {
    const result = await pool.query<MemoryUser>(
      `SELECT id, name, email, password_hash, role, active, last_login_at, created_at, updated_at
       FROM cdc_users ORDER BY created_at ASC`
    );
    return result.rows.map(publicUser);
  }
  return [...memoryUsers.values()]
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
    .map(publicUser);
}

export async function createUser(input: {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}): Promise<PublicUser> {
  const email = normalizeEmail(input.email);
  const existing = await findUserByEmail(email);
  if (existing) {
    const err = new Error('E-mail já cadastrado');
    (err as Error & { status?: number }).status = 409;
    throw err;
  }
  const passwordHash = hashPassword(input.password);
  const name = input.name.trim() || email;
  const role = isUserRole(input.role) ? input.role : 'operador';

  if (pool) {
    const result = await pool.query<MemoryUser>(
      `INSERT INTO cdc_users (name, email, password_hash, role, active)
       VALUES ($1, $2, $3, $4, true)
       RETURNING id, name, email, password_hash, role, active, last_login_at, created_at, updated_at`,
      [name, email, passwordHash, role]
    );
    return publicUser(result.rows[0]);
  }

  const id = crypto.randomUUID();
  const now = new Date().toISOString();
  const user: MemoryUser = {
    id,
    name,
    email,
    password_hash: passwordHash,
    role,
    active: true,
    last_login_at: null,
    created_at: now,
    updated_at: now,
  };
  memoryUsers.set(id, user);
  memoryUsersByEmail.set(email, id);
  return publicUser(user);
}

export async function markLogin(userId: string): Promise<void> {
  if (pool) {
    await pool.query('UPDATE cdc_users SET last_login_at = now(), updated_at = now() WHERE id = $1', [userId]);
    return;
  }
  const user = memoryUsers.get(userId);
  if (user) user.last_login_at = new Date().toISOString();
}

export async function createSession(input: {
  userId: string;
  token: string;
  ipAddress?: string | null;
  userAgent?: string | null;
}): Promise<void> {
  const tokenHash = hashSessionToken(input.token);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  if (pool) {
    await pool.query(
      `INSERT INTO cdc_sessions (user_id, token_hash, expires_at, ip_address, user_agent)
       VALUES ($1, $2, $3, $4, $5)`,
      [input.userId, tokenHash, expiresAt.toISOString(), input.ipAddress ?? null, input.userAgent ?? null]
    );
    return;
  }
  const id = crypto.randomUUID();
  memorySessions.set(tokenHash, {
    id,
    user_id: input.userId,
    token_hash: tokenHash,
    expires_at: expiresAt.toISOString(),
    revoked_at: null,
    ip_address: input.ipAddress ?? null,
    user_agent: input.userAgent ?? null,
    created_at: new Date().toISOString(),
  });
}

export async function findValidSessionUser(token: string): Promise<PublicUser | null> {
  const tokenHash = hashSessionToken(token);
  if (pool) {
    const result = await pool.query<MemoryUser & { session_id: string }>(
      `SELECT u.id, u.name, u.email, u.password_hash, u.role, u.active, u.last_login_at, u.created_at, u.updated_at,
              s.id AS session_id
       FROM cdc_sessions s
       JOIN cdc_users u ON u.id = s.user_id
       WHERE s.token_hash = $1
         AND s.revoked_at IS NULL
         AND s.expires_at > now()
         AND u.active = true`,
      [tokenHash]
    );
    const row = result.rows[0];
    return row ? publicUser(row) : null;
  }

  const session = memorySessions.get(tokenHash);
  if (!session || session.revoked_at) return null;
  if (new Date(session.expires_at).getTime() <= Date.now()) return null;
  const user = memoryUsers.get(session.user_id);
  if (!user || !user.active) return null;
  return publicUser(user);
}

export async function revokeSession(token: string): Promise<void> {
  const tokenHash = hashSessionToken(token);
  if (pool) {
    await pool.query(
      `UPDATE cdc_sessions SET revoked_at = now()
       WHERE token_hash = $1 AND revoked_at IS NULL`,
      [tokenHash]
    );
    return;
  }
  const session = memorySessions.get(tokenHash);
  if (session && !session.revoked_at) session.revoked_at = new Date().toISOString();
}

export async function writeAuditLog(input: {
  userId?: string | null;
  action: string;
  entity?: string | null;
  entityId?: string | null;
  details?: Record<string, unknown>;
}): Promise<void> {
  if (!pool) return;
  try {
    await pool.query(
      `INSERT INTO cdc_audit_logs (user_id, action, entity, entity_id, details)
       VALUES ($1, $2, $3, $4, $5::jsonb)`,
      [
        input.userId ?? null,
        input.action,
        input.entity ?? null,
        input.entityId ?? null,
        JSON.stringify(input.details ?? {}),
      ]
    );
  } catch {
    // Audit must never break the request
  }
}
