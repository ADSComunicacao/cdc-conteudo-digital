import React, { useEffect, useState } from 'react';
import {
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Radio,
  ExternalLink,
} from 'lucide-react';
import { audioEngine } from '../engine/audioEngine';
import type { RadioChannel } from '../types/cdc';

interface MasterPlayerBarProps {
  channel: RadioChannel;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrev: () => void;
  onOpenStandalone: (ch: RadioChannel) => void;
}

export const MasterPlayerBar: React.FC<MasterPlayerBarProps> = ({
  channel,
  isPlaying,
  onTogglePlay,
  onNext,
  onPrev,
  onOpenStandalone,
}) => {
  const [volume, setVolume] = useState(65);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState(32);
  const [bars, setBars] = useState<number[]>(Array(10).fill(0.2));

  useEffect(() => {
    const id = window.setInterval(() => {
      setBars(audioEngine.getFrequencyBars(10));
      if (isPlaying) {
        setProgress((p) => (p >= 100 ? 0 : p + 0.5));
      }
    }, 120);
    return () => clearInterval(id);
  }, [isPlaying]);

  const handleVolume = (val: number) => {
    setVolume(val);
    setMuted(val === 0);
    audioEngine.setVolume(val / 100);
  };

  const toggleMute = () => {
    if (muted) {
      setMuted(false);
      audioEngine.setVolume(volume / 100 || 0.65);
    } else {
      setMuted(true);
      audioEngine.setVolume(0);
    }
  };

  const currentSec = Math.floor((progress / 100) * 218);
  const mm = Math.floor(currentSec / 60);
  const ss = String(currentSec % 60).padStart(2, '0');

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-violet-500/20 bg-[#0b0816]/95 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* Track & Channel Info */}
        <div className="flex min-w-0 items-center gap-3 sm:w-80">
          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-violet-500/30 shadow-md">
            <img
              src={channel.cover || channel.image}
              alt={channel.name}
              className="h-full w-full object-cover"
            />
            {isPlaying && (
              <div className="absolute inset-0 flex items-end justify-center gap-[2px] bg-black/35 p-1.5">
                {bars.slice(0, 4).map((b, i) => (
                  <span
                    key={i}
                    className="w-1 rounded-full bg-gradient-to-t from-fuchsia-500 to-cyan-300 transition-all duration-100"
                    style={{ height: `${Math.round(b * 100)}%` }}
                  />
                ))}
              </div>
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className="truncate text-sm font-bold text-white">
                {channel.currentTrack.split('—')[0].trim()}
              </p>
              <span className="hidden items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300 border border-emerald-500/30 sm:inline-flex">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                NO AR
              </span>
            </div>
            <p className="truncate text-xs text-slate-400">
              {channel.name} · <span className="text-fuchsia-300">{channel.currentBlock}</span>
            </p>
          </div>
        </div>

        {/* Center Controls */}
        <div className="flex flex-1 flex-col items-center gap-1.5 max-w-xl">
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                audioEngine.playClick();
                onPrev();
              }}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
              title="Estação anterior"
            >
              <SkipBack className="h-4 w-4" />
            </button>

            <button
              onClick={() => {
                audioEngine.playClick();
                onTogglePlay();
              }}
              className="cdc-gradient cdc-glow-violet flex h-10 w-10 items-center justify-center rounded-full text-white transition active:scale-95 hover:brightness-110"
              title={isPlaying ? 'Pausar áudio' : 'Tocar rádio ao vivo'}
            >
              {isPlaying ? <Pause className="h-4 w-4 fill-white" /> : <Play className="h-4 w-4 translate-x-[1px] fill-white" />}
            </button>

            <button
              onClick={() => {
                audioEngine.playClick();
                onNext();
              }}
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
              title="Próxima estação"
            >
              <SkipForward className="h-4 w-4" />
            </button>
          </div>

          <div className="hidden w-full items-center gap-2 text-[10px] font-medium text-slate-400 sm:flex">
            <span className="w-8 text-right tabular-nums">{mm}:{ss}</span>
            <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-400 transition-all duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="w-8 tabular-nums">3:38</span>
          </div>
        </div>

        {/* Right Volume + Live Listeners + Standalone */}
        <div className="hidden items-center gap-4 md:flex">
          <div className="flex items-center gap-1.5 rounded-full bg-white/5 px-3 py-1 text-xs font-semibold text-cyan-300 border border-cyan-500/20">
            <Radio className="h-3.5 w-3.5 animate-pulse" />
            <span className="tabular-nums">{channel.listeners.toLocaleString('pt-BR')}</span>
            <span className="text-slate-400 font-normal">ouvintes</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleMute}
              className="text-slate-300 hover:text-white"
              title="Silenciar / Ativar volume"
            >
              {muted ? <VolumeX className="h-4 w-4 text-rose-400" /> : <Volume2 className="h-4 w-4" />}
            </button>
            <input
              type="range"
              min={0}
              max={100}
              value={muted ? 0 : volume}
              onChange={(e) => handleVolume(Number(e.target.value))}
              className="h-1.5 w-24 cursor-pointer accent-fuchsia-500"
            />
            <span className="w-8 text-xs tabular-nums text-slate-400">{muted ? 0 : volume}%</span>
          </div>

          <button
            onClick={() => {
              audioEngine.playClick();
              onOpenStandalone(channel);
            }}
            className="flex items-center gap-1.5 rounded-lg border border-violet-500/30 bg-violet-500/15 px-2.5 py-1.5 text-xs font-semibold text-violet-200 transition hover:bg-violet-500/25"
            title="Abrir tela limpa do Player do Estabelecimento"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Player
          </button>
        </div>
      </div>

      {/* Signature Strip */}
      <div className="hidden border-t border-white/5 bg-black/40 px-6 py-0.5 text-[10px] text-slate-500 sm:flex items-center justify-between">
        <span>CDC · Conceito de Sistema — Operação de Rádio Indoor & Streaming de Alta Escala (10.000+ portas)</span>
        <span className="font-semibold tracking-wide text-violet-300/80">CDC Conteúdo Digital</span>
      </div>
    </div>
  );
};
