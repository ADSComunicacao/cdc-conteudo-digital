import type {
  CommercialBlock,
  DayOfWeek,
  Establishment,
  JingleItem,
  LiveTickPayload,
  OfferItem,
  RadioChannel,
  Reseller,
  ScheduleBlock,
  StudioCall,
  SystemOverview,
} from '../types/cdc';

const STORAGE_KEY = 'cdc_conteudo_digital_state_v2';

interface LocalState {
  resellers: Reseller[];
  establishments: Establishment[];
  featuredChannels: RadioChannel[];
  schedule: ScheduleBlock[];
  commercials: CommercialBlock[];
  offers: OfferItem[];
  jingles: JingleItem[];
  studioCalls: StudioCall[];
  portScaleTarget: number;
  totalInsertionsToday: number;
}

const CITIES = [
  'Curitiba, PR',
  'Londrina, PR',
  'Maringá, PR',
  'Cascavel, PR',
  'Joinville, SC',
  'Florianópolis, SC',
  'Blumenau, SC',
  'Porto Alegre, RS',
  'São Paulo, SP',
  'Campinas, SP',
  'Belo Horizonte, MG',
  'Goiânia, GO',
];

const SEGMENTS: Establishment['segment'][] = [
  'Supermercado',
  'Academia',
  'Lanchonete',
  'Farmácia',
  'Empório',
  'Hotel',
  'Rádio Web',
];

const SEGMENT_IMAGES: Record<Establishment['segment'], string> = {
  Supermercado: 'images/cat-supermercado.jpg',
  Academia: 'images/cat-academia.jpg',
  Lanchonete: 'images/cat-lanchonete.jpg',
  Farmácia: 'images/cat-farmacia.jpg',
  Empório: 'images/cat-supermercado.jpg',
  Hotel: 'images/studio-hero.jpg',
  'Rádio Web': 'images/studio-hero.jpg',
};

const TRACKS = [
  'Horizonte Dourado — Luna Prado',
  'Energia Máxima — Workout Hits',
  'Brisa Urbana — Lounge Varejo',
  'Sertanejo Top — Acústico Brasil',
  'Pop Comercial — Radar CDC',
  'Noite Neon — Studio Mix',
];

const BLOCKS = [
  'Bloco comercial tarde',
  'Musical manhã',
  'Ofertas relâmpago',
  'Vinheta institucional',
  'Bloco comercial noite',
];

