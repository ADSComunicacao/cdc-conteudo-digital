import React, { useState } from 'react';
import {
  Users,
  Store,
  MonitorSmartphone,
  BarChart3,
  Plus,
  Download,
  RefreshCw,
  ExternalLink,
  Search,
  X,
  Trash2,
  QrCode,
  Volume2,
  Printer,
  Play,
} from 'lucide-react';
import { audioEngine } from '../engine/audioEngine';
import type { CommercialBlock, Establishment, RadioChannel, Reseller } from '../types/cdc';

interface ManagementProps {
  mode: 'resellers' | 'establishments' | 'players' | 'reports';
  resellers: Reseller[];
  establishments: Establishment[];
  channels: RadioChannel[];
  commercials: CommercialBlock[];
  onAddReseller: (data: Partial<Reseller>) => Promise<void>;
  onDeleteReseller: (id: string) => Promise<void>;
  onAddEstablishment: (data: Partial<Establishment>) => Promise<void>;
  onDeleteEstablishment: (id: string) => Promise<void>;
  onOpenStandalone: (ch: RadioChannel) => void;
  onShareChannel: (ch: RadioChannel) => void;
  onToast: (msg: string) => void;
}

export const Management: React.FC<ManagementProps> = ({
  mode,
  resellers,
  establishments,
  channels,
  commercials,
  onAddReseller,
  onDeleteReseller,
  onAddEstablishment,
  onDeleteEstablishment,
  onOpenStandalone,
  onShareChannel,
  onToast,
}) => {
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState('');
  const [cityOrRegion, setCityOrRegion] = useState('Curitiba, PR');
  const [segment, setSegment] = useState<Establishment['segment']>('Supermercado');
  const [volumes, setVolumes] = useState<Record<string, number>>({});

  const exportCsv = () => {
    audioEngine.playSuccess();
    const header = 'Campanha,Cliente,Destino,Frequencia,Insercoes,Pessoas_Alcancadas\n';
    const rows = commercials
      .map(
        (c) =>
          `"${c.title}","${c.clientName}","${c.destination}","${c.frequency}",${c.playsCount},${c.audienceReach}`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'relatorio-cdc-conteudo-digital.csv';
    a.click();
    URL.revokeObjectURL(url);
    onToast('Relatório CSV exportado com sucesso!');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (mode === 'resellers') {
      await onAddReseller({ name: name.trim(), region: cityOrRegion });
      onToast(`Revendedor "${name}" cadastrado!`);
    } else {
      await onAddEstablishment({ name: name.trim(), city: cityOrRegion, segment });
      onToast(`Estabelecimento "${name}" cadastrado!`);
    }
    audioEngine.playSuccess();
    setName('');
    setShowAdd(false);
  };

  if (mode === 'resellers') {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-extrabold text-white flex items-center gap-2.5">
              <Users className="h-7 w-7 text-violet-400" />
              Revendedores
            </h1>
            <p className="text-sm text-slate-400">
              Gerencie parceiros e redes distribuidoras conectadas à Central CDC.
            </p>
          </div>
          <button
            onClick={() => setShowAdd(true)}
            className="cdc-gradient flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold text-white shadow-lg"
          >
            <Plus className="h-4 w-4" />
            Novo revendedor
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {resellers.map((r) => (
            <div
              key={r.id}
              className="rounded-3xl border border-violet-500/20 bg-[#130f24] p-5 flex items-center justify-between gap-4"
            >
              <div>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300 border border-emerald-500/30">
                  ● {r.status}
                </span>
                <h3 className="mt-2 font-display text-lg font-bold text-white">{r.name}</h3>
                <p className="text-xs text-slate-400">{r.region}</p>
                <p className="mt-1 text-xs text-violet-300">{r.contact}</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <div className="text-right">
                  <p className="font-display text-2xl font-black text-cyan-300 tabular-nums">
                    {r.activeChannels.toLocaleString('pt-BR')}
                  </p>
                  <p className="text-[11px] text-slate-400">portas atribuídas</p>
                </div>
                <button
                  onClick={async () => {
                    await onDeleteReseller(r.id);
                    audioEngine.playClick();
                    onToast('Revendedor removido.');
                  }}
                  className="rounded-lg border border-rose-500/25 bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500/20"
                  title="Remover revendedor"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {showAdd && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
            <form
              onSubmit={handleSave}
              className="w-full max-w-md rounded-3xl border border-violet-500/30 bg-[#130e24] p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-white">Novo Revendedor</h3>
                <button type="button" onClick={() => setShowAdd(false)}>
                  <X className="h-4 w-4 text-slate-400" />
                </button>
              </div>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nome da revenda"
                className="w-full rounded-xl border border-white/15 bg-[#0c0818] px-3.5 py-2.5 text-sm text-white outline-none"
                required
              />
              <input
                type="text"
                value={cityOrRegion}
                onChange={(e) => setCityOrRegion(e.target.value)}
                placeholder="Região de atuação"
                className="w-full rounded-xl border border-white/15 bg-[#0c0818] px-3.5 py-2.5 text-sm text-white outline-none"
              />
              <button type="submit" className="cdc-gradient w-full rounded-2xl py-3 text-sm font-bold text-white">
                Cadastrar revendedor
              </button>
            </form>
          </div>
        )}
      </div>
    );
  }

  if (mode === 'establishments') {
    const filtered = establishments.filter(
      (e) =>
        e.name.toLowerCase().includes(search.toLowerCase()) ||
        e.city.toLowerCase().includes(search.toLowerCase())
    );
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-extrabold text-white flex items-center gap-2.5">
              <Store className="h-7 w-7 text-fuchsia-400" />
              Estabelecimentos
            </h1>
            <p className="text-sm text-slate-400">
              Gerencie sua rede de lojas, academias, farmácias e supermercados e abra a rádio de cada unidade em 1 clique.
            </p>
          </div>
          <button
            onClick={() => setShowAdd(true)}
            className="cdc-gradient flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold text-white shadow-lg"
          >
            <Plus className="h-4 w-4" />
            Novo estabelecimento
          </button>
        </div>

        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Pesquisar por nome ou cidade..."
            className="w-full rounded-2xl border border-violet-500/20 bg-[#130f24] py-2.5 pl-10 pr-4 text-sm text-white outline-none focus:border-fuchsia-400"
          />
        </div>

        <div className="overflow-x-auto rounded-3xl border border-violet-500/20 bg-[#130f24]">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 bg-black/30 text-xs uppercase tracking-wider text-slate-400">
                <th className="px-5 py-3.5">Estabelecimento</th>
                <th className="px-5 py-3.5">Cidade</th>
                <th className="px-5 py-3.5">Revendedor</th>
                <th className="px-5 py-3.5">Segmento</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map((est) => {
                const matchedCh = channels.find((c) => c.id === est.channelId) || channels[0];
                return (
                  <tr key={est.id} className="hover:bg-violet-500/10 transition">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={est.image}
                          alt={est.name}
                          className="h-10 w-10 rounded-xl object-cover border border-white/10"
                        />
                        <span className="font-bold text-white">{est.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-slate-300">{est.city}</td>
                    <td className="px-5 py-3.5 text-slate-300">{est.resellerName}</td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-full bg-violet-500/15 px-2.5 py-1 text-xs font-semibold text-violet-200 border border-violet-500/25">
                        {est.segment}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-emerald-300 border border-emerald-500/30">
                        ● {est.status}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {matchedCh && (
                          <button
                            onClick={() => onOpenStandalone(matchedCh)}
                            className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-violet-500/30"
                            title="Abrir rádio desta unidade"
                          >
                            <Play className="h-3 w-3" />
                            Rádio
                          </button>
                        )}
                        <button
                          onClick={async () => {
                            await onDeleteEstablishment(est.id);
                            audioEngine.playClick();
                            onToast('Estabelecimento removido.');
                          }}
                          className="rounded-lg border border-rose-500/25 bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500/20"
                          title="Excluir estabelecimento"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {showAdd && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
            <form
              onSubmit={handleSave}
              className="w-full max-w-md rounded-3xl border border-violet-500/30 bg-[#130e24] p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-white">Novo Estabelecimento</h3>
                <button type="button" onClick={() => setShowAdd(false)}>
                  <X className="h-4 w-4 text-slate-400" />
                </button>
              </div>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nome do estabelecimento"
                className="w-full rounded-xl border border-white/15 bg-[#0c0818] px-3.5 py-2.5 text-sm text-white outline-none"
                required
              />
              <input
                type="text"
                value={cityOrRegion}
                onChange={(e) => setCityOrRegion(e.target.value)}
                placeholder="Cidade / UF"
                className="w-full rounded-xl border border-white/15 bg-[#0c0818] px-3.5 py-2.5 text-sm text-white outline-none"
              />
              <select
                value={segment}
                onChange={(e) => setSegment(e.target.value as Establishment['segment'])}
                className="w-full rounded-xl border border-white/15 bg-[#0c0818] px-3.5 py-2.5 text-sm text-white outline-none"
              >
                <option value="Supermercado">Supermercado</option>
                <option value="Academia">Academia</option>
                <option value="Lanchonete">Lanchonete</option>
                <option value="Farmácia">Farmácia</option>
                <option value="Empório">Empório</option>
                <option value="Hotel">Hotel</option>
              </select>
              <button type="submit" className="cdc-gradient w-full rounded-2xl py-3 text-sm font-bold text-white">
                Cadastrar estabelecimento
              </button>
            </form>
          </div>
        )}
      </div>
    );
  }

  if (mode === 'players') {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-white flex items-center gap-2.5">
            <MonitorSmartphone className="h-7 w-7 text-emerald-400" />
            Dispositivos (Players)
          </h1>
          <p className="text-sm text-slate-400">
            Controle o volume remoto, sincronize e gere o QR Code para parear tablets ou TVs em cada loja.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {channels.map((ch) => {
            const vol = volumes[ch.id] ?? 75;
            return (
              <div
                key={ch.id}
                className="rounded-3xl border border-violet-500/20 bg-[#130f24] p-5 space-y-3.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-cyan-300">
                    PLAYER-{ch.portNumber}
                  </span>
                  <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300 border border-emerald-500/30">
                    ● ONLINE · {ch.latencyMs}ms
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-white">{ch.name}</h3>
                  <p className="text-xs text-slate-400">
                    {ch.city} · {ch.bitrateKbps} kbps
                  </p>
                </div>

                {/* Remote Volume Control */}
                <div className="rounded-2xl border border-white/5 bg-black/30 px-3.5 py-2.5">
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1.5">
                    <span className="flex items-center gap-1.5">
                      <Volume2 className="h-3.5 w-3.5 text-fuchsia-400" />
                      Volume Remoto da Loja
                    </span>
                    <span className="font-bold text-white tabular-nums">{vol}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={vol}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setVolumes((prev) => ({ ...prev, [ch.id]: val }));
                    }}
                    onMouseUp={() => onToast(`Volume de ${ch.name} ajustado para ${vol}%`)}
                    className="h-1.5 w-full cursor-pointer accent-fuchsia-500"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2 pt-1">
                  <button
                    onClick={() => {
                      audioEngine.playSuccess();
                      onToast(`Player ${ch.name} sincronizado com sucesso!`);
                    }}
                    className="flex items-center justify-center gap-1 rounded-xl border border-white/10 bg-white/5 py-2 text-xs font-bold text-slate-200 hover:bg-white/10"
                  >
                    <RefreshCw className="h-3.5 w-3.5 text-cyan-300" />
                    Sync
                  </button>
                  <button
                    onClick={() => {
                      audioEngine.playClick();
                      onShareChannel(ch);
                    }}
                    className="flex items-center justify-center gap-1 rounded-xl border border-white/10 bg-white/5 py-2 text-xs font-bold text-emerald-200 hover:bg-white/10"
                  >
                    <QrCode className="h-3.5 w-3.5" />
                    QR
                  </button>
                  <button
                    onClick={() => onOpenStandalone(ch)}
                    className="cdc-gradient flex items-center justify-center gap-1 rounded-xl py-2 text-xs font-bold text-white"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Abrir
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Reports Mode with Visual Bar Chart + Print/PDF + CSV
  const maxReach = Math.max(1, ...commercials.map((c) => c.audienceReach));
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-white flex items-center gap-2.5">
            <BarChart3 className="h-7 w-7 text-cyan-400" />
            Relatórios & Prova de Exibição
          </h1>
          <p className="text-sm text-slate-400">
            Exporte ou imprima comprovantes de veiculação comercial para enviar diretamente aos seus anunciantes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => {
              audioEngine.playClick();
              window.print();
            }}
            className="flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-xs font-bold text-white hover:bg-white/15"
          >
            <Printer className="h-4 w-4 text-cyan-300" />
            Imprimir / PDF
          </button>

          <button
            onClick={exportCsv}
            className="cdc-gradient cdc-glow-violet flex items-center gap-2 rounded-2xl px-5 py-3 text-xs font-bold text-white shadow-xl"
          >
            <Download className="h-4 w-4" />
            Exportar CSV Comercial
          </button>
        </div>
      </div>

      {/* Visual Comparison Chart */}
      <div className="rounded-3xl border border-violet-500/20 bg-[#130f24] p-6">
        <h2 className="font-display text-base font-bold text-white">
          Comparativo de Alcance por Campanha (Pessoas Impactadas)
        </h2>
        <div className="mt-4 space-y-3.5">
          {commercials.map((c) => {
            const pct = Math.max(8, Math.round((c.audienceReach / maxReach) * 100));
            return (
              <div key={c.id}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-bold text-white">
                    {c.title} <span className="font-normal text-slate-400">({c.clientName})</span>
                  </span>
                  <span className="font-black tabular-nums text-emerald-300">
                    {c.audienceReach.toLocaleString('pt-BR')} pessoas
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-cyan-400 transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Detailed Proof-of-Play Table */}
      <div className="overflow-x-auto rounded-3xl border border-violet-500/20 bg-[#130f24]">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-white/10 bg-black/30 text-xs uppercase tracking-wider text-slate-400">
              <th className="px-5 py-3.5">Campanha</th>
              <th className="px-5 py-3.5">Anunciante</th>
              <th className="px-5 py-3.5">Frequência</th>
              <th className="px-5 py-3.5 text-right">Inserções</th>
              <th className="px-5 py-3.5 text-right">Pessoas Alcançadas</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {commercials.map((c) => (
              <tr key={c.id} className="hover:bg-violet-500/10">
                <td className="px-5 py-3.5 font-bold text-white">{c.title}</td>
                <td className="px-5 py-3.5 text-slate-300">{c.clientName}</td>
                <td className="px-5 py-3.5 text-amber-300 font-semibold">{c.frequency}</td>
                <td className="px-5 py-3.5 text-right font-bold tabular-nums text-white">
                  {c.playsCount.toLocaleString('pt-BR')}
                </td>
                <td className="px-5 py-3.5 text-right font-black tabular-nums text-emerald-300">
                  {c.audienceReach.toLocaleString('pt-BR')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
