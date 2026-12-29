import React, { useEffect, useState } from 'react';
import { ArrowLeft, Pause, Play, Radio, Volume2, Copy } from 'lucide-react';
import { AmbientVideoCanvas } from '../components/AmbientVideoCanvas';
import { CDCLogo } from '../components/CDCLogo';
import { audioEngine } from '../engine/audioEngine';
import type { RadioChannel } from '../types/cdc';

interface StandalonePlayerProps {
  channel: RadioChannel;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onBack: () => void;
  onCopyLink: (ch: RadioChannel) => void;
}

export const StandalonePlayer: React.FC<StandalonePlayerProps> = ({
  channel,
  isPlaying,
  onTogglePlay,
  onBack,
  onCopyLink,
}) => {
  const [bars, setBars] = useState<number[]>(Array(20).fill(0.25));

  useEffect(() => {
    const id = setInterval(() => {
      setBars(audioEngine.getFrequencyBars(20));
    }, 100);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#07050e] text-white flex flex-col justify-between p-6">
      <img
        src={channel.image}
        alt={channel.name}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20 blur-sm scale-105"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#07050e]/85 via-[#0e0920]/80 to-[#07050e]" />
      <AmbientVideoCanvas className="absolute inset-0 h-full w-full opacity-90" intensity={1.35} />

      {/* Header */}
      <div className="relative z-10 mx-auto flex w-full max-w-4xl items-center justify-between">
        <button
          onClick={() => {
            audioEngine.playClick();
            onBack();
          }}
          className="flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-xs font-bold text-white backdrop-blur-md hover:bg-white/15"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar ao Painel
        </button>

        <CDCLogo />

        <button
          onClick={() => onCopyLink(channel)}
          className="flex items-center gap-1.5 rounded-full border border-cyan-400/35 bg-cyan-500/15 px-4 py-2 text-xs font-bold text-cyan-200 backdrop-blur-md hover:bg-cyan-500/25"
        >
          <Copy className="h-3.5 w-3.5" />
          Copiar Link
        </button>
      </div>

      {/* Center Player Card */}
      <div className="relative z-10 mx-auto my-8 w-full max-w-lg rounded-[36px] border border-violet-500/35 bg-[#120d22]/85 p-8 text-center shadow-2xl backdrop-blur-xl">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3.5 py-1 text-xs font-bold text-emerald-300 border border-emerald-500/30">
          <span className="h-2 w-2 animate-ping rounded-full bg-emerald-400" />
          NO AR · PORTA {channel.portNumber}
        </div>

        <div className="mx-auto mt-6 h-48 w-48 overflow-hidden rounded-3xl border-2 border-fuchsia-500/40 shadow-2xl shadow-fuchsia-600/25">
          <img
            src={channel.cover || channel.image}
            alt={channel.name}
            className="h-full w-full object-cover"
          />
        </div>

        <h1 className="mt-6 font-display text-2xl font-black text-white sm:text-3xl">
          {channel.name}
        </h1>
        <p className="mt-1 text-sm text-slate-300">{channel.subtitle}</p>
        <p className="mt-2 inline-block rounded-xl bg-fuchsia-500/15 px-3 py-1 text-xs font-bold text-fuchsia-200 border border-fuchsia-500/25">
          Tocando: {channel.currentBlock} · {channel.currentTrack}
        </p>

        {/* Live Reactive Equalizer */}
        <div className="mt-6 flex h-12 items-end justify-center gap-1.5">
          {bars.map((b, i) => (
            <span
              key={i}
              className="w-2 rounded-full bg-gradient-to-t from-violet-600 via-fuchsia-400 to-cyan-300 transition-all duration-100"
              style={{ height: `${Math.max(18, Math.round(b * 100))}%` }}
            />
          ))}
        </div>

        <div className="mt-7 flex items-center justify-center gap-6">
          <button
            onClick={() => {
              audioEngine.playClick();
              onTogglePlay();
            }}
            className="cdc-gradient cdc-glow-violet flex h-16 w-16 items-center justify-center rounded-full text-white shadow-2xl transition hover:scale-105 active:scale-95"
          >
            {isPlaying ? (
              <Pause className="h-7 w-7 fill-white" />
            ) : (
              <Play className="h-7 w-7 translate-x-[2px] fill-white" />
            )}
          </button>
        </div>

        <div className="mt-6 flex items-center justify-center gap-4 text-xs text-slate-400">
          <span className="flex items-center gap-1.5 text-cyan-300 font-bold">
            <Radio className="h-4 w-4" />
            {channel.listeners.toLocaleString('pt-BR')} ouvintes conectados
          </span>
          <span>·</span>
          <span className="flex items-center gap-1">
            <Volume2 className="h-4 w-4 text-violet-300" />
            {channel.bitrateKbps} kbps HD
          </span>
        </div>
      </div>

      {/* Footer */}
      <div className="relative z-10 text-center text-xs text-slate-400">
        CDC — Conceito de Sistema · <span className="font-bold text-fuchsia-300">CDC Conteúdo Digital</span>
      </div>
    </div>
  );
};
