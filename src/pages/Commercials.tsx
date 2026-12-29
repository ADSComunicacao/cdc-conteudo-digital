import React, { useState } from 'react';
import {
  Megaphone,
  TrendingUp,
  Plus,
  Play,
  Sparkles,
  Presentation,
  X,
  Tag,
  Music2,
  Mic2,
  Trash2,
  Power,
  Zap,
} from 'lucide-react';
import { AmbientVideoCanvas } from '../components/AmbientVideoCanvas';
import { audioEngine } from '../engine/audioEngine';
import type { CommercialBlock, JingleItem, OfferItem } from '../types/cdc';

interface CommercialsProps {
  commercials: CommercialBlock[];
  offers: OfferItem[];
  jingles: JingleItem[];
  totalCommercialReach: number;
  onAddCommercial: (item: Partial<CommercialBlock>) => Promise<void>;
  onToggleCommercial: (id: string) => Promise<void>;
  onDeleteCommercial: (id: string) => Promise<void>;
  onAddOffer: (item: Partial<OfferItem>) => Promise<void>;
  onDeleteOffer: (id: string) => Promise<void>;
  onAddJingle: (item: Partial<JingleItem>) => Promise<void>;
  onDeleteJingle: (id: string) => Promise<void>;
  onBoostCommercial: (id: string) => void;
  onToast: (msg: string) => void;
}