function createSeedState(): LocalState {
  const resellers: Reseller[] = [
    {
      id: 'rev-sul',
      name: 'Revenda Sul Mídia',
      region: 'Sul do Brasil (PR / SC / RS)',
      contact: 'contato@sulmidia.com.br',
      activeChannels: 6240,
      status: 'Ativo',
    },
    {
      id: 'rev-central',
      name: 'Revenda Central',
      region: 'Sudeste & Centro-Oeste',
      contact: 'operacao@revendacentral.com.br',
      activeChannels: 3760,
      status: 'Ativo',
    },
  ];

  const featuredChannels: RadioChannel[] = [
    {
      id: 'ch-boacompra',
      portNumber: 8001,
      slug: 'supermercado-boa-compra',
      name: 'Supermercado Boa Compra',
      subtitle: 'Supermercado · Filial Centro',
      segment: 'Supermercado',
      city: 'Curitiba, PR',
      resellerId: 'rev-sul',
      resellerName: 'Revenda Sul Mídia',
      status: 'NO AR',
      listeners: 195,
      currentTrack: 'Horizonte Dourado — Luna Prado',
      currentBlock: 'Bloco comercial tarde',
      genre: 'supermercado',
      image: 'images/cat-supermercado.jpg',
      cover: 'images/cover-horizonte.jpg',
      latencyMs: 18,
      bitrateKbps: 128,
      featured: true,
    },
    {
      id: 'ch-vitalfit',
      portNumber: 8002,
      slug: 'academia-vital-fit',
      name: 'Academia Vital Fit',
      subtitle: 'Academia · Unidade Norte',
      segment: 'Academia',
      city: 'Londrina, PR',
      resellerId: 'rev-sul',
      resellerName: 'Revenda Sul Mídia',
      status: 'NO AR',
      listeners: 56,
      currentTrack: 'Energia Máxima — Workout Hits',
      currentBlock: 'Bloco comercial tarde',
      genre: 'workout',
      image: 'images/cat-academia.jpg',
      cover: 'images/cat-academia.jpg',
      latencyMs: 21,
      bitrateKbps: 192,
      featured: true,
    },
    {
      id: 'ch-saborcia',
      portNumber: 8003,
      slug: 'lanchonete-sabor-cia',
      name: 'Lanchonete Sabor & Cia',
      subtitle: 'Lanchonete · Shopping Park',
      segment: 'Lanchonete',
      city: 'Curitiba, PR',
      resellerId: 'rev-sul',
      resellerName: 'Revenda Sul Mídia',
      status: 'NO AR',
      listeners: 34,
      currentTrack: 'Brisa Urbana — Lounge Varejo',
      currentBlock: 'Bloco comercial tarde',
      genre: 'pop',
      image: 'images/cat-lanchonete.jpg',
      cover: 'images/cat-lanchonete.jpg',
      latencyMs: 16,
      bitrateKbps: 128,
      featured: true,
    },
    {
      id: 'ch-sulmidiaweb',
      portNumber: 8004,
      slug: 'radio-sul-midia-web',
      name: 'Rádio Sul Mídia Web',
      subtitle: 'Rádio web · Streaming online',
      segment: 'Rádio Web',
      city: 'Curitiba, PR',
      resellerId: 'rev-sul',
      resellerName: 'Revenda Sul Mídia',
      status: 'NO AR',
      listeners: 303,
      currentTrack: 'Pop Comercial — Radar CDC',
      currentBlock: 'Bloco comercial tarde',
      genre: 'pop',
      image: 'images/studio-hero.jpg',
      cover: 'images/cover-horizonte.jpg',
      latencyMs: 14,
      bitrateKbps: 256,
      featured: true,
    },
    {
      id: 'ch-farmacia',
      portNumber: 8005,
      slug: 'farmacia-central',
      name: 'Farmácia Central',
      subtitle: 'Farmácia · Avenida Brasil',
      segment: 'Farmácia',
      city: 'Maringá, PR',
      resellerId: 'rev-central',
      resellerName: 'Revenda Central',
      status: 'NO AR',
      listeners: 48,
      currentTrack: 'Bem-Estar Suave — Pop Comercial',
      currentBlock: 'Musical tarde',
      genre: 'supermercado',
      image: 'images/cat-farmacia.jpg',
      cover: 'images/cat-farmacia.jpg',
      latencyMs: 24,
      bitrateKbps: 128,
      featured: true,
    },
    {
      id: 'ch-emporio',
      portNumber: 8006,
      slug: 'emporio-do-campo',
      name: 'Empório do Campo',
      subtitle: 'Empório · Matriz',
      segment: 'Empório',
      city: 'Cascavel, PR',
      resellerId: 'rev-central',
      resellerName: 'Revenda Central',
      status: 'NO AR',
      listeners: 72,
      currentTrack: 'Raiz & Viola — Sertanejo Top',
      currentBlock: 'Ofertas da semana',
      genre: 'sertanejo',
      image: 'images/cat-supermercado.jpg',
      cover: 'images/cover-horizonte.jpg',
      latencyMs: 22,
      bitrateKbps: 128,
      featured: true,
    },
    {
      id: 'ch-horizonte',
      portNumber: 8007,
      slug: 'mercado-horizonte',
      name: 'Mercado Horizonte',
      subtitle: 'Supermercado · Rede Sul',
      segment: 'Supermercado',
      city: 'Joinville, SC',
      resellerId: 'rev-sul',
      resellerName: 'Revenda Sul Mídia',
      status: 'NO AR',
      listeners: 164,
      currentTrack: 'Horizonte Dourado — Luna Prado',
      currentBlock: 'Festival de descontos',
      genre: 'supermercado',
      image: 'images/cat-supermercado.jpg',
      cover: 'images/cover-horizonte.jpg',
      latencyMs: 19,
      bitrateKbps: 128,
      featured: true,
    },
  ];

  const establishments: Establishment[] = featuredChannels.map((ch, idx) => ({
    id: `est-${idx + 1}`,
    name: ch.name,
    segment: ch.segment,
    city: ch.city,
    resellerId: ch.resellerId,
    resellerName: ch.resellerName,
    channelId: ch.id,
    channelName: ch.name,
    image: ch.image,
    status: 'Online',
  }));

  const defaultDayBlocks: Omit<ScheduleBlock, 'id' | 'channelId' | 'day'>[] = [
    { time: '07:00', title: 'Vinheta de abertura', type: 'JINGLE', durationMin: 5 },
    { time: '07:05', title: 'Musical manhã', type: 'MÚSICA', durationMin: 115 },
    { time: '09:00', title: 'Bloco comercial manhã', type: 'BLOCO COMERCIAL', durationMin: 15 },
    { time: '10:30', title: 'Chamada surpresa IA', type: 'CHAMADA', durationMin: 5 },
    { time: '12:00', title: 'Ao vivo: ofertas do almoço', type: 'AO VIVO', durationMin: 30 },
    { time: '13:00', title: 'Musical tarde', type: 'MÚSICA', durationMin: 120 },
    { time: '15:00', title: 'Bloco comercial tarde', type: 'BLOCO COMERCIAL', durationMin: 20, isNowPlaying: true },
    { time: '17:30', title: 'Jingle Ano Novo', type: 'JINGLE', durationMin: 5 },
    { time: '17:35', title: 'Musical fim de tarde', type: 'MÚSICA', durationMin: 145 },
    { time: '20:00', title: 'Bloco comercial noite', type: 'BLOCO COMERCIAL', durationMin: 10 },
    { time: '20:10', title: 'Musical noite', type: 'MÚSICA', durationMin: 110 },
    { time: '22:00', title: 'Encerramento institucional', type: 'CHAMADA', durationMin: 5 },
  ];

  const days: DayOfWeek[] = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];
  const schedule: ScheduleBlock[] = [];
  for (const ch of featuredChannels) {
    for (const day of days) {
      defaultDayBlocks.forEach((b, i) => {
        schedule.push({ id: `sch-${ch.id}-${day}-${i}`, channelId: ch.id, day, ...b });
      });
    }
  }

  const commercials: CommercialBlock[] = [
    {
      id: 'com-1',
      title: 'Ofertas da semana',
      clientName: 'Supermercado Boa Compra',
      channelId: 'ch-boacompra',
      channelName: 'Supermercado',
      destination: 'Supermercado Boa Compra + Rede Sul',
      period: '2026-01-01 — 2030-12-31',
      frequency: 'A cada 3 músicas',
      status: 'Vigente',
      playsCount: 14820,
      audienceReach: 1428650,
      durationSec: 30,
    },
    {
      id: 'com-2',
      title: 'Festival de descontos',
      clientName: 'Mercado Horizonte',
      channelId: 'ch-horizonte',
      channelName: 'Supermercado',
      destination: 'Mercado Horizonte + 120 portas',
      period: '2026-01-01 — 2030-12-31',
      frequency: 'A cada 3 músicas',
      status: 'Vigente',
      playsCount: 11340,
      audienceReach: 984210,
      durationSec: 25,
    },
    {
      id: 'com-3',
      title: 'Plano anual Vita',
      clientName: 'Academia Vital Fit',
      channelId: 'ch-vitalfit',
      channelName: 'Workout Hits',
      destination: 'Academia Vital Fit + Rede Fitness',
      period: '2026-01-01 — 2030-12-31',
      frequency: 'A cada 2 músicas',
      status: 'Vigente',
      playsCount: 8915,
      audienceReach: 642890,
      durationSec: 20,
    },
    {
      id: 'com-4',
      title: 'Combo Especial Lanche + Suco',
      clientName: 'Lanchonete Sabor & Cia',
      channelId: 'ch-saborcia',
      channelName: 'Pop Comercial',
      destination: 'Shopping Park + Praça Alimentação',
      period: '2026-01-01 — 2030-12-31',
      frequency: 'A cada 4 músicas',
      status: 'Vigente',
      playsCount: 6410,
      audienceReach: 412340,
      durationSec: 15,
    },
  ];

  const offers: OfferItem[] = [
    {
      id: 'off-1',
      title: 'Picanha Bovina Selecionada kg',
      description: 'Oferta válida hoje no açougue do Supermercado Boa Compra.',
      price: 'R$ 54,90',
      oldPrice: 'R$ 69,90',
      channelId: 'ch-boacompra',
      channelName: 'Supermercado Boa Compra',
      badge: 'OFERTA RELÂMPAGO',
      active: true,
    },
    {
      id: 'off-2',
      title: 'Matrícula Grátis Plano Anual',
      description: 'Comece hoje na Academia Vital Fit com avaliação física inclusa.',
      price: 'R$ 99,90/mês',
      oldPrice: 'R$ 139,90/mês',
      channelId: 'ch-vitalfit',
      channelName: 'Academia Vital Fit',
      badge: 'DESTAQUE',
      active: true,
    },
    {
      id: 'off-3',
      title: 'Combo Artesanal + Batata Rústica',
      description: 'Peça no balcão da Lanchonete Sabor & Cia e ganhe refrigerante.',
      price: 'R$ 29,90',
      oldPrice: 'R$ 38,00',
      channelId: 'ch-saborcia',
      channelName: 'Lanchonete Sabor & Cia',
      badge: 'ALMOÇO',
      active: true,
    },
  ];

  const jingles: JingleItem[] = [
    {
      id: 'jng-1',
      title: 'Vinheta Sul Mídia',
      style: 'Institucional · Pop',
      tag: 'CANTADO',
      duration: '0:10',
      script: 'Você está ouvindo a rede Sul Mídia, conectando música, energia e grandes ofertas no seu dia!',
    },
    {
      id: 'jng-2',
      title: 'Abertura CDC Conteúdo Digital',
      style: 'Corporativo · Moderno',
      tag: 'VINHETA',
      duration: '0:08',
      script: 'CDC Conteúdo Digital — a sonorização inteligente que transforma o ambiente da sua loja!',
    },
    {
      id: 'jng-3',
      title: 'Chamada Oferta Relâmpago IA',
      style: 'Varejo · Animado',
      tag: 'VOZ IA',
      duration: '0:12',
      script: 'Atenção clientes! Nos próximos trinta minutos, ofertas imperdíveis esperam por você nos corredores!',
    },
  ];

  const studioCalls: StudioCall[] = [
    {
      id: 'call-1',
      text: 'Nossos canais desejam boas festas e ótimas compras a todos os clientes!',
      voiceId: 'marcos',
      voiceName: 'Marcos',
      voiceBadge: 'COM LOCUTOR',
      targetLabel: 'Todos os canais',
      createdAt: 'Hoje 09:05',
      theme: 'Boas-vindas',
    },
    {
      id: 'call-2',
      text: 'Atenção! O setor de padaria acabou de tirar pão francês quentinho do forno. Aproveite!',
      voiceId: 'clara',
      voiceName: 'Clara',
      voiceBadge: 'VOZ IA',
      targetLabel: 'Supermercado Boa Compra',
      createdAt: 'Hoje 11:20',
      theme: 'Ofertas do dia',
    },
  ];

  return {
    resellers,
    establishments,
    featuredChannels,
    schedule,
    commercials,
    offers,
    jingles,
    studioCalls,
    portScaleTarget: 10000,
    totalInsertionsToday: 41485,
  };
}

