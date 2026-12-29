import React, { useEffect, useRef, useState } from 'react';
import { useVirtualizer } from '@tanstack/react-virtual';
import {
  Search,
  Play,
  Pause,
  ExternalLink,
  Plus,
  Server,
  LayoutGrid,
  List,
  Zap,
  CheckCircle2,
  QrCode,
  Power,
} from 'lucide-react';
import { audioEngine } from '../engine/audioEngine';
import { fetchWithFallback, localStore } from '../engine/localApi';
import type { RadioChannel } from '../types/cdc';

interface Channels10kProps {
  featuredChannels: RadioChannel[];
  activeChannel: RadioChannel;
  isPlaying: boolean;
  totalPorts: number;
  externalSearch: string;
  onPlayChannel: (ch: RadioChannel) => void;
  onToggleChannelStatus: (ch: RadioChannel) => Promise<void>;
  onShareChannel: (ch: RadioChannel) => void;
  onOpenStandalone: (ch: RadioChannel) => void;
  onNewChannel: () => void;
  onScalePool: (target: number) => Promise<void>;
  onToast: (msg: string) => void;
}

export const Channels10k: React.FC<Channels10kProps> = ({
  featuredChannels,
  activeChannel,
  isPlaying,
  totalPorts,
  externalSearch,
  onPlayChannel,
  onToggleChannelStatus,
  onShareChannel,
  onOpenStandalone,
  onNewChannel,
  onScalePool,
  onToast,
}) => {
  // Layperson-friendly default: visual Cards first, with 1-click switch to 10,000 Ports table!
  const [viewMode, setViewMode] = useState<'cards' | 'scale10k'>('cards');
  const [search, setSearch] = useState(externalSearch);
  const [statusFilter, setStatusFilter] = useState<'all' | 'NO AR' | 'PAUSADO' | 'OFFLINE'>('all');
  const [ports, setPorts] = useState<RadioChannel[]>([]);
  const [loading, setLoading] = useState(false);
  const [scaling, setScaling] = useState(false);

  const parentRef = useRef<HTMLDivElement | null>(null);

  // Sync top global search bar directly into Channels search!
  useEffect(() => {
    if (externalSearch !== search) {
      setSearch(externalSearch);
      if (externalSearch.trim()) {
        setViewMode('scale10k');
      }
    }
  }, [externalSearch]);

  const fetchPorts = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({
        limit: '10000',
        status: statusFilter,
        search,
      });
      const data = await fetchWithFallback(
        `/api/ports?${qs.toString()}`,
        undefined,
        () => localStore.getPorts({ limit: 10000, status: statusFilter, search })
      );
      setPorts(data.items || []);
    } catch {
      setPorts(featuredChannels);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const t = setTimeout(fetchPorts, 140);
    return () => clearTimeout(t);
  }, [search, statusFilter, totalPorts, featuredChannels]);

  const rowVirtualizer = useVirtualizer({
    count: ports.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 68,
    overscan: 12,
  });

  const handleScale = async (target: number) => {
    setScaling(true);
    audioEngine.playOnAirChime();
    await onScalePool(target);
    setScaling(false);
    setViewMode('scale10k');
    onToast(`Infraestrutura escalada para ${target.toLocaleString('pt-BR')} portas/links ativos!`);
  };

  const filteredCards = featuredChannels.filter((ch) => {
    if (statusFilter !== 'all' && ch.status !== statusFilter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      ch.name.toLowerCase().includes(q) ||
      ch.city.toLowerCase().includes(q) ||
      String(ch.portNumber).includes(q) ||
      ch.segment.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-bold text-cyan-300 border border-cyan-500/30">
            <Server className="h-3.5 w-3.5" />
            {totalPorts.toLocaleString('pt-BR')} PORTAS / LINKS PRONTOS
          </div>
          <h1 className="mt-2 font-display text-2xl font-extrabold text-white sm:text-3xl">
            Canais de Rádio & Portas
          </h1>
          <p className="text-sm text-slate-400">
            Cada canal gera um link exclusivo e QR Code para tocar na loja — suporte comprovado para 10.000+ portas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-xl border border-white/10 bg-[#130f24] p-1">
            <button
              onClick={() => {
                audioEngine.playClick();
                setViewMode('cards');
              }}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                viewMode === 'cards' ? 'cdc-gradient text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Cards (Fácil)
            </button>
            <button
              onClick={() => {
                audioEngine.playClick();
                setViewMode('scale10k');
              }}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                viewMode === 'scale10k' ? 'cdc-gradient text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              Todas as {totalPorts.toLocaleString('pt-BR')} Portas
            </button>
          </div>

          <button
            onClick={() => {
              audioEngine.playClick();
              onNewChannel();
            }}
            className="cdc-gradient cdc-glow-violet flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-lg"
          >
            <Plus className="h-4 w-4" />
            Novo canal
          </button>
        </div>
      </div>

      {/* Scale Capacity Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-violet-500/20 bg-[#130f24] p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-white">
              {ports.length.toLocaleString('pt-BR')} portas disponíveis sem travamento (60 FPS)
            </p>
            <p className="text-xs text-slate-400">
              Teste a escala da plataforma escolhendo a quantidade de links simultâneos:
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[5000, 10000, 15000].map((n) => (
            <button
              key={n}
              disabled={scaling}
              onClick={() => handleScale(n)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                totalPorts === n
                  ? 'cdc-gradient text-white shadow-md'
                  : 'border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10'
              }`}
            >
              {n.toLocaleString('pt-BR')} portas
            </button>
          ))}
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar loja, número da porta (ex.: 8001, 12500), cidade ou segmento..."
            className="w-full rounded-2xl border border-violet-500/20 bg-[#130f24] py-3 pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none focus:border-fuchsia-400"
          />
        </div>
        <div className="flex items-center gap-2">
          {(['all', 'NO AR', 'PAUSADO', 'OFFLINE'] as const).map((st) => (
            <button
              key={st}
              onClick={() => {
                audioEngine.playClick();
                setStatusFilter(st);
              }}
              className={`rounded-xl border px-3.5 py-2.5 text-xs font-bold transition ${
                statusFilter === st
                  ? 'border-fuchsia-400 bg-fuchsia-500/20 text-white'
                  : 'border-white/10 bg-[#130f24] text-slate-400 hover:text-white'
              }`}
            >
              {st === 'all' ? 'Todos' : st}
            </button>
          ))}
        </div>
      </div>

      {/* VIEW 1: Layperson-Friendly Visual Cards */}
      {viewMode === 'cards' ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredCards.map((ch) => {
              const playingThis = activeChannel.id === ch.id && isPlaying;
              return (
                <div
                  key={ch.id}
                  className="overflow-hidden rounded-3xl border border-violet-500/20 bg-[#130f24] transition hover:border-fuchsia-400/50"
                >
                  <div className="relative h-36">
                    <img src={ch.image} alt={ch.name} className="h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#130f24] via-black/30 to-transparent" />
                    <button
                      onClick={async () => {
                        await onToggleChannelStatus(ch);
                        onToast(
                          ch.status === 'NO AR'
                            ? `${ch.name} pausado.`
                            : `${ch.name} colocado NO AR!`
                        );
                      }}
                      className={`absolute left-3 top-3 flex items-center gap-1 rounded-full bg-black/70 px-2.5 py-1 text-[10px] font-bold backdrop-blur-md border transition hover:scale-105 ${
                        ch.status === 'NO AR'
                          ? 'text-emerald-300 border-emerald-500/35'
                          : 'text-amber-300 border-amber-500/35'
                      }`}
                      title="Clique para pausar ou reativar a transmissão"
                    >
                      <Power className="h-3 w-3" />
                      {ch.status}
                    </button>
                    <span className="absolute right-3 top-3 rounded-full bg-black/65 px-2.5 py-1 text-[10px] font-bold text-cyan-300 border border-white/10">
                      Porta {ch.portNumber}
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="font-display text-base font-bold text-white">{ch.name}</h3>
                    <p className="text-xs text-slate-400">{ch.subtitle}</p>
                    <div className="mt-3 flex items-center justify-between rounded-xl bg-black/30 px-3 py-2 text-xs">
                      <span className="truncate text-slate-300">{ch.currentBlock}</span>
                      <span className="font-bold text-cyan-300">{ch.listeners} ouvintes</span>
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      <button
                        onClick={() => onPlayChannel(ch)}
                        className={`flex items-center justify-center gap-1 rounded-xl py-2 text-xs font-bold ${
                          playingThis ? 'cdc-gradient text-white' : 'bg-white/10 text-white hover:bg-violet-500/30'
                        }`}
                      >
                        {playingThis ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                        {playingThis ? 'Pausar' : 'Ouvir'}
                      </button>
                      <button
                        onClick={() => {
                          audioEngine.playClick();
                          onShareChannel(ch);
                        }}
                        className="flex items-center justify-center gap-1 rounded-xl border border-white/10 bg-white/5 py-2 text-xs font-semibold text-emerald-200 hover:bg-white/10"
                      >
                        <QrCode className="h-3.5 w-3.5" />
                        QR / Zap
                      </button>
                      <button
                        onClick={() => onOpenStandalone(ch)}
                        className="flex items-center justify-center gap-1 rounded-xl border border-white/10 bg-white/5 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Abrir
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-center pt-2">
            <button
              onClick={() => {
                audioEngine.playSwipe();
                setViewMode('scale10k');
              }}
              className="rounded-2xl border border-cyan-400/35 bg-cyan-500/10 px-6 py-3 text-xs font-bold text-cyan-200 transition hover:bg-cyan-500/20"
            >
              Ver lista completa com todas as {totalPorts.toLocaleString('pt-BR')} portas simultâneas →
            </button>
          </div>
        </div>
      ) : (
        /* VIEW 2: High-Scale 10,000 Virtualized Ports List */
        <div className="overflow-hidden rounded-3xl border border-violet-500/25 bg-[#130f24]">
          <div className="grid grid-cols-12 gap-2 border-b border-white/10 bg-black/35 px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            <div className="col-span-2 sm:col-span-1">Porta</div>
            <div className="col-span-5 sm:col-span-4">Canal / Link</div>
            <div className="hidden sm:block sm:col-span-2">Cidade</div>
            <div className="col-span-2 sm:col-span-1">Status</div>
            <div className="hidden md:block md:col-span-1 text-right">Ouvintes</div>
            <div className="col-span-3 text-right">Ações</div>
          </div>

          {loading ? (
            <div className="py-16 text-center text-sm text-slate-400">
              Carregando pool de portas...
            </div>
          ) : ports.length === 0 ? (
            <div className="py-16 text-center text-sm text-slate-400">
              Nenhuma porta encontrada para "{search}".
            </div>
          ) : (
            <div ref={parentRef} className="h-[520px] overflow-auto">
              <div
                style={{
                  height: `${rowVirtualizer.getTotalSize()}px`,
                  width: '100%',
                  position: 'relative',
                }}
              >
                {rowVirtualizer.getVirtualItems().map((virtualRow) => {
                  const ch = ports[virtualRow.index];
                  if (!ch) return null;
                  const playingThis = activeChannel.id === ch.id && isPlaying;
                  return (
                    <div
                      key={ch.id}
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: `${virtualRow.size}px`,
                        transform: `translateY(${virtualRow.start}px)`,
                      }}
                      className="grid grid-cols-12 items-center gap-2 border-b border-white/5 px-4 text-xs transition hover:bg-violet-500/10"
                    >
                      <div className="col-span-2 sm:col-span-1 font-mono font-bold text-cyan-300">
                        :{ch.portNumber}
                      </div>
                      <div className="col-span-5 sm:col-span-4 min-w-0">
                        <p className="truncate font-bold text-white">{ch.name}</p>
                        <p className="truncate text-[11px] text-slate-400">
                          ?player={ch.slug} · <Zap className="inline h-3 w-3 text-emerald-400" />{' '}
                          {ch.latencyMs}ms
                        </p>
                      </div>
                      <div className="hidden sm:block sm:col-span-2 truncate text-slate-300">
                        {ch.city}
                      </div>
                      <div className="col-span-2 sm:col-span-1">
                        <button
                          onClick={async () => {
                            await onToggleChannelStatus(ch);
                            onToast(
                              ch.status === 'NO AR'
                                ? `Porta ${ch.portNumber} pausada.`
                                : `Porta ${ch.portNumber} colocada NO AR!`
                            );
                          }}
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold border ${
                            ch.status === 'NO AR'
                              ? 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300'
                              : ch.status === 'PAUSADO'
                                ? 'border-amber-500/35 bg-amber-500/15 text-amber-300'
                                : 'border-rose-500/35 bg-rose-500/15 text-rose-300'
                          }`}
                          title="Clique para alternar status"
                        >
                          {ch.status}
                        </button>
                      </div>
                      <div className="hidden md:block md:col-span-1 text-right font-bold tabular-nums text-white">
                        {ch.listeners}
                      </div>
                      <div className="col-span-3 flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => onPlayChannel(ch)}
                          className={`rounded-lg p-1.5 transition ${
                            playingThis
                              ? 'cdc-gradient text-white'
                              : 'bg-white/10 text-slate-200 hover:bg-violet-500/30'
                          }`}
                          title="Ouvir porta"
                        >
                          {playingThis ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                        </button>
                        <button
                          onClick={() => {
                            audioEngine.playClick();
                            onShareChannel(ch);
                          }}
                          className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-emerald-300 hover:text-white"
                          title="QR Code e WhatsApp"
                        >
                          <QrCode className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => onOpenStandalone(ch)}
                          className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-cyan-300 hover:text-white"
                          title="Abrir player standalone"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