export const Commercials: React.FC<CommercialsProps> = ({
  commercials,
  offers,
  jingles,
  totalCommercialReach,
  onAddCommercial,
  onToggleCommercial,
  onDeleteCommercial,
  onAddOffer,
  onDeleteOffer,
  onAddJingle,
  onDeleteJingle,
  onBoostCommercial,
  onToast,
}) => {
  const [subTab, setSubTab] = useState<'blocos' | 'ofertas' | 'jingles'>('blocos');
  const [showcaseId, setShowcaseId] = useState<string | null>(null);
  const [boostFlash, setBoostFlash] = useState<number | null>(null);
  const [showNewModal, setShowNewModal] = useState(false);

  const [title, setTitle] = useState('');
  const [clientName, setClientName] = useState('');
  const [destination, setDestination] = useState('Supermercado Boa Compra + Rede Sul');
  const [frequency, setFrequency] = useState('A cada 3 músicas');

  const [jingleTitle, setJingleTitle] = useState('');
  const [jingleStyle, setJingleStyle] = useState('Institucional · Pop');

  const [offerTitle, setOfferTitle] = useState('');
  const [offerPrice, setOfferPrice] = useState('R$ 29,90');

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (subTab === 'blocos') {
      if (!title.trim()) return;
      await onAddCommercial({
        title: title.trim(),
        clientName: clientName.trim() || 'Anunciante CDC',
        destination,
        frequency,
        playsCount: 450,
        audienceReach: 68400,
      });
      setTitle('');
      setClientName('');
      onToast('Novo bloco comercial criado com contador crescente ativo!');
    } else if (subTab === 'ofertas') {
      if (!offerTitle.trim()) return;
      await onAddOffer({
        title: offerTitle.trim(),
        price: offerPrice,
        badge: 'OFERTA DO DIA',
      });
      setOfferTitle('');
      onToast('Nova oferta cadastrada!');
    } else {
      if (!jingleTitle.trim()) return;
      const script = `${jingleTitle.trim()} — qualidade, economia e energia positiva todos os dias com você!`;
      await onAddJingle({
        title: jingleTitle.trim(),
        style: jingleStyle,
        tag: 'VOZ IA',
        duration: '0:10',
        script,
      });
      setJingleTitle('');
      audioEngine.speakAnnouncement(script, 'clara');
      onToast('Vinheta criada com IA e tocando agora!');
    }
    audioEngine.playSuccess();
    setShowNewModal(false);
  };

  const triggerShowcaseBoost = (id: string, titleText: string, clientText: string) => {
    audioEngine.speakAnnouncement(`Bloco comercial no ar: ${titleText}, de ${clientText}!`, 'marcos');
    onBoostCommercial(id);
    setBoostFlash(185);
    setTimeout(() => setBoostFlash(null), 1800);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl flex items-center gap-2.5">
            <Megaphone className="h-7 w-7 text-amber-400" />
            Comerciais, Ofertas & Jingles
          </h1>
          <p className="text-sm text-slate-400">
            Contadores crescentes automáticos em tempo real para valorizar cada bloco comercial aos olhos do anunciante.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => {
              audioEngine.playOnAirChime();
              setShowcaseId(commercials[0]?.id || null);
            }}
            className="flex items-center gap-2 rounded-2xl border border-emerald-400/40 bg-emerald-500/15 px-4 py-3 text-xs font-bold text-emerald-200 transition hover:bg-emerald-500/25"
          >
            <Presentation className="h-4 w-4" />
            Modo Apresentação Cliente
          </button>

          <button
            onClick={() => {
              audioEngine.playClick();
              setShowNewModal(true);
            }}
            className="cdc-gradient cdc-glow-violet flex items-center gap-2 rounded-2xl px-5 py-3 text-xs font-bold text-white shadow-xl transition hover:brightness-110"
          >
            <Plus className="h-4 w-4" />
            {subTab === 'blocos' ? 'Novo bloco' : subTab === 'ofertas' ? 'Nova oferta' : 'Criar com IA'}
          </button>
        </div>
      </div>

      {/* Live Growing Global Commercial Impact Strip */}
      <div className="relative overflow-hidden rounded-3xl border border-amber-400/30 bg-gradient-to-r from-[#19112c] via-[#1b122a] to-amber-950/30 p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-3 py-1 text-[11px] font-bold text-emerald-300 border border-emerald-500/30">
              <span className="h-2 w-2 animate-ping rounded-full bg-emerald-400" />
              IMPACTO COMERCIAL CRESCENTE AO VIVO
            </span>
            <p className="mt-2 text-xs text-slate-300 max-w-xl">
              Cada vez que um bloco comercial toca nas portas conectadas, os números de{' '}
              <strong>Inserções</strong> e <strong>Pessoas Alcançadas</strong> sobem automaticamente.
            </p>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
              Alcance Total Acumulado
            </p>
            <p className="font-display text-3xl sm:text-4xl font-black tabular-nums text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-white to-emerald-300">
              {totalCommercialReach.toLocaleString('pt-BR')}
            </p>
            <p className="text-xs text-emerald-300 font-semibold">
              + pessoas ouvindo em toda a rede agora
            </p>
          </div>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="inline-flex rounded-2xl border border-white/10 bg-[#130f24] p-1.5">
        {[
          { id: 'blocos' as const, label: 'Blocos & Campanhas', icon: Megaphone },
          { id: 'ofertas' as const, label: 'Ofertas', icon: Tag },
          { id: 'jingles' as const, label: 'Jingles & Vinhetas', icon: Music2 },
        ].map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => {
                audioEngine.playClick();
                setSubTab(t.id);
              }}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                active ? 'cdc-gradient text-white shadow-md' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: BLOCOS COMERCIAIS */}
      {subTab === 'blocos' && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {commercials.map((c) => (
            <div
              key={c.id}
              className={`rounded-3xl border bg-[#130f24] p-5 transition ${
                c.status === 'Vigente'
                  ? 'border-violet-500/20 hover:border-amber-400/45'
                  : 'border-white/10 opacity-75'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <button
                    onClick={async () => {
                      await onToggleCommercial(c.id);
                      audioEngine.playClick();
                      onToast(
                        c.status === 'Vigente'
                          ? `Campanha "${c.title}" pausada.`
                          : `Campanha "${c.title}" ativada!`
                      );
                    }}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold border transition hover:scale-105 ${
                      c.status === 'Vigente'
                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                        : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                    }`}
                    title="Clique para pausar ou ativar"
                  >
                    <Power className="h-3 w-3" />
                    {c.status}
                  </button>
                  <h3 className="mt-2 font-display text-lg font-bold text-white">{c.title}</h3>
                  <p className="text-xs text-slate-400">
                    {c.clientName} · {c.destination}
                  </p>
                </div>
                <span className="rounded-xl bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-300 border border-amber-500/30">
                  {c.frequency}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 rounded-2xl border border-white/10 bg-black/35 p-4">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Inserções tocadas
                  </p>
                  <p className="mt-1 font-display text-2xl font-black tabular-nums text-amber-300">
                    {c.playsCount.toLocaleString('pt-BR')}
                  </p>
                  <p className="text-[10px] text-emerald-400 flex items-center gap-1">
                    <TrendingUp className="h-3 w-3" />
                    {c.status === 'Vigente' ? 'subindo automaticamente' : 'pausado'}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Pessoas impactadas
                  </p>
                  <p className="mt-1 font-display text-2xl font-black tabular-nums text-cyan-300">
                    {c.audienceReach.toLocaleString('pt-BR')}
                  </p>
                  <p className="text-[10px] text-cyan-300/80">alcance verificado ao vivo</p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                <span>Período: {c.period}</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      audioEngine.speakAnnouncement(
                        `Bloco comercial no ar: ${c.title}, de ${c.clientName}!`,
                        'marcos'
                      );
                      onBoostCommercial(c.id);
                      onToast(`Bloco "${c.title}" disparado ao vivo (+185 ouvintes)!`);
                    }}
                    className="flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-1.5 font-bold text-white hover:bg-violet-500/30"
                  >
                    <Play className="h-3.5 w-3.5" />
                    Testar
                  </button>
                  <button
                    onClick={() => {
                      audioEngine.playSuccess();
                      setShowcaseId(c.id);
                    }}
                    className="flex items-center gap-1.5 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3 py-1.5 font-bold text-emerald-200 hover:bg-emerald-500/25"
                  >
                    <Presentation className="h-3.5 w-3.5" />
                    Apresentar
                  </button>
                  <button
                    onClick={async () => {
                      await onDeleteCommercial(c.id);
                      audioEngine.playClick();
                      onToast('Campanha removida.');
                    }}
                    className="rounded-xl border border-rose-500/25 bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500/20"
                    title="Excluir campanha"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: OFERTAS */}
      {subTab === 'ofertas' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {offers.map((o) => (
            <div
              key={o.id}
              className="rounded-3xl border border-violet-500/20 bg-[#130f24] p-5 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-fuchsia-500/20 px-2.5 py-0.5 text-[10px] font-bold text-fuchsia-300 border border-fuchsia-500/30">
                    {o.badge}
                  </span>
                  <button
                    onClick={async () => {
                      await onDeleteOffer(o.id);
                      audioEngine.playClick();
                      onToast('Oferta removida.');
                    }}
                    className="rounded-lg p-1 text-slate-500 hover:bg-rose-500/15 hover:text-rose-300"
                    title="Excluir oferta"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <h3 className="mt-2.5 font-display text-lg font-bold text-white">{o.title}</h3>
                <p className="mt-1 text-xs text-slate-400">{o.description}</p>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="font-display text-2xl font-black text-emerald-300">{o.price}</span>
                  {o.oldPrice && (
                    <span className="text-xs line-through text-slate-500">{o.oldPrice}</span>
                  )}
                </div>
              </div>

              <button
                onClick={() => {
                  const script = `Atenção oferta imperdível em ${o.channelName}! ${o.title} por apenas ${o.price}. Aproveite hoje mesmo!`;
                  audioEngine.speakAnnouncement(script, 'bianca');
                  onToast(`Oferta "${o.title}" anunciada ao vivo!`);
                }}
                className="mt-4 cdc-gradient flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold text-white"
              >
                <Mic2 className="h-3.5 w-3.5" />
                Anunciar oferta com Voz IA
              </button>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: JINGLES & VINHETAS */}
      {subTab === 'jingles' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {jingles.map((j) => (
            <div
              key={j.id}
              className="rounded-3xl border border-violet-500/20 bg-[#130f24] p-5 flex flex-col justify-between"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      audioEngine.speakAnnouncement(j.script, 'clara');
                      onToast(`Reproduzindo ${j.title}...`);
                    }}
                    className="cdc-gradient flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-white shadow-lg transition hover:scale-105"
                  >
                    <Play className="h-5 w-5 translate-x-[1px] fill-white" />
                  </button>
                  <div>
                    <h3 className="font-display text-base font-bold text-white">{j.title}</h3>
                    <p className="text-xs text-slate-400">
                      {j.style} · {j.duration}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="rounded-full bg-violet-500/20 px-2.5 py-0.5 text-[10px] font-bold text-violet-300 border border-violet-500/35">
                    {j.tag}
                  </span>
                  <button
                    onClick={async () => {
                      await onDeleteJingle(j.id);
                      audioEngine.playClick();
                      onToast('Vinheta removida.');
                    }}
                    className="rounded-lg p-1 text-slate-500 hover:bg-rose-500/15 hover:text-rose-300"
                    title="Excluir vinheta"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <p className="mt-3 rounded-xl bg-black/30 p-3 text-xs italic text-slate-300 border border-white/5">
                "{j.script}"
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Fullscreen Sales Showcase Modal ("Modo Apresentação Cliente") */}
      {showcaseId && (() => {
        const liveItem = commercials.find((x) => x.id === showcaseId) || commercials[0];
        if (!liveItem) return null;
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#06040c]/95 p-4 backdrop-blur-xl">
            <AmbientVideoCanvas className="absolute inset-0 h-full w-full opacity-90" intensity={1.3} />
            <div className="relative z-10 w-full max-w-3xl rounded-[32px] border border-fuchsia-500/40 bg-[#120c22]/90 p-7 sm:p-10 text-center shadow-2xl">
              <button
                onClick={() => setShowcaseId(null)}
                className="absolute right-5 top-5 rounded-full bg-white/10 p-2 text-slate-300 hover:bg-white/20 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>

              {/* Campaign Switcher Pills inside Showcase */}
              <div className="mb-5 flex flex-wrap justify-center gap-2">
                {commercials.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => {
                      audioEngine.playClick();
                      setShowcaseId(c.id);
                    }}
                    className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                      c.id === liveItem.id
                        ? 'cdc-gradient text-white'
                        : 'border border-white/15 bg-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    {c.title}
                  </button>
                ))}
              </div>

              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-4 py-1.5 text-xs font-bold text-emerald-300">
                <span className="h-2.5 w-2.5 animate-ping rounded-full bg-emerald-400" />
                BLOCO COMERCIAL NO AR EM TEMPO REAL
              </div>

              <h2 className="mt-4 font-display text-3xl font-black text-white sm:text-4xl">
                {liveItem.title}
              </h2>
              <p className="mt-1 text-sm text-fuchsia-300 font-semibold">
                Anunciante: {liveItem.clientName} · {liveItem.destination}
              </p>

              <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="relative rounded-3xl border border-cyan-400/30 bg-black/45 p-6">
                  {boostFlash && (
                    <span className="absolute right-4 top-3 animate-bounce rounded-full bg-emerald-500 px-2.5 py-0.5 text-xs font-black text-white shadow-lg">
                      +{boostFlash} ouvintes!
                    </span>
                  )}
                  <p className="text-xs font-bold uppercase tracking-widest text-cyan-300">
                    Pessoas Alcançadas Agora
                  </p>
                  <p className="mt-2 font-display text-5xl font-black tabular-nums text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-200 to-emerald-300">
                    {liveItem.audienceReach.toLocaleString('pt-BR')}
                  </p>
                  <p className="mt-2 text-xs text-emerald-300 font-semibold">
                    ▲ Crescendo automaticamente a cada exibição
                  </p>
                </div>

                <div className="rounded-3xl border border-amber-400/30 bg-black/45 p-6">
                  <p className="text-xs font-bold uppercase tracking-widest text-amber-300">
                    Inserções Executadas
                  </p>
                  <p className="mt-2 font-display text-5xl font-black tabular-nums text-amber-200">
                    {liveItem.playsCount.toLocaleString('pt-BR')}
                  </p>
                  <p className="mt-2 text-xs text-slate-300">
                    Frequência: <strong>{liveItem.frequency}</strong>
                  </p>
                </div>
              </div>

              <div className="mt-6 flex justify-center">
                <button
                  onClick={() => triggerShowcaseBoost(liveItem.id, liveItem.title, liveItem.clientName)}
                  className="cdc-gradient cdc-glow-violet flex items-center gap-2 rounded-2xl px-6 py-3 text-xs font-bold text-white shadow-xl transition hover:scale-105 active:scale-95"
                >
                  <Zap className="h-4 w-4" />
                  Disparar Exibição Ao Vivo Agora
                </button>
              </div>

              <div className="mt-7 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-slate-400">
                <span>CDC — Conceito de Sistema · Prova de Alcance Comercial</span>
                <span className="font-bold text-fuchsia-300">CDC Conteúdo Digital</span>
              </div>
            </div>
          </div>
        );
      })()}

      {/* New Item Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleCreate}
            className="w-full max-w-md rounded-3xl border border-violet-500/30 bg-[#130e24] p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-fuchsia-400" />
                {subTab === 'blocos'
                  ? 'Novo Bloco Comercial'
                  : subTab === 'ofertas'
                    ? 'Nova Oferta'
                    : 'Criar Jingle / Vinheta com IA'}
              </h3>
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                className="rounded-full bg-white/10 p-1.5 text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {subTab === 'blocos' && (
              <>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Nome da campanha (ex.: Semana do Cliente)"
                  className="w-full rounded-xl border border-white/15 bg-[#0c0818] px-3.5 py-2.5 text-sm text-white outline-none focus:border-fuchsia-400"
                  required
                />
                <input
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="Nome do anunciante / cliente"
                  className="w-full rounded-xl border border-white/15 bg-[#0c0818] px-3.5 py-2.5 text-sm text-white outline-none focus:border-fuchsia-400"
                />
                <input
                  type="text"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  placeholder="Destino / Canais"
                  className="w-full rounded-xl border border-white/15 bg-[#0c0818] px-3.5 py-2.5 text-sm text-white outline-none focus:border-fuchsia-400"
                />
                <select
                  value={frequency}
                  onChange={(e) => setFrequency(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#0c0818] px-3.5 py-2.5 text-sm text-white outline-none"
                >
                  <option value="A cada 2 músicas">A cada 2 músicas</option>
                  <option value="A cada 3 músicas">A cada 3 músicas</option>
                  <option value="A cada 4 músicas">A cada 4 músicas</option>
                  <option value="A cada 15 minutos">A cada 15 minutos</option>
                </select>
              </>
            )}

            {subTab === 'ofertas' && (
              <>
                <input
                  type="text"
                  value={offerTitle}
                  onChange={(e) => setOfferTitle(e.target.value)}
                  placeholder="Produto / Oferta (ex.: Café Especial 500g)"
                  className="w-full rounded-xl border border-white/15 bg-[#0c0818] px-3.5 py-2.5 text-sm text-white outline-none focus:border-fuchsia-400"
                  required
                />
                <input
                  type="text"
                  value={offerPrice}
                  onChange={(e) => setOfferPrice(e.target.value)}
                  placeholder="Preço (ex.: R$ 19,90)"
                  className="w-full rounded-xl border border-white/15 bg-[#0c0818] px-3.5 py-2.5 text-sm text-white outline-none focus:border-fuchsia-400"
                  required
                />
              </>
            )}

            {subTab === 'jingles' && (
              <>
                <input
                  type="text"
                  value={jingleTitle}
                  onChange={(e) => setJingleTitle(e.target.value)}
                  placeholder="Nome da vinheta (ex.: Vinheta Fim de Semana)"
                  className="w-full rounded-xl border border-white/15 bg-[#0c0818] px-3.5 py-2.5 text-sm text-white outline-none focus:border-fuchsia-400"
                  required
                />
                <select
                  value={jingleStyle}
                  onChange={(e) => setJingleStyle(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#0c0818] px-3.5 py-2.5 text-sm text-white outline-none"
                >
                  <option value="Institucional · Pop">Institucional · Pop</option>
                  <option value="Varejo · Animado">Varejo · Animado</option>
                  <option value="Fitness · Eletrônico">Fitness · Eletrônico</option>
                  <option value="Corporativo · Moderno">Corporativo · Moderno</option>
                </select>
              </>
            )}

            <button
              type="submit"
              className="cdc-gradient w-full rounded-2xl py-3 text-sm font-bold text-white shadow-lg"
            >
              Salvar agora
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
