import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { CDCStore } from './store';
import {
  createSession,
  createUser,
  findUserByEmail,
  findValidSessionUser,
  getDbMode,
  getTableCount,
  initDatabase,
  listUsers,
  markLogin,
  persistAppState,
  revokeSession,
  writeAuditLog,
} from './db';
import {
  buildClearedSessionCookie,
  buildSessionCookie,
  extractSessionToken,
  generateSessionToken,
  isUserRole,
  publicUser,
  verifyPassword,
  type PublicUser,
} from './auth';
import type {
  CommercialBlock,
  DayOfWeek,
  JingleItem,
  OfferItem,
  RadioChannel,
  ScheduleBlock,
  StudioCall,
} from '../src/types/cdc';

type AuthedRequest = express.Request & { user?: PublicUser; sessionToken?: string };

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

const store = new CDCStore();
const sseClients = new Set<express.Response>();

function clientIp(req: express.Request): string | null {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) return forwarded.split(',')[0].trim();
  return req.ip || null;
}

async function requireAuth(req: AuthedRequest, res: express.Response, next: express.NextFunction) {
  try {
    const token = extractSessionToken(req);
    if (!token) {
      res.status(401).json({ error: 'Não autenticado' });
      return;
    }
    const user = await findValidSessionUser(token);
    if (!user) {
      res.status(401).json({ error: 'Sessão inválida ou expirada' });
      return;
    }
    req.user = user;
    req.sessionToken = token;
    next();
  } catch {
    res.status(401).json({ error: 'Não autenticado' });
  }
}

function requireAdmin(req: AuthedRequest, res: express.Response, next: express.NextFunction) {
  if (!req.user || req.user.role !== 'admin') {
    res.status(403).json({ error: 'Acesso restrito a administradores' });
    return;
  }
  next();
}

function isPublicApi(req: express.Request): boolean {
  const p = req.path;
  if (p === '/api/health') return true;
  if (p === '/api/auth/login' || p === '/api/auth/logout' || p === '/api/auth/me') return true;
  if (p.startsWith('/api/public/player/')) return true;
  return false;
}

// Broadcast live metrics every 2.2 seconds
setInterval(() => {
  const payload = store.tickLiveMetrics();
  const data = `data: ${JSON.stringify(payload)}\n\n`;
  for (const res of sseClients) {
    res.write(data);
  }
}, 2200);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    brand: 'CDC Conteúdo Digital',
    db: getDbMode(),
    tables: getTableCount(),
    totalPorts: store.getAllPorts().length,
  });
});

app.post('/api/auth/login', async (req, res) => {
  const email = String(req.body?.email || '');
  const password = String(req.body?.password || '');
  if (!email.trim() || !password) {
    res.status(400).json({ error: 'Informe e-mail e senha.' });
    return;
  }

  const user = await findUserByEmail(email);
  if (!user || !user.active || !verifyPassword(password, user.password_hash)) {
    res.status(401).json({ error: 'E-mail ou senha inválidos.' });
    return;
  }

  const token = generateSessionToken();
  await createSession({
    userId: user.id,
    token,
    ipAddress: clientIp(req),
    userAgent: typeof req.headers['user-agent'] === 'string' ? req.headers['user-agent'] : null,
  });
  await markLogin(user.id);
  await writeAuditLog({
    userId: user.id,
    action: 'login',
    entity: 'cdc_users',
    entityId: user.id,
  });

  res.setHeader('Set-Cookie', buildSessionCookie(token));
  res.json({
    ok: true,
    user: publicUser(user),
    token,
  });
});

app.post('/api/auth/logout', async (req, res) => {
  const token = extractSessionToken(req);
  if (token) {
    const user = await findValidSessionUser(token);
    await revokeSession(token);
    await writeAuditLog({
      userId: user?.id ?? null,
      action: 'logout',
      entity: 'cdc_sessions',
    });
  }
  res.setHeader('Set-Cookie', buildClearedSessionCookie());
  res.json({ ok: true });
});

app.get('/api/auth/me', async (req, res) => {
  const token = extractSessionToken(req);
  if (!token) {
    res.status(401).json({ error: 'Não autenticado' });
    return;
  }
  const user = await findValidSessionUser(token);
  if (!user) {
    res.status(401).json({ error: 'Não autenticado' });
    return;
  }
  res.json({ ok: true, user });
});