class LocalCDCStore {
  public state: LocalState;
  private pool: RadioChannel[] = [];

  constructor() {
    this.state = this.load();
    this.rebuildPool(this.state.portScaleTarget);
  }

  private load(): LocalState {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw) as LocalState;
    } catch {
      // Ignore storage error
    }
    return createSeedState();
  }

  public save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // Ignore storage quota
    }
  }

  public rebuildPool(target: number) {
    const safeTarget = Math.max(this.state.featuredChannels.length, Math.min(20000, target));
    this.state.portScaleTarget = safeTarget;
    const generated: RadioChannel[] = [...this.state.featuredChannels];
    for (let i = generated.length; i < safeTarget; i++) {
      const portNumber = 8001 + i;
      const seg = SEGMENTS[i % SEGMENTS.length];
      const city = CITIES[i % CITIES.length];
      const isSul = i % 3 !== 0;
      const isOffline = i % 97 === 0;
      const isPaused = !isOffline && i % 43 === 0;
      generated.push({
        id: `port-${portNumber}`,
        portNumber,
        slug: `cdc-porta-${portNumber}`,
        name: `${seg} Rede CDC #${String(i + 1).padStart(4, '0')}`,
        subtitle: `${seg} · Porta ${portNumber}`,
        segment: seg,
        city,
        resellerId: isSul ? 'rev-sul' : 'rev-central',
        resellerName: isSul ? 'Revenda Sul Mídia' : 'Revenda Central',
        status: isOffline ? 'OFFLINE' : isPaused ? 'PAUSADO' : 'NO AR',
        listeners: isOffline ? 0 : 12 + ((i * 17) % 145),
        currentTrack: TRACKS[i % TRACKS.length],
        currentBlock: BLOCKS[i % BLOCKS.length],
        genre: (['supermercado', 'workout', 'pop', 'sertanejo'] as const)[i % 4],
        image: SEGMENT_IMAGES[seg],
        cover: 'images/cover-horizonte.jpg',
        latencyMs: isOffline ? 0 : 12 + (i % 28),
        bitrateKbps: i % 5 === 0 ? 192 : 128,
        featured: false,
      });
    }
    this.pool = generated;
  }

  public seedScheduleForChannel(channelId: string) {
    const days: DayOfWeek[] = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];
    const starter: Omit<ScheduleBlock, 'id' | 'channelId' | 'day'>[] = [
      { time: '08:00', title: 'Vinheta de abertura', type: 'JINGLE', durationMin: 5 },
      { time: '08:05', title: 'Musical manhã', type: 'MÚSICA', durationMin: 115 },
      { time: '10:00', title: 'Bloco comercial manhã', type: 'BLOCO COMERCIAL', durationMin: 15 },
      { time: '14:00', title: 'Musical tarde', type: 'MÚSICA', durationMin: 120 },
      { time: '16:00', title: 'Bloco comercial tarde', type: 'BLOCO COMERCIAL', durationMin: 15, isNowPlaying: true },
      { time: '19:00', title: 'Encerramento institucional', type: 'CHAMADA', durationMin: 5 },
    ];
    for (const day of days) {
      starter.forEach((b, idx) => {
        this.state.schedule.push({
          id: `sch-${channelId}-${day}-${Date.now()}-${idx}`,
          channelId,
          day,
          ...b,
        });
      });
    }
  }

  public getOverview(resellerId = 'all'): SystemOverview {
    const filtered =
      resellerId !== 'all' ? this.pool.filter((p) => p.resellerId === resellerId) : this.pool;
    let onlinePorts = 0;
    let pausedPorts = 0;
    let offlinePorts = 0;
    let totalListeners = 0;
    for (const p of filtered) {
      if (p.status === 'NO AR') onlinePorts++;
      else if (p.status === 'PAUSADO') pausedPorts++;
      else offlinePorts++;
      totalListeners += p.listeners;
    }
    return {
      resellersCount: this.state.resellers.length,
      establishmentsCount:
        resellerId !== 'all'
          ? this.state.establishments.filter((e) => e.resellerId === resellerId).length
          : this.state.establishments.length,
      totalPorts: filtered.length,
      onlinePorts,
      pausedPorts,
      offlinePorts,
      totalListeners,
      totalInsertionsToday: this.state.totalInsertionsToday,
      totalCommercialReach: this.state.commercials.reduce((a, c) => a + c.audienceReach, 0),
      activity24h: [
        { hour: '00h', plays: 1840, reach: 42000 },
        { hour: '03h', plays: 1120, reach: 28500 },
        { hour: '06h', plays: 2950, reach: 78400 },
        { hour: '09h', plays: 6840, reach: 245000 },
        { hour: '12h', plays: 8920, reach: 382000 },
        { hour: '15h', plays: 9450, reach: 418000 },
        { hour: '18h', plays: 10210, reach: 496000 },
        { hour: '21h', plays: 6320, reach: 274000 },
      ],
    };
  }

  public getPorts(params: {
    search?: string;
    status?: string;
    resellerId?: string;
    featured?: boolean;
    limit?: number;
  }) {
    let list = params.featured ? this.state.featuredChannels : this.pool;
    if (params.resellerId && params.resellerId !== 'all') {
      list = list.filter((p) => p.resellerId === params.resellerId);
    }
    if (params.status && params.status !== 'all') {
      list = list.filter((p) => p.status === params.status);
    }
    if (params.search?.trim()) {
      const q = params.search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q) ||
          p.slug.toLowerCase().includes(q) ||
          String(p.portNumber).includes(q) ||
          p.segment.toLowerCase().includes(q)
      );
    }
    return {
      total: list.length,
      poolCapacity: this.pool.length,
      items: list.slice(0, params.limit || 10000),
    };
  }

  public getPortByKey(key: string) {
    return (
      this.state.featuredChannels.find(
        (c) => c.id === key || c.slug === key || String(c.portNumber) === key
      ) ||
      this.pool.find((c) => c.id === key || c.slug === key || String(c.portNumber) === key)
    );
  }

  public tick(): LiveTickPayload {
    const featuredListeners: Record<string, number> = {};
    for (const ch of this.state.featuredChannels) {
      if (ch.status === 'NO AR') {
        ch.listeners = Math.max(15, ch.listeners + Math.floor(Math.random() * 7) - 2);
      }
      featuredListeners[ch.id] = ch.listeners;
    }
    const commercialUpdates: Record<string, { playsCount: number; audienceReach: number }> = {};
    let totalReach = 0;
    for (const com of this.state.commercials) {
      if (com.status === 'Vigente') {
        const newPlays = Math.floor(Math.random() * 4) + 1;
        const newReach = newPlays * (Math.floor(Math.random() * 85) + 42);
        com.playsCount += newPlays;
        com.audienceReach += newReach;
        this.state.totalInsertionsToday += newPlays;
      }
      commercialUpdates[com.id] = { playsCount: com.playsCount, audienceReach: com.audienceReach };
      totalReach += com.audienceReach;
    }
    let totalListeners = 0;
    for (let i = 0; i < this.pool.length; i++) totalListeners += this.pool[i].listeners;
    return {
      timestamp: new Date().toISOString(),
      totalListeners,
      totalInsertionsToday: this.state.totalInsertionsToday,
      totalCommercialReach: totalReach,
      featuredListeners,
      commercialUpdates,
    };
  }
}

