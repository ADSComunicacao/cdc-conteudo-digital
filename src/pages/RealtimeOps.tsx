import React from 'react';
import { Radio, Mic2, Play, Pause, ExternalLink, Copy, Zap } from 'lucide-react';
import type { RadioChannel } from '../types/cdc';

interface RealtimeOpsProps {
  channels: RadioChannel[];
  activeChannel: RadioChannel;
  isPlaying: boolean;
  totalListeners: number;
  onPlayChannel: (ch: RadioChannel) => void;
  onCopyLink: (ch: RadioChannel) => void;
  onOpenStandalone: (ch: RadioChannel) => void;
  onGoToStudio: () => void;
}

export const RealtimeOps: React.FC<RealtimeOpsProps> = ({
  channels,
  activeChannel,
  isPlaying,
  totalListeners,
  onPlayChannel,
  onCopyLink,
  onOpenStandalone,
  onGoToStudio,
}) => {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-300 border border-emerald-500/30">
            <span className="h-2 w-2 animate-ping rounded-full bg-emerald-400" />
            TRANSMISSÃO EM TEMPO REAL
          </div>
          <h1 className="mt-2 font-display text-2xl font-extrabold text-white sm:text-3xl">
            Operação Ao Vivo
          </h1>
          <p className="text-sm text-slate-400">
            Monitore a audiência instantânea e faça intervenções ao vivo em qualquer unidade.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-2xl border border-cyan-500/30 bg-cyan-500/10 px-4 py-2.5 text-right">
            <p className="text-[10px] font-bold uppercase tracking-wider text-cyan-300">
              Audiência Global Agora
            </p>
            <p className="font-display text-2xl font-black tabular-nums text-white">
              {totalListeners.toLocaleString('pt-BR')}
            </p>
          </div>
          <button
            onClick={onGoToStudio}
            className="cdc-gradient cdc-glow-violet flex items-center gap-2 rounded-2xl px-5 py-3.5 text-xs font-bold text-white shadow-xl transition hover:brightness-110"
          >
            <Mic2 className="h-4 w-4" />
            Intervir Ao Vivo
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {channels.map((ch) => {
          const playingThis = activeChannel.id === ch.id && isPlaying;
          return (
            <div
              key={ch.id}
              className={`rounded-3xl border p-5 transition ${
                playingThis
                  ? 'border-fuchsia-400/60 bg-[#18112e] shadow-xl shadow-fuchsia-600/20'
                  : 'border-violet-500/20 bg-[#130f24]'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={ch.image}
                    alt={ch.name}
                    className="h-12 w-12 rounded-2xl object-cover border border-white/10"
                  />
                  <div>
                    <h3 className="font-display text-base font-bold text-white">{ch.name}</h3>
                    <p className="text-xs text-slate-400">{ch.city} · Porta {ch.portNumber}</p>
                  </div>
                </div>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-[10px] font-bold text-emerald-300 border border-emerald-500/30">
                  {ch.status}
                </span>
              </div>

              {/* Animated VU Bars */}
              <div className="mt-4 flex items-center justify-between rounded-2xl bg-black/35 px-4 py-3 border border-white/5">
                <div className="flex items-end gap-1 h-7">
                  {[0.4, 0.85, 0.6, 1, 0.5, 0.9, 0.7].map((h, i) => (
                    <span
                      key={i}
                      className="eq-bar w-1.5 rounded-full bg-gradient-to-t from-violet-500 via-fuchsia-400 to-cyan-300"
                      style={{
                        height: `${Math.round(h * 26)}px`,
                        animationDelay: `${i * 0.11}s`,
                      }}
                    />
                  ))}
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-white">{ch.currentBlock}</p>
                  <p className="text-[11px] text-slate-400">{ch.currentTrack}</p>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1.5 text-cyan-300 font-bold">
                  <Radio className="h-3.5 w-3.5" />
                  {ch.listeners.toLocaleString('pt-BR')} ouvintes
                </span>
                <span className="flex items-center gap-1 text-emerald-300">
                  <Zap className="h-3.5 w-3.5" />
                  {ch.latencyMs}ms · {ch.bitrateKbps} kbps
                </span>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2">
                <button
                  onClick={() => onPlayChannel(ch)}
                  className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold transition ${
                    playingThis ? 'cdc-gradient text-white' : 'bg-white/10 text-white hover:bg-violet-500/30'
                  }`}
                >
                  {playingThis ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  {playingThis ? 'Pausar' : 'Monitorar'}
                </button>
                <button
                  onClick={() => onCopyLink(ch)}
                  className="flex items-center justify-center gap-1 rounded-xl border border-white/10 bg-white/5 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copiar
                </button>
                <button
                  onClick={() => onOpenStandalone(ch)}
                  className="flex items-center justify-center gap-1 rounded-xl border border-white/10 bg-white/5 py-2 text-xs font-semibold text-slate-200 hover:bg-white/10"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Player
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