app.get('/api/public/player/:slug', (req, res) => {
  const port = store.getPortByIdOrSlug(req.params.slug);
  if (!port) {
    res.status(404).json({ error: 'Canal não encontrado' });
    return;
  }
  res.json(port);
});

app.use((req, res, next) => {
  if (!req.path.startsWith('/api')) {
    next();
    return;
  }
  if (isPublicApi(req)) {
    next();
    return;
  }
  void requireAuth(req as AuthedRequest, res, next);
});

app.get('/api/auth/users', requireAdmin, async (_req, res) => {
  const users = await listUsers();
  res.json({ users });
});

app.post('/api/auth/users', requireAdmin, async (req: AuthedRequest, res) => {
  const name = String(req.body?.name || '').trim();
  const email = String(req.body?.email || '').trim();
  const password = String(req.body?.password || '');
  const role = req.body?.role ?? 'operador';

  if (!name || !email || !password) {
    res.status(400).json({ error: 'Informe nome, e-mail e senha.' });
    return;
  }
  if (password.length < 8) {
    res.status(400).json({ error: 'A senha deve ter pelo menos 8 caracteres.' });
    return;
  }
  if (!isUserRole(role)) {
    res.status(400).json({ error: 'Perfil inválido.' });
    return;
  }

  try {
    const user = await createUser({ name, email, password, role });
    await writeAuditLog({
      userId: req.user?.id ?? null,
      action: 'create_user',
      entity: 'cdc_users',
      entityId: user.id,
      details: { email: user.email, role: user.role },
    });
    res.status(201).json({ user });
  } catch (err) {
    const status = (err as Error & { status?: number }).status || 500;
    res.status(status).json({ error: err instanceof Error ? err.message : 'Falha ao criar usuário' });
  }
});

// SSE Live Stream
app.get('/api/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  sseClients.add(res);
  const initial = store.tickLiveMetrics();
  res.write(`data: ${JSON.stringify(initial)}\n\n`);

  req.on('close', () => {
    sseClients.delete(res);
  });
});

// Overview & KPIs
app.get('/api/overview', (req, res) => {
  const resellerId = req.query.resellerId as string | undefined;
  const allPorts = store.getAllPorts();
  const filteredPorts =
    resellerId && resellerId !== 'all'
      ? allPorts.filter((p) => p.resellerId === resellerId)
      : allPorts;

  let onlinePorts = 0;
  let pausedPorts = 0;
  let offlinePorts = 0;
  let totalListeners = 0;

  for (const p of filteredPorts) {
    if (p.status === 'NO AR') onlinePorts++;
    else if (p.status === 'PAUSADO') pausedPorts++;
    else offlinePorts++;
    totalListeners += p.listeners;
  }

  const totalCommercialReach = store.state.commercials.reduce(
    (acc, c) => acc + c.audienceReach,
    0
  );

  const activity24h = [
    { hour: '00h', plays: 1840, reach: 42000 },
    { hour: '03h', plays: 1120, reach: 28500 },
    { hour: '06h', plays: 2950, reach: 78400 },
    { hour: '09h', plays: 6840, reach: 245000 },
    { hour: '12h', plays: 8920, reach: 382000 },
    { hour: '15h', plays: 9450, reach: 418000 },
    { hour: '18h', plays: 10210, reach: 496000 },
    { hour: '21h', plays: 6320, reach: 274000 },
  ];

  res.json({
    resellersCount: store.state.resellers.length,
    establishmentsCount:
      resellerId && resellerId !== 'all'
        ? store.state.establishments.filter((e) => e.resellerId === resellerId).length
        : store.state.establishments.length,
    totalPorts: filteredPorts.length,
    onlinePorts,
    pausedPorts,
    offlinePorts,
    totalListeners,
    totalInsertionsToday: store.state.totalInsertionsToday,
    totalCommercialReach,
    activity24h,
  });
});

