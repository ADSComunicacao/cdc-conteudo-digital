import React, { useRef, useState } from 'react';
import {
  Users,
  Store,
  Radio,
  MonitorSmartphone,
  Sparkles,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  ExternalLink,
  Mic2,
  Plus,
  QrCode,
  CheckCircle2,
  Circle,
  ArrowUpRight,
  X,
} from 'lucide-react';
import { AmbientVideoCanvas } from '../components/AmbientVideoCanvas';
import { audioEngine } from '../engine/audioEngine';
import type { NavTab, RadioChannel, Reseller, SystemOverview } from '../types/cdc';

interface DashboardProps {
  overview: SystemOverview | null;
  resellers: Reseller[];
  selectedReseller: string;
  onSelectReseller: (id: string) => void;
  featuredChannels: RadioChannel[];
  activeChannel: RadioChannel;
  isPlaying: boolean;
  onPlayChannel: (ch: RadioChannel) => void;
  onShareChannel: (ch: RadioChannel) => void;
  onOpenStandalone: (ch: RadioChannel) => void;
  onGoToTab: (tab: NavTab) => void;
  onNewChannel: () => void;
}

const Sparkline: React.FC<{ color: string; points: number[] }> = ({ color, points }) => {
  const max = Math.max(...points);
  const min = Math.min(...points);
  const d = points
    .map((p, i) => {
      const x = (i / (points.length - 1)) * 100;
      const y = 32 - ((p - min) / (max - min || 1)) * 24;
      return `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
  return (
    <svg viewBox="0 0 100 36" className="h-9 w-24 overflow-visible">
      <path d={d} fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
};

export const Dashboard: React.FC<DashboardProps> = ({
  overview,
  resellers,
  selectedReseller,
  onSelectReseller,
  featuredChannels,
  activeChannel,
  isPlaying,
  onPlayChannel,
  onShareChannel,
  onOpenStandalone,
  onGoToTab,
  onNewChannel,
}) => {
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const [showOnboarding, setShowOnboarding] = useState(true);
  const [doneSteps, setDoneSteps] = useState<Record<string, boolean>>({});

  const markDone = (key: string) => {
    setDoneSteps((prev) => ({ ...prev, [key]: true }));
  };

  const scrollCarousel = (dir: -1 | 1) => {
    audioEngine.playSwipe();
    carouselRef.current?.scrollBy({ left: dir * 340, behavior: 'smooth' });
  };

  const onlinePct = overview
    ? Math.round((overview.onlinePorts / Math.max(1, overview.totalPorts)) * 100)
    : 98;

  const activity = overview?.activity24h || [];
  const maxPlays = Math.max(1, ...activity.map((a) => a.plays));

  const onboardingSteps = [
    {
      id: 'play',
      title: '1. Ouça uma rádio ao vivo',
      desc: 'Teste o som realista agora',
      action: () => {
        markDone('play');
        onPlayChannel(activeChannel);
      },
    },
    {
      id: 'studio',
      title: '2. Fale ao vivo com Voz IA',
      desc: 'Digite e a voz anuncia na loja',
      action: () => {
        markDone('studio');
        onGoToTab('studio');
      },
    },
    {
      id: 'commercial',
      title: '3. Veja o contador comercial',
      desc: 'Ideal para apresentar a clientes',
      action: () => {
        markDone('commercial');
        onGoToTab('commercials');
      },
    },
    {
      id: 'share',
      title: '4. Conecte o tablet da loja',
      desc: 'Gere QR Code ou envie no WhatsApp',
      action: () => {
        markDone('share');
        onShareChannel(activeChannel);
      },
    },
  ];

  const completedCount = Object.values(doneSteps).filter(Boolean).length;

  return (
    <div className="space-y-7">
      {/* Hero Banner with Realistic Studio Visual + Live Audio Canvas */}
      <section className="relative overflow-hidden rounded-3xl border border-violet-500/25 bg-[#120d22] p-6 sm:p-8 shadow-2xl">
        <img
          src="images/studio-hero.jpg"
          alt="Estúdio Central CDC"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30 mix-blend-luminosity"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0a0714] via-[#120b24]/85 to-fuchsia-950/50" />
        <AmbientVideoCanvas className="absolute inset-0 h-full w-full opacity-75" />

        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-fuchsia-500/30 bg-fuchsia-500/15 px-3 py-1 text-xs font-bold text-fuchsia-200">
              <Sparkles className="h-3.5 w-3.5 text-fuchsia-300" />
              Bem-vindo à sua central de rádio indoor
            </div>
            <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Central de Operações CDC
            </h1>
            <p className="mt-2 text-sm text-slate-300 sm:text-base">
              Controle a música, avisos por voz IA e propagandas das suas lojas de forma simples — preparado para{' '}
              <span className="font-bold text-cyan-300">
                {(overview?.totalPorts || 10000).toLocaleString('pt-BR')} portas/links simultâneos
              </span>.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <button
                onClick={() => {
                  markDone('play');
                  onPlayChannel(activeChannel);
                }}
                className="cdc-gradient cdc-glow-violet flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-white transition hover:brightness-110 active:scale-95"
              >
                {isPlaying ? <Pause className="h-4 w-4 fill-white" /> : <Play className="h-4 w-4 fill-white" />}
                {isPlaying ? 'Pausar Rádio' : 'Ouvir Rádio Agora'}
              </button>

              <button
                onClick={() => {
                  audioEngine.playClick();
                  onGoToTab('studio');
                }}
                className="flex items-center gap-2 rounded-xl border border-fuchsia-400/40 bg-fuchsia-500/15 px-4 py-2.5 text-xs font-bold text-fuchsia-100 backdrop-blur-md transition hover:bg-fuchsia-500/25"
              >
                <Mic2 className="h-4 w-4 text-fuchsia-300" />
                Chamada para todos
              </button>

              <button
                onClick={() => {
                  audioEngine.playClick();
                  onNewChannel();
                }}
                className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-2.5 text-xs font-bold text-white backdrop-blur-md transition hover:bg-white/15"
              >
                <Plus className="h-4 w-4 text-cyan-300" />
                Novo canal
              </button>

              <select
                value={selectedReseller}
                onChange={(e) => {
                  audioEngine.playClick();
                  onSelectReseller(e.target.value);
                }}
                className="rounded-xl border border-violet-400/30 bg-[#17112b]/90 px-3.5 py-2.5 text-xs font-semibold text-white outline-none focus:border-fuchsia-400"
              >
                <option value="all">Todas as revendas</option>
                {resellers.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Live Commercial Impact Highlight Box */}
          <button
            onClick={() => {
              audioEngine.playSuccess();
              onGoToTab('commercials');
            }}
            className="group relative flex flex-col items-start rounded-2xl border border-fuchsia-400/30 bg-[#150f29]/85 p-5 text-left backdrop-blur-xl transition hover:scale-[1.02] hover:border-fuchsia-400/60 lg:w-80"
          >
            <div className="flex w-full items-center justify-between">
              <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                <span className="h-2 w-2 animate-ping rounded-full bg-emerald-400" />
                Alcance Comercial Ao Vivo
              </span>
              <TrendingUp className="h-4 w-4 text-fuchsia-400 transition group-hover:translate-x-0.5" />
            </div>
            <p className="mt-2 font-display text-3xl font-black tabular-nums text-transparent bg-clip-text bg-gradient-to-r from-white via-fuchsia-200 to-cyan-300">
              {(overview?.totalCommercialReach || 3468090).toLocaleString('pt-BR')}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              pessoas impactadas nos blocos comerciais · <span className="text-emerald-300 font-semibold">clique para apresentar</span>
            </p>
          </button>
        </div>
      </section>

      {/* Beginner-Friendly Interactive Quickstart Checklist */}
      {showOnboarding && (
        <section className="rounded-3xl border border-cyan-500/25 bg-gradient-to-r from-[#130f26] via-[#15102b] to-cyan-950/20 p-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                Primeiros Passos ({completedCount}/4 concluídos)
              </p>
              <h2 className="font-display text-base font-bold text-white">
                Nunca usou um sistema de rádio indoor? Comece por aqui:
              </h2>
            </div>
            <button
              onClick={() => setShowOnboarding(false)}
              className="rounded-full bg-white/5 p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              title="Ocultar guia rápido"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
            {onboardingSteps.map((st) => {
              const done = Boolean(doneSteps[st.id]);
              return (
                <button
                  key={st.id}
                  onClick={st.action}
                  className={`flex items-start gap-3 rounded-2xl border p-3.5 text-left transition hover:scale-[1.01] ${
                    done
                      ? 'border-emerald-500/40 bg-emerald-500/10'
                      : 'border-white/10 bg-black/30 hover:border-fuchsia-400/45'
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                  ) : (
                    <Circle className="mt-0.5 h-5 w-5 shrink-0 text-violet-400" />
                  )}
                  <div>
                    <p className="text-xs font-bold text-white">{st.title}</p>
                    <p className="mt-0.5 text-[11px] text-slate-400">{st.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Clickable KPI Cards Grid */}
      <section className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 xl:grid-cols-5">
        <button
          onClick={() => {
            audioEngine.playClick();
            onGoToTab('resellers');
          }}
          className="group rounded-2xl border border-violet-500/20 bg-[#130f24] p-4 text-left transition hover:-translate-y-0.5 hover:border-violet-400/50"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span className="flex items-center gap-2">
              <Users className="h-4 w-4 text-violet-400" />
              Revendedores
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100 text-violet-300" />
          </div>
          <div className="mt-3 flex items-end justify-between">
            <div>
              <p className="font-display text-2xl font-extrabold tabular-nums">
                {overview?.resellersCount ?? 2}
              </p>
              <p className="text-[11px] text-emerald-400">Revendas ativas</p>
            </div>
            <Sparkline color="#8b5cf6" points={[10, 14, 13, 18, 22, 26]} />
          </div>
        </button>

        <button
          onClick={() => {
            audioEngine.playClick();
            onGoToTab('establishments');
          }}
          className="group rounded-2xl border border-violet-500/20 bg-[#130f24] p-4 text-left transition hover:-translate-y-0.5 hover:border-fuchsia-400/50"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span className="flex items-center gap-2">
              <Store className="h-4 w-4 text-fuchsia-400" />
              Estabelecimentos
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100 text-fuchsia-300" />
          </div>
          <div className="mt-3 flex items-end justify-between">
            <div>
              <p className="font-display text-2xl font-extrabold tabular-nums">
                {overview?.establishmentsCount ?? 7}
              </p>
              <p className="text-[11px] text-fuchsia-300">Lojas cadastradas</p>
            </div>
            <Sparkline color="#d946ef" points={[12, 19, 17, 25, 29, 34]} />
          </div>
        </button>

        <button
          onClick={() => {
            audioEngine.playClick();
            onGoToTab('channels');
          }}
          className="group rounded-2xl border border-violet-500/20 bg-[#130f24] p-4 text-left transition hover:-translate-y-0.5 hover:border-cyan-400/50"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span className="flex items-center gap-2">
              <Radio className="h-4 w-4 text-cyan-400" />
              Portas / Links
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100 text-cyan-300" />
          </div>
          <div className="mt-3 flex items-end justify-between">
            <div>
              <p className="font-display text-2xl font-extrabold tabular-nums text-cyan-300">
                {(overview?.totalPorts ?? 10000).toLocaleString('pt-BR')}
              </p>
              <p className="text-[11px] text-cyan-400/80">Cada porta = 1 rádio</p>
            </div>
            <Sparkline color="#06b6d4" points={[40, 58, 62, 75, 89, 100]} />
          </div>
        </button>

        <button
          onClick={() => {
            audioEngine.playClick();
            onGoToTab('players');
          }}
          className="group rounded-2xl border border-violet-500/20 bg-[#130f24] p-4 text-left transition hover:-translate-y-0.5 hover:border-emerald-400/50"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span className="flex items-center gap-2">
              <MonitorSmartphone className="h-4 w-4 text-emerald-400" />
              Players online
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100 text-emerald-300" />
          </div>
          <div className="mt-3 flex items-end justify-between">
            <div>
              <p className="font-display text-2xl font-extrabold tabular-nums text-emerald-300">
                {(overview?.onlinePorts ?? 9665).toLocaleString('pt-BR')}
              </p>
              <p className="text-[11px] text-emerald-400">{onlinePct}% tocando agora</p>
            </div>
            <Sparkline color="#10b981" points={[72, 78, 84, 88, 92, 98]} />
          </div>
        </button>

        <button
          onClick={() => {
            audioEngine.playClick();
            onGoToTab('commercials');
          }}
          className="group col-span-2 sm:col-span-1 rounded-2xl border border-amber-500/25 bg-[#130f24] p-4 text-left transition hover:-translate-y-0.5 hover:border-amber-400/50"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-amber-400" />
              Inserções hoje
            </span>
            <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100 text-amber-300" />
          </div>
          <div className="mt-3 flex items-end justify-between">
            <div>
              <p className="font-display text-2xl font-extrabold tabular-nums text-amber-300">
                {(overview?.totalInsertionsToday ?? 41485).toLocaleString('pt-BR')}
              </p>
              <p className="text-[11px] text-amber-300/80">Subindo em tempo real</p>
            </div>
            <Sparkline color="#f59e0b" points={[20, 35, 48, 61, 79, 96]} />
          </div>
        </button>
      </section>

      {/* Modern Tablet/iFood Swipeable Station Carousel */}
      <section>
        <div className="mb-3.5 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              Canais em Destaque — Deslize para controlar
            </h2>
            <p className="text-xs text-slate-400">
              Toque em qualquer cartão para ouvir ao vivo, gerar QR Code / WhatsApp da loja ou abrir o player
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => scrollCarousel(-1)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition hover:bg-violet-500/25"
              title="Deslizar para esquerda"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={() => scrollCarousel(1)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition hover:bg-violet-500/25"
              title="Deslizar para direita"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div
          ref={carouselRef}
          className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2"
        >
          {featuredChannels.map((ch) => {
            const isCurrent = activeChannel.id === ch.id && isPlaying;
            return (
              <div
                key={ch.id}
                className={`group relative w-[290px] sm:w-[320px] shrink-0 snap-start overflow-hidden rounded-3xl border transition-all duration-300 ${
                  isCurrent
                    ? 'border-fuchsia-400/60 bg-[#191230] shadow-xl shadow-fuchsia-600/20'
                    : 'border-violet-500/20 bg-[#130f24] hover:border-violet-400/45'
                }`}
              >
                <div className="relative h-36 overflow-hidden">
                  <img
                    src={ch.image}
                    alt={ch.name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#130f24] via-black/30 to-transparent" />

                  <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-black/65 px-2.5 py-1 text-[10px] font-bold text-emerald-300 backdrop-blur-md border border-emerald-500/30">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                    {ch.status}
                  </div>

                  <div className="absolute right-3 top-3 rounded-full bg-black/65 px-2.5 py-1 text-[10px] font-bold text-slate-200 backdrop-blur-md border border-white/10">
                    Porta {ch.portNumber}
                  </div>

                  <div className="absolute bottom-2.5 left-3 right-3">
                    <h3 className="truncate font-display text-base font-bold text-white">
                      {ch.name}
                    </h3>
                    <p className="truncate text-[11px] text-slate-300">{ch.subtitle}</p>
                  </div>
                </div>

                <div className="p-4 pt-3">
                  <div className="flex items-center justify-between rounded-xl bg-black/30 px-3 py-2 border border-white/5">
                    <div className="min-w-0">
                      <p className="text-[10px] text-slate-400">Tocando agora</p>
                      <p className="truncate text-xs font-bold text-white">{ch.currentBlock}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-display text-sm font-black tabular-nums text-cyan-300">
                        {ch.listeners.toLocaleString('pt-BR')}
                      </p>
                      <p className="text-[10px] text-slate-400">ouvintes</p>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-2">
                    <button
                      onClick={() => onPlayChannel(ch)}
                      className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
                        isCurrent
                          ? 'cdc-gradient text-white shadow-md'
                          : 'bg-white/10 text-white hover:bg-violet-500/30'
                      }`}
                    >
                      {isCurrent ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                      {isCurrent ? 'Pausar' : 'Ouvir'}
                    </button>

                    <button
                      onClick={() => {
                        audioEngine.playClick();
                        onShareChannel(ch);
                      }}
                      className="flex items-center justify-center gap-1 rounded-xl bg-white/5 py-2 text-xs font-semibold text-slate-200 border border-white/10 transition hover:bg-white/10"
                      title="QR Code e WhatsApp da loja"
                    >
                      <QrCode className="h-3.5 w-3.5 text-emerald-300" />
                      Enviar
                    </button>

                    <button
                      onClick={() => onOpenStandalone(ch)}
                      className="flex items-center justify-center gap-1 rounded-xl bg-white/5 py-2 text-xs font-semibold text-slate-200 border border-white/10 transition hover:bg-white/10"
                    >
                      <ExternalLink className="h-3.5 w-3.5 text-cyan-300" />
                      Abrir
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom Charts Row */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-3xl border border-violet-500/20 bg-[#130f24] p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-white">Atividade da Rede</h3>
              <p className="text-xs text-slate-400">
                Reproduções e blocos comerciais executados — rede global
              </p>
            </div>
            <span className="rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-300">
              Últimas 24 horas
            </span>
          </div>

          <div className="mt-6 h-48 w-full">
            <svg viewBox="0 0 600 180" className="h-full w-full overflow-visible">
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#d946ef" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              {[30, 75, 120, 160].map((y) => (
                <line
                  key={y}
                  x1="0"
                  y1={y}
                  x2="600"
                  y2={y}
                  stroke="rgba(255,255,255,0.06)"
                  strokeDasharray="4 4"
                />
              ))}
              {activity.length > 0 && (() => {
                const coords = activity.map((a, idx) => {
                  const x = (idx / (activity.length - 1)) * 580 + 10;
                  const y = 155 - (a.plays / maxPlays) * 125;
                  return { x, y, ...a };
                });
                const linePath = coords
                  .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.y}`)
                  .join(' ');
                const areaPath = `${linePath} L ${coords[coords.length - 1].x} 160 L ${coords[0].x} 160 Z`;

                return (
                  <>
                    <path d={areaPath} fill="url(#areaGrad)" />
                    <path
                      d={linePath}
                      fill="none"
                      stroke="url(#cdcPlayGrad)"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {coords.map((c) => (
                      <g key={c.hour}>
                        <circle cx={c.x} cy={c.y} r="4.5" fill="#ec4899" stroke="#fff" strokeWidth="1.5" />
                        <text x={c.x} y="176" textAnchor="middle" fill="#94a3b8" fontSize="11">
                          {c.hour}
                        </text>
                      </g>
                    ))}
                  </>
                );
              })()}
            </svg>
          </div>
        </div>

        <div className="rounded-3xl border border-violet-500/20 bg-[#130f24] p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-base font-bold text-white">Status dos Players</h3>
            <p className="text-xs text-slate-400">Saúde das portas conectadas em tempo real</p>
          </div>

          <div className="my-5 flex items-center justify-center gap-6">
            <div className="relative flex h-36 w-36 items-center justify-center">
              <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
                <circle cx="60" cy="60" r="48" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="12" />
                <circle
                  cx="60"
                  cy="60"
                  r="48"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={`${(onlinePct / 100) * 301.6} 301.6`}
                />
              </svg>
              <div className="absolute text-center">
                <p className="font-display text-2xl font-black text-white">{onlinePct}%</p>
                <p className="text-[10px] font-semibold text-emerald-400">NO AR</p>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between gap-4">
                <span className="flex items-center gap-2 text-slate-300">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  Online
                </span>
                <span className="font-bold tabular-nums text-white">
                  {(overview?.onlinePorts ?? 9665).toLocaleString('pt-BR')}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="flex items-center gap-2 text-slate-300">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  Pausados
                </span>
                <span className="font-bold tabular-nums text-white">
                  {(overview?.pausedPorts ?? 232).toLocaleString('pt-BR')}
                </span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="flex items-center gap-2 text-slate-300">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                  Offline
                </span>
                <span className="font-bold tabular-nums text-white">
                  {(overview?.offlinePorts ?? 103).toLocaleString('pt-BR')}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-200">
            Estabilidade nominal: <strong>99,9% uptime</strong> na infraestrutura CDC.
          </div>
        </div>
      </section>
    </div>
  );
};