export const localStore = new LocalCDCStore();

export const UNAUTH_EVENT = 'cdc:unauthenticated';

let backendActive = false;

export function isBackendActive(): boolean {
  return backendActive;
}

export function setBackendActive(value: boolean): void {
  backendActive = value;
}

export class UnauthenticatedError extends Error {
  constructor(message = 'Não autenticado') {
    super(message);
    this.name = 'UnauthenticatedError';
  }
}

export function isUnauthenticatedError(err: unknown): boolean {
  return err instanceof UnauthenticatedError || (err instanceof Error && err.name === 'UnauthenticatedError');
}

function notifyUnauthenticated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(UNAUTH_EVENT));
  }
}

/**
 * Helper: tries live Express API when running locally; seamlessly uses localStore on GitHub Pages / static hosting.
 * When the backend is active, HTTP 401 is never masked with local data.
 */
export async function fetchWithFallback<T>(
  url: string,
  options: RequestInit | undefined,
  fallback: () => T
): Promise<T> {
  try {
    const res = await fetch(url, {
      ...options,
      credentials: 'include',
    });
    backendActive = true;
    const contentType = res.headers.get('content-type') || '';
    if (res.status === 401) {
      notifyUnauthenticated();
      throw new UnauthenticatedError();
    }
    if (!res.ok || !contentType.includes('application/json')) {
      return fallback();
    }
    return (await res.json()) as T;
  } catch (err) {
    if (isUnauthenticatedError(err)) throw err;
    return fallback();
  }
}