// High-scale Ports / Channels API (supports 10,000+ ports!)
app.get('/api/ports', (req, res) => {
  const search = ((req.query.search as string) || '').trim().toLowerCase();
  const status = (req.query.status as string) || 'all';
  const resellerId = (req.query.resellerId as string) || 'all';
  const featuredOnly = req.query.featured === 'true';
  const offset = Math.max(0, Number(req.query.offset) || 0);
  const limit = Math.min(10000, Math.max(1, Number(req.query.limit) || 100));

  let list = featuredOnly ? store.state.featuredChannels : store.getAllPorts();

  if (resellerId !== 'all') {
    list = list.filter((p) => p.resellerId === resellerId);
  }
  if (status !== 'all') {
    list = list.filter((p) => p.status === status);
  }
  if (search) {
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(search) ||
        p.city.toLowerCase().includes(search) ||
        p.slug.toLowerCase().includes(search) ||
        String(p.portNumber).includes(search) ||
        p.segment.toLowerCase().includes(search)
    );
  }

  res.json({
    total: list.length,
    poolCapacity: store.getAllPorts().length,
    items: list.slice(offset, offset + limit),
  });
});

// Adjust Port Pool Scale (5,000 / 10,000 / 15,000)
app.post('/api/ports/scale', (req, res) => {
  const target = Number(req.body?.target) || 10000;
  store.rebuildPortPool(target);
  store.save();
  res.json({
    ok: true,
    totalPorts: store.getAllPorts().length,
  });
});

// Get Single Port/Channel
app.get('/api/ports/:id', (req, res) => {
  const port = store.getPortByIdOrSlug(req.params.id);
  if (!port) {
    res.status(404).json({ error: 'Porta/canal não encontrado' });
    return;
  }
  res.json(port);
});

// Create New Channel / Port
app.post('/api/ports', (req, res) => {
  const body = req.body as Partial<RadioChannel>;
  const all = store.getAllPorts();
  const nextPort = 8001 + all.length;
  const slugBase = (body.name || `canal-${nextPort}`)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

  const newChannel: RadioChannel = {
    id: `ch-${Date.now()}`,
    portNumber: nextPort,
    slug: `${slugBase}-${nextPort}`,
    name: body.name || `Novo Canal #${nextPort}`,
    subtitle: `${body.segment || 'Supermercado'} · ${body.city || 'Curitiba, PR'}`,
    segment: body.segment || 'Supermercado',
    city: body.city || 'Curitiba, PR',
    resellerId: body.resellerId || 'rev-sul',
    resellerName:
      body.resellerId === 'rev-central' ? 'Revenda Central' : 'Revenda Sul Mídia',
    status: 'NO AR',
    listeners: Math.floor(Math.random() * 60) + 18,
    currentTrack: 'Horizonte Dourado — Luna Prado',
    currentBlock: 'Musical tarde',
    genre: body.genre || 'supermercado',
    image: 'images/cat-supermercado.jpg',
    cover: 'images/cover-horizonte.jpg',
    latencyMs: 17,
    bitrateKbps: 128,
    featured: true,
  };

  store.state.featuredChannels.unshift(newChannel);
  store.state.establishments.unshift({
    id: `est-${Date.now()}`,
    name: newChannel.name,
    segment: newChannel.segment,
    city: newChannel.city,
    resellerId: newChannel.resellerId,
    resellerName: newChannel.resellerName,
    channelId: newChannel.id,
    channelName: newChannel.name,
    image: newChannel.image,
    status: 'Online',
  });
  store.rebuildPortPool(store.state.portScaleTarget + 1);
  store.save();
  res.status(201).json(newChannel);
});

// Toggle Channel Status (NO AR / PAUSADO)
app.patch('/api/ports/:id/status', (req, res) => {
  const port = store.getPortByIdOrSlug(req.params.id);
  if (!port) {
    res.status(404).json({ error: 'Canal não encontrado' });
    return;
  }
  const nextStatus = req.body?.status || (port.status === 'NO AR' ? 'PAUSADO' : 'NO AR');
  port.status = nextStatus;
  store.save();
  res.json(port);
});

// Resellers
app.get('/api/resellers', (_req, res) => {
  res.json(store.state.resellers);
});

app.post('/api/resellers', (req, res) => {
  const item = {
    id: `rev-${Date.now()}`,
    name: req.body?.name || 'Nova Revenda',
    region: req.body?.region || 'Brasil',
    contact: req.body?.contact || 'contato@revenda.com.br',
    activeChannels: Number(req.body?.activeChannels) || 10,
    status: 'Ativo' as const,
  };
  store.state.resellers.unshift(item);
  store.save();
  res.status(201).json(item);
});

// Establishments
app.get('/api/establishments', (_req, res) => {
  res.json(store.state.establishments);
});

