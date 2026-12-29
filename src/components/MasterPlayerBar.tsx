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
  QrCode,
  Music,
} from 'lucide-react';
import { audioEngine } from '../engine/audioEngine';
import type { MusicGenre, RadioChannel } from '../types/cdc';

interface MasterPlayerBarProps {
  channel: RadioChannel;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onNext: () => void;
  onPrev: () => void;
  onOpenStandalone: (ch: RadioChannel) => void;
  onShareChannel: (ch: RadioChannel) => void;
  onChangeGenre?: (genre: MusicGenre) => void;
}

const GENRE_LABELS: { id: MusicGenre; label: string }[] = [
  { id: 'supermercado', label: 'Lounge' },
  { id: 'workout', label: 'Workout' },
  { id: 'pop', label: 'Pop' },
  { id: 'sertanejo', label: 'Acústico' },
];

export const MasterPlayerBar: React.FC<MasterPlayerBarProps> = ({
  channel,
  isPlaying,
  onTogglePlay,
  onNext,
  onPrev,
  onOpenStandalone,
  onShareChannel,
}) => {
  const [volume, setVolume] = useState(65);
  const [muted, setMuted] = useState(false);
  const [progress, setProgress] = useState(34);
  const [activeGenre, setActiveGenre] = useState<MusicGenre>(channel.genre);
  const [bars, setBars] = useState<number[]>(Array(14).fill(0.18));

  useEffect(() => {
    setActiveGenre(channel.genre);
  }, [channel.genre]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setBars(audioEngine.getFrequencyBars(14));
      if (isPlaying) {
        setProgress((p) => (p >= 100 ? 0 : p + 0.45));
      }
    }, 110);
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

  const switchGenre = (g: MusicGenre) => {
    audioEngine.playClick();
    setActiveGenre(g);
    if (isPlaying) {
      audioEngine.startMusic(g);
    } else {
      audioEngine.currentGenre = g;
    }
  };

  const currentSec = Math.floor((progress / 100) * 218);
  const mm = Math.floor(currentSec / 60);
  const ss = String(currentSec % 60).padStart(2, '0');

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 px-2 pb-2 pt-1 sm:px-4 sm:pb-3 pointer-events-none">
      <div className="pointer-events-auto mx-auto max-w-[1480px] rounded-2xl sm:rounded-3xl cdc-glass overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 sm:px-5">
          {/* Left: Cover + Track + Live Badge */}
          <div className="flex min-w-0 items-center gap-3 sm:w-72 lg:w-80">
            <div
              className={`relative h-12 w-12 shrink-0 overflow-hidden rounded-2xl border transition-all ${
                isPlaying
                  ? 'border-fuchsia-400/70 shadow-lg shadow-fuchsia-500/35'
                  : 'border-violet-500/30'
              }`}
            >
              <img
                src={channel.cover || channel.image}
                alt={channel.name}
                className="h-full w-full object-cover"
              />
              {isPlaying && (
                <div className="absolute inset-0 flex items-end justify-center gap-[2px] bg-black/40 p-1.5">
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
                <span className="hidden items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[9px] font-extrabold text-emerald-300 border border-emerald-500/30 sm:inline-flex">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                  NO AR
                </span>
              </div>
              <p className="truncate text-xs text-slate-400">
                {channel.name} · <span className="text-fuchsia-300 font-medium">{channel.currentBlock}</span>
              </p>
            </div>
          </div>

          {/* Center: Controls + Progress + Genre Mood Switcher */}
          <div className="flex flex-1 flex-col items-center gap-1.5 max-w-xl">
            <div className="flex items-center gap-2.5 sm:gap-4">
              <button
                onClick={() => {
                  audioEngine.playClick();
                  onPrev();
                }}
                className="rounded-xl p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
                title="Estação anterior"
              >
                <SkipBack className="h-4 w-4" />
              </button>

              <button
                onClick={() => {
                  audioEngine.playClick();
                  onTogglePlay();
                }}
                className="cdc-gradient cdc-glow-violet flex h-11 w-11 items-center justify-center rounded-full text-white transition active:scale-95 hover:scale-105"
                title={isPlaying ? 'Pausar rádio' : 'Tocar rádio ao vivo'}
              >
                {isPlaying ? (
                  <Pause className="h-4 w-4 fill-white" />
                ) : (
                  <Play className="h-4 w-4 translate-x-[1px] fill-white" />
                )}
              </button>

              <button
                onClick={() => {
                  audioEngine.playClick();
                  onNext();
                }}
                className="rounded-xl p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
                title="Próxima estação"
              >
                <SkipForward className="h-4 w-4" />
              </button>

              {/* Quick 1-click Music Mood Switcher (Desktop) */}
              <div className="hidden xl:flex items-center gap-1 rounded-full border border-white/10 bg-black/35 p-1 ml-2">
                <Music className="h-3 w-3 text-violet-400 ml-1.5 mr-0.5" />
                {GENRE_LABELS.map((g) => (
                  <button
                    key={g.id}
                    onClick={() => switchGenre(g.id)}
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold transition ${
                      activeGenre === g.id
                        ? 'bg-fuchsia-500/30 text-white border border-fuchsia-400/40'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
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

          {/* Right: Live Spectrum + Listeners + Volume + QR + Player */}
          <div className="hidden items-center gap-3 md:flex">
            {/* Live Reactive Mini Spectrum */}
            <div className="hidden lg:flex items-end gap-[2px] h-6 px-2">
              {bars.slice(0, 10).map((b, i) => (
                <span
                  key={i}
                  className="w-1 rounded-full bg-gradient-to-t from-violet-500 via-fuchsia-400 to-cyan-300 transition-all duration-100"
                  style={{ height: `${Math.max(18, Math.round(b * 100))}%` }}
                />
              ))}
            </div>

            <div className="flex items-center gap-1.5 rounded-full bg-cyan-500/10 px-2.5 py-1 text-xs font-semibold text-cyan-300 border border-cyan-500/25">
              <Radio className="h-3.5 w-3.5 animate-pulse" />
              <span className="tabular-nums">{channel.listeners.toLocaleString('pt-BR')}</span>
            </div>

            <div className="flex items-center gap-1.5">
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
                className="h-1.5 w-20 cursor-pointer accent-fuchsia-500"
              />
            </div>

            <button
              onClick={() => {
                audioEngine.playClick();
                onShareChannel(channel);
              }}
              className="flex items-center gap-1 rounded-xl border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-1.5 text-xs font-bold text-emerald-200 transition hover:bg-emerald-500/25"
              title="QR Code e WhatsApp da loja"
            >
              <QrCode className="h-3.5 w-3.5" />
            </button>

            <button
              onClick={() => {
                audioEngine.playClick();
                onOpenStandalone(channel);
              }}
              className="flex items-center gap-1.5 rounded-xl border border-violet-500/30 bg-violet-500/15 px-3 py-1.5 text-xs font-bold text-violet-100 transition hover:bg-violet-500/30"
              title="Abrir tela limpa do Player do Estabelecimento"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Player
            </button>
          </div>
        </div>

        {/* Signature Strip */}
        <div className="hidden border-t border-white/5 bg-black/35 px-5 py-1 text-[10px] text-slate-400 sm:flex items-center justify-between">
          <span>CDC · Conceito de Sistema — Operação de Rádio Indoor & Streaming (10.000+ portas)</span>
          <span className="font-bold tracking-wide text-fuchsia-300">CDC Conteúdo Digital</span>
        </div>
      </div>
    </div>
  );
};
