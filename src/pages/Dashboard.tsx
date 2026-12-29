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
  Presentation,
  Server,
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
      <path d={d} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" />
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
    carouselRef.current?.scrollBy({ left: dir * 350, behavior: 'smooth' });
  };

  const onlinePct = overview
    ? Math.round((overview.onlinePorts / Math.max(1, overview.totalPorts)) * 100)
    : 98;

  const activity = overview?.activity24h || [];
  const maxPlays = Math.max(1, ...activity.map((a) => a.plays));

  const quickActions = [
    {
      title: 'Falar na Loja Agora',
      desc: 'Digite o aviso e a voz IA fala sem microfone',
      icon: Mic2,
      gradient: 'from-fuchsia-500 to-rose-500',
      border: 'hover:border-fuchsia-400/60',
      onClick: () => {
        markDone('studio');
        audioEngine.playClick();
        onGoToTab('studio');
      },
    },
    {
      title: 'Apresentar ao Cliente',
      desc: 'Números comerciais crescendo em tela cheia',
      icon: Presentation,
      gradient: 'from-amber-400 to-orange-500',
      border: 'hover:border-amber-400/60',
      onClick: () => {
        markDone('commercial');
        audioEngine.playSuccess();
        onGoToTab('commercials');
      },
    },
    {
      title: 'Conectar Tablet / Loja',
      desc: 'Gere QR Code ou envie o link no WhatsApp',
      icon: QrCode,
      gradient: 'from-emerald-400 to-teal-500',
      border: 'hover:border-emerald-400/60',
      onClick: () => {
        markDone('share');
        audioEngine.playClick();
        onShareChannel(activeChannel);
      },
    },
    {
      title: 'Gerenciar 10.000 Portas',
      desc: 'Todas as rádios e links em alta escala',
      icon: Server,
      gradient: 'from-cyan-400 to-violet-500',
      border: 'hover:border-cyan-400/60',
      onClick: () => {
        audioEngine.playClick();
        onGoToTab('channels');
      },
    },
  ];

  const onboardingSteps = [
    {
      id: 'play',
      title: '1. Ouvir rádio ao vivo',
      action: () => {
        markDone('play');
        onPlayChannel(activeChannel);
      },
    },
    {
      id: 'studio',
      title: '2. Testar Voz IA',
      action: () => {
        markDone('studio');
        onGoToTab('studio');
      },
    },
    {
      id: 'commercial',
      title: '3. Ver contador comercial',
      action: () => {
        markDone('commercial');
        onGoToTab('commercials');
      },
    },
    {
      id: 'share',
      title: '4. Gerar QR Code da loja',
      action: () => {
        markDone('share');
        onShareChannel(activeChannel);
      },
    },
  ];

  const completedCount = Object.values(doneSteps).filter(Boolean).length;

  return (
    <div className="space-y-7">
      {/* Cinematic Luxury Studio Hero */}
      <section className="relative overflow-hidden rounded-[32px] border border-violet-400/25 bg-[#120c24] p-6 sm:p-9 shadow-2xl">
        <img
          src="images/studio-hero.jpg"
          alt="Estúdio Central CDC"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35 mix-blend-luminosity scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#090613] via-[#120b26]/85 to-fuchsia-950/45" />
        <AmbientVideoCanvas className="absolute inset-0 h-full w-full opacity-85" />

        <div className="relative z-10 flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3.5 py-1 text-xs font-bold text-emerald-300 backdrop-blur-md">
              <span className="h-2 w-2 animate-ping rounded-full bg-emerald-400" />
              REDE NO AR · {(overview?.onlinePorts || 9665).toLocaleString('pt-BR')} LOJAS TOCANDO AGORA
            </div>

            <h1 className="mt-4 font-display text-3xl font-black tracking-tight text-white sm:text-5xl leading-[1.08]">
              Central de Operações{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-300 via-fuchsia-300 to-cyan-300">
                CDC
              </span>
            </h1>

            <p className="mt-3 text-sm text-slate-200/90 sm:text-base max-w-xl leading-relaxed">
              Sonorização inteligente, locução instantânea por Voz IA e blocos comerciais ao vivo — tudo simples de operar em até{' '}
              <strong className="text-cyan-300">
                {(overview?.totalPorts || 10000).toLocaleString('pt-BR')} portas simultâneas
              </strong>.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                onClick={() => {
                  markDone('play');
                  onPlayChannel(activeChannel);
                }}
                className="cdc-gradient cdc-glow-violet flex items-center gap-2.5 rounded-2xl px-6 py-3.5 text-sm font-extrabold text-white transition hover:scale-[1.03] active:scale-95"
              >
                {isPlaying ? <Pause className="h-4 w-4 fill-white" /> : <Play className="h-4 w-4 fill-white" />}
                {isPlaying ? 'Pausar Rádio' : 'Ouvir Rádio Agora'}
              </button>

              <button
                onClick={() => {
                  audioEngine.playClick();
                  onNewChannel();
                }}
                className="flex items-center gap-2 rounded-2xl border border-white/20 bg-white/10 px-5 py-3.5 text-xs font-bold text-white backdrop-blur-md transition hover:bg-white/15"
              >
                <Plus className="h-4 w-4 text-cyan-300" />
                Criar Novo Canal
              </button>

              <select
                value={selectedReseller}
                onChange={(e) => {
                  audioEngine.playClick();
                  onSelectReseller(e.target.value);
                }}
                className="rounded-2xl border border-violet-400/30 bg-[#150f29]/90 px-4 py-3.5 text-xs font-bold text-white outline-none focus:border-fuchsia-400 backdrop-blur-md"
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

          {/* Live Commercial Impact Glass Monitor */}
          <button
            onClick={() => {
              audioEngine.playSuccess();
              onGoToTab('commercials');
            }}
            className="group relative flex flex-col items-start rounded-3xl cdc-glass p-6 text-left transition hover:scale-[1.02] hover:border-fuchsia-400/60 lg:w-[340px]"
          >
            <div className="flex w-full items-center justify-between">
              <span className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-emerald-300">
                <Sparkles className="h-3.5 w-3.5" />
                Alcance Comercial Ao Vivo
              </span>
              <TrendingUp className="h-4 w-4 text-fuchsia-400 transition group-hover:translate-x-0.5" />
            </div>

            <p className="mt-2.5 font-display text-4xl font-black tabular-nums text-transparent bg-clip-text bg-gradient-to-r from-white via-fuchsia-200 to-cyan-300">
              {(overview?.totalCommercialReach || 3468090).toLocaleString('pt-BR')}
            </p>
            <p className="mt-1 text-xs text-slate-300">
              pessoas impactadas nos blocos comerciais
            </p>

            <div className="mt-4 flex w-full items-center justify-between rounded-2xl border border-white/10 bg-black/40 px-3.5 py-2.5 text-[11px]">
              <span className="text-emerald-300 font-bold">▲ Subindo agora</span>
              <span className="font-bold text-fuchsia-300 group-hover:underline">
                Abrir apresentação →
              </span>
            </div>
          </button>
        </div>
      </section>

      {/* Ultra-Intuitive 4-Tile Action Hub ("O que você quer fazer agora?") */}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-base font-extrabold text-white">
            O que você quer fazer agora?
          </h2>
          {showOnboarding && (
            <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400">
              <span className="text-cyan-300 font-bold">{completedCount}/4</span> passos testados
            </div>
          )}
        </div>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-4">
          {quickActions.map((act) => {
            const Icon = act.icon;
            return (
              <button
                key={act.title}
                onClick={act.onClick}
                className={`group cdc-card flex items-center gap-4 rounded-3xl p-4 text-left transition-all duration-200 hover:-translate-y-1 active:scale-[0.98] ${act.border}`}
              >
                <div
                  className={`flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${act.gradient} text-white shadow-lg transition group-hover:scale-110`}
                >
                  <Icon className="h-6 w-6" />
                </div>
                <div className="min-w-0">
                  <p className="font-display text-sm font-extrabold text-white group-hover:text-fuchsia-200 transition">
                    {act.title}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-400 leading-snug">{act.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Compact Collapsible Beginner Progress Bar */}
      {showOnboarding && (
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-cyan-500/20 bg-cyan-500/5 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-extrabold text-cyan-300 mr-1">Tour Rápido:</span>
            {onboardingSteps.map((st) => {
              const done = Boolean(doneSteps[st.id]);
              return (
                <button
                  key={st.id}
                  onClick={st.action}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                    done
                      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-200'
                      : 'border-white/10 bg-white/5 text-slate-300 hover:border-fuchsia-400/50 hover:text-white'
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Circle className="h-3.5 w-3.5 text-violet-400" />
                  )}
                  {st.title}
                </button>
              );
            })}
          </div>
          <button
            onClick={() => setShowOnboarding(false)}
            className="rounded-full p-1 text-slate-400 hover:bg-white/10 hover:text-white"
            title="Fechar tour rápido"
          >
            <X className="h-4 w-4" />
          </button>
        </section>
      )}

      {/* Tablet/iFood Swipeable Station Carousel (Featured front and center!) */}
      <section>
        <div className="mb-3.5 flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-extrabold text-white">
              Suas Rádios Ao Vivo — Deslize para controlar
            </h2>
            <p className="text-xs text-slate-400">
              Toque para ouvir, enviar o link no WhatsApp/QR Code da loja ou abrir a tela do Player
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => scrollCarousel(-1)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition hover:bg-violet-500/30 active:scale-95"
              title="Deslizar para esquerda"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={() => scrollCarousel(1)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 text-white transition hover:bg-violet-500/30 active:scale-95"
              title="Deslizar para direita"
            >
              <ChevronRight className="h-5 w-5" />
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
                className={`group relative w-[300px] sm:w-[330px] shrink-0 snap-start overflow-hidden rounded-[28px] transition-all duration-300 ${
                  isCurrent
                    ? 'border border-fuchsia-400/70 bg-[#1a1233] shadow-2xl shadow-fuchsia-600/25'
                    : 'cdc-card hover:-translate-y-1'
                }`}
              >
                <div className="relative h-40 overflow-hidden">
                  <img
                    src={ch.image}
                    alt={ch.name}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#130e24] via-black/35 to-transparent" />

                  <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-black/70 px-3 py-1 text-[10px] font-extrabold text-emerald-300 backdrop-blur-md border border-emerald-500/35">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                    {ch.status}
                  </div>

                  <div className="absolute right-3 top-3 rounded-full bg-black/70 px-2.5 py-1 text-[10px] font-bold text-cyan-200 backdrop-blur-md border border-white/15">
                    Porta {ch.portNumber}
                  </div>

                  {isCurrent && (
                    <div className="absolute right-3 bottom-12 flex items-end gap-1 rounded-xl bg-black/65 px-2.5 py-1.5 backdrop-blur-md border border-fuchsia-400/40 h-8">
                      {[0.4, 0.9, 0.6, 1].map((h, idx) => (
                        <span
                          key={idx}
                          className="eq-bar w-1 rounded-full bg-gradient-to-t from-fuchsia-500 to-cyan-300"
                          style={{ height: `${Math.round(h * 18)}px`, animationDelay: `${idx * 0.12}s` }}
                        />
                      ))}
                    </div>
                  )}

                  <div className="absolute bottom-3 left-3.5 right-3.5">
                    <h3 className="truncate font-display text-lg font-extrabold text-white">
                      {ch.name}
                    </h3>
                    <p className="truncate text-xs text-slate-300">{ch.subtitle}</p>
                  </div>
                </div>

                <div className="p-4 pt-3">
                  <div className="flex items-center justify-between rounded-2xl bg-black/35 px-3.5 py-2.5 border border-white/5">
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Tocando agora
                      </p>
                      <p className="truncate text-xs font-bold text-white">{ch.currentBlock}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-display text-base font-black tabular-nums text-cyan-300">
                        {ch.listeners.toLocaleString('pt-BR')}
                      </p>
                      <p className="text-[10px] text-slate-400">ouvintes</p>
                    </div>
                  </div>

                  <div className="mt-3 grid grid-cols-3 gap-2">
                    <button
                      onClick={() => onPlayChannel(ch)}
                      className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold transition active:scale-95 ${
                        isCurrent
                          ? 'cdc-gradient text-white shadow-lg'
                          : 'bg-white/10 text-white hover:bg-violet-500/35'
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
                      className="flex items-center justify-center gap-1 rounded-xl bg-emerald-500/10 py-2.5 text-xs font-bold text-emerald-200 border border-emerald-500/25 transition hover:bg-emerald-500/20 active:scale-95"
                      title="QR Code e WhatsApp da loja"
                    >
                      <QrCode className="h-3.5 w-3.5" />
                      Enviar
                    </button>

                    <button
                      onClick={() => onOpenStandalone(ch)}
                      className="flex items-center justify-center gap-1 rounded-xl bg-white/5 py-2.5 text-xs font-bold text-slate-200 border border-white/10 transition hover:bg-white/10 active:scale-95"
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

      {/* Clickable KPI Cards Grid */}
      <section className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 xl:grid-cols-5">
        <button
          onClick={() => {
            audioEngine.playClick();
            onGoToTab('resellers');
          }}
          className="group cdc-card rounded-2xl p-4 text-left transition hover:-translate-y-1"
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
          className="group cdc-card rounded-2xl p-4 text-left transition hover:-translate-y-1"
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
          className="group cdc-card rounded-2xl p-4 text-left transition hover:-translate-y-1"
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
          className="group cdc-card rounded-2xl p-4 text-left transition hover:-translate-y-1"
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
          className="group cdc-card col-span-2 sm:col-span-1 rounded-2xl p-4 text-left transition hover:-translate-y-1"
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

      {/* Bottom Charts Row */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2 cdc-card rounded-3xl p-5 sm:p-6">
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

        <div className="cdc-card rounded-3xl p-5 sm:p-6 flex flex-col justify-between">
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