app.post('/api/establishments', (req, res) => {
  const seg = req.body?.segment || 'Supermercado';
  const item = {
    id: `est-${Date.now()}`,
    name: req.body?.name || 'Novo Estabelecimento',
    segment: seg,
    city: req.body?.city || 'Curitiba, PR',
    resellerId: req.body?.resellerId || 'rev-sul',
    resellerName:
      req.body?.resellerId === 'rev-central' ? 'Revenda Central' : 'Revenda Sul Mídia',
    channelId: store.state.featuredChannels[0]?.id || 'ch-boacompra',
    channelName: req.body?.channelName || 'Supermercado',
    image:
      seg === 'Academia'
        ? 'images/cat-academia.jpg'
        : seg === 'Lanchonete'
          ? 'images/cat-lanchonete.jpg'
          : seg === 'Farmácia'
            ? 'images/cat-farmacia.jpg'
            : 'images/cat-supermercado.jpg',
    status: 'Online' as const,
  };
  store.state.establishments.unshift(item);
  store.save();
  res.status(201).json(item);
});

// Schedule
app.get('/api/schedule', (req, res) => {
  const channelId = req.query.channelId as string | undefined;
  const day = req.query.day as DayOfWeek | undefined;
  let items = store.state.schedule;
  if (channelId) items = items.filter((s) => s.channelId === channelId);
  if (day) items = items.filter((s) => s.day === day);
  items = [...items].sort((a, b) => a.time.localeCompare(b.time));
  res.json(items);
});

app.post('/api/schedule', (req, res) => {
  const block: ScheduleBlock = {
    id: `sch-${Date.now()}`,
    channelId: req.body?.channelId || 'ch-boacompra',
    day: req.body?.day || 'Segunda',
    time: req.body?.time || '14:00',
    title: req.body?.title || 'Novo bloco',
    type: req.body?.type || 'MÚSICA',
    durationMin: Number(req.body?.durationMin) || 30,
  };
  store.state.schedule.push(block);
  store.save();
  res.status(201).json(block);
});

app.patch('/api/schedule/:id', (req, res) => {
  const item = store.state.schedule.find((s) => s.id === req.params.id);
  if (!item) {
    res.status(404).json({ error: 'Bloco não encontrado' });
    return;
  }
  if (req.body?.time) item.time = req.body.time;
  if (req.body?.title) item.title = req.body.title;
  if (req.body?.type) item.type = req.body.type;
  if (req.body?.durationMin) item.durationMin = Number(req.body.durationMin);
  store.save();
  res.json(item);
});

app.delete('/api/schedule/:id', (req, res) => {
  store.state.schedule = store.state.schedule.filter((s) => s.id !== req.params.id);
  store.save();
  res.json({ ok: true });
});

app.post('/api/schedule/copy', (req, res) => {
  const { channelId, fromDay, toDay } = req.body as {
    channelId: string;
    fromDay: DayOfWeek;
    toDay: DayOfWeek;
  };
  const source = store.state.schedule.filter(
    (s) => s.channelId === channelId && s.day === fromDay
  );
  store.state.schedule = store.state.schedule.filter(
    (s) => !(s.channelId === channelId && s.day === toDay)
  );
  const copied = source.map((s, idx) => ({
    ...s,
    id: `sch-${channelId}-${toDay}-${Date.now()}-${idx}`,
    day: toDay,
  }));
  store.state.schedule.push(...copied);
  store.save();
  res.json({ ok: true, count: copied.length });
});

// Commercials, Offers, Jingles
app.get('/api/commercials', (_req, res) => {
  res.json({
    commercials: store.state.commercials,
    offers: store.state.offers,
    jingles: store.state.jingles,
  });
});

app.post('/api/commercials', (req, res) => {
  const item: CommercialBlock = {
    id: `com-${Date.now()}`,
    title: req.body?.title || 'Nova Campanha Comercial',
    clientName: req.body?.clientName || 'Cliente CDC',
    channelId: req.body?.channelId || 'ch-boacompra',
    channelName: req.body?.channelName || 'Supermercado',
    destination: req.body?.destination || 'Rede Nacional CDC',
    period: req.body?.period || '2026-01-01 — 2030-12-31',
    frequency: req.body?.frequency || 'A cada 3 músicas',
    status: 'Vigente',
    playsCount: Number(req.body?.playsCount) || 120,
    audienceReach: Number(req.body?.audienceReach) || 18450,
    durationSec: Number(req.body?.durationSec) || 30,
  };
  store.state.commercials.unshift(item);
  store.save();
  res.status(201).json(item);
});

