import React from 'react';
import { X, Copy, ExternalLink, MessageCircle, QrCode, Radio } from 'lucide-react';
import { audioEngine } from '../engine/audioEngine';
import type { RadioChannel } from '../types/cdc';

interface ShareChannelModalProps {
  channel: RadioChannel | null;
  onClose: () => void;
  onCopyLink: (ch: RadioChannel) => void;
  onOpenStandalone: (ch: RadioChannel) => void;
}

export const ShareChannelModal: React.FC<ShareChannelModalProps> = ({
  channel,
  onClose,
  onCopyLink,
  onOpenStandalone,
}) => {
  if (!channel) return null;

  const baseUrl =
    typeof window !== 'undefined' ? window.location.href.split('?')[0] : 'https://adscomunicacao.github.io/cdc-conteudo-digital/';
  const playerUrl = `${baseUrl}?player=${channel.slug}`;
  const whatsappText = encodeURIComponent(
    `Olá! Aqui está o link da Rádio Indoor *${channel.name}* (Porta ${channel.portNumber}) — CDC Conteúdo Digital.\n\nÉ só abrir no tablet, celular ou computador e apertar Play:\n${playerUrl}`
  );
  const whatsappUrl = `https://wa.me/?text=${whatsappText}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=8&data=${encodeURIComponent(playerUrl)}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md">
      <div className="w-full max-w-md rounded-3xl border border-violet-500/35 bg-[#130e24] p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-[10px] font-bold text-cyan-300 border border-cyan-500/30">
              <QrCode className="h-3 w-3" />
              CONECTAR LOJA EM 10 SEGUNDOS
            </div>
            <h3 className="mt-1.5 font-display text-lg font-extrabold text-white">
              {channel.name}
            </h3>
            <p className="text-xs text-slate-400">
              Porta {channel.portNumber} · {channel.city}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-full bg-white/10 p-1.5 text-slate-300 hover:bg-white/20 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scannable QR Code */}
        <div className="mt-5 flex flex-col items-center rounded-2xl border border-white/10 bg-[#0b0816] p-5 text-center">
          <div className="rounded-2xl bg-white p-3 shadow-lg">
            <img
              src={qrUrl}
              alt={`QR Code ${channel.name}`}
              className="h-44 w-44 rounded-lg"
            />
          </div>
          <p className="mt-3 text-xs font-semibold text-white">
            Aponte a câmera do celular ou tablet da loja
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            O player abre pronto para tocar, sem precisar instalar nenhum aplicativo.
          </p>
        </div>

        {/* Direct URL box */}
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-white/10 bg-black/40 px-3 py-2">
          <Radio className="h-4 w-4 shrink-0 text-fuchsia-400" />
          <span className="flex-1 truncate font-mono text-[11px] text-slate-300">
            {playerUrl}
          </span>
        </div>

        {/* Easy Action Buttons */}
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => audioEngine.playSuccess()}
            className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 py-3 text-xs font-bold text-white shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400"
          >
            <MessageCircle className="h-4 w-4" />
            Enviar no WhatsApp
          </a>

          <button
            onClick={() => onCopyLink(channel)}
            className="flex items-center justify-center gap-2 rounded-2xl border border-violet-400/35 bg-violet-500/20 py-3 text-xs font-bold text-white transition hover:bg-violet-500/30"
          >
            <Copy className="h-4 w-4" />
            Copiar Link
          </button>
        </div>

        <button
          onClick={() => {
            audioEngine.playClick();
            onClose();
            onOpenStandalone(channel);
          }}
          className="mt-2.5 cdc-gradient flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-xs font-bold text-white shadow-lg"
        >
          <ExternalLink className="h-4 w-4" />
          Abrir Player da Loja Agora
        </button>
      </div>
    </div>
  );
};