app.post('/api/offers', (req, res) => {
  const item: OfferItem = {
    id: `off-${Date.now()}`,
    title: req.body?.title || 'Oferta Especial',
    description: req.body?.description || 'Aproveite hoje na loja!',
    price: req.body?.price || 'R$ 19,90',
    oldPrice: req.body?.oldPrice,
    channelId: req.body?.channelId || 'ch-boacompra',
    channelName: req.body?.channelName || 'Supermercado Boa Compra',
    badge: req.body?.badge || 'OFERTA',
    active: true,
  };
  store.state.offers.unshift(item);
  store.save();
  res.status(201).json(item);
});

app.post('/api/jingles', (req, res) => {
  const item: JingleItem = {
    id: `jng-${Date.now()}`,
    title: req.body?.title || 'Nova Vinheta IA',
    style: req.body?.style || 'Institucional · Pop',
    tag: req.body?.tag || 'VOZ IA',
    duration: req.body?.duration || '0:10',
    script: req.body?.script || 'CDC Conteúdo Digital — a voz da sua marca no ar!',
  };
  store.state.jingles.unshift(item);
  store.save();
  res.status(201).json(item);
});

app.patch('/api/commercials/:id', (req, res) => {
  const item = store.state.commercials.find((c) => c.id === req.params.id);
  if (!item) {
    res.status(404).json({ error: 'Campanha não encontrada' });
    return;
  }
  item.status = req.body?.status || (item.status === 'Vigente' ? 'Pausado' : 'Vigente');
  store.save();
  res.json(item);
});

app.delete('/api/commercials/:id', (req, res) => {
  store.state.commercials = store.state.commercials.filter((c) => c.id !== req.params.id);
  store.save();
  res.json({ ok: true });
});

app.delete('/api/offers/:id', (req, res) => {
  store.state.offers = store.state.offers.filter((o) => o.id !== req.params.id);
  store.save();
  res.json({ ok: true });
});

app.delete('/api/jingles/:id', (req, res) => {
  store.state.jingles = store.state.jingles.filter((j) => j.id !== req.params.id);
  store.save();
  res.json({ ok: true });
});

app.delete('/api/resellers/:id', (req, res) => {
  store.state.resellers = store.state.resellers.filter((r) => r.id !== req.params.id);
  store.save();
  res.json({ ok: true });
});

app.delete('/api/establishments/:id', (req, res) => {
  store.state.establishments = store.state.establishments.filter((e) => e.id !== req.params.id);
  store.save();
  res.json({ ok: true });
});

// Studio Calls
app.get('/api/studio/calls', (_req, res) => {
  res.json(store.state.studioCalls);
});

app.post('/api/studio/calls', (req: AuthedRequest, res) => {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const call: StudioCall = {
    id: `call-${Date.now()}`,
    text: req.body?.text || 'Chamada instantânea ao vivo!',
    voiceId: req.body?.voiceId || 'clara',
    voiceName: req.body?.voiceName || 'Clara',
    voiceBadge: req.body?.voiceBadge || 'VOZ IA',
    targetLabel: req.body?.targetLabel || 'Todos os canais',
    createdAt: `Hoje ${hh}:${mm}`,
    theme: req.body?.theme,
  };
  store.state.studioCalls.unshift(call);
  store.save();
  void writeAuditLog({
    userId: req.user?.id ?? null,
    action: 'studio_call',
    entity: 'cdc_studio_calls',
    entityId: call.id,
  });
  res.status(201).json(call);
});

const distDir = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      next();
      return;
    }
    if (req.path.startsWith('/api')) {
      next();
      return;
    }
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

async function bootstrap() {
  const hydrated = await initDatabase(store.state);
  store.replaceState(hydrated);
  await persistAppState(store.state);

  const PORT = Number(process.env.PORT) || 3001;
  app.listen(PORT, () => {
    console.log(`[CDC API] Servidor operacional rodando em http://localhost:${PORT}`);
    console.log(`[CDC API] Pool ativo com ${store.getAllPorts().length} portas/links prontos.`);
    console.log(`[CDC API] Banco: ${getDbMode()} · tabelas: ${getTableCount()}`);
  });
}

bootstrap().catch((err) => {
  console.error('[CDC API] Falha ao iniciar:', err);
  process.exit(1);
});
