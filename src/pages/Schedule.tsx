import React, { useState } from 'react';
import { CalendarClock, Plus, Trash2, Copy, Clock, X, Pencil, Play } from 'lucide-react';
import { audioEngine } from '../engine/audioEngine';
import type { BlockType, DayOfWeek, RadioChannel, ScheduleBlock } from '../types/cdc';

interface ScheduleProps {
  channels: RadioChannel[];
  schedule: ScheduleBlock[];
  onAddBlock: (block: Omit<ScheduleBlock, 'id'>) => Promise<void>;
  onUpdateBlock: (id: string, data: Partial<ScheduleBlock>) => Promise<void>;
  onDeleteBlock: (id: string) => Promise<void>;
  onCopyDay: (channelId: string, fromDay: DayOfWeek, toDay: DayOfWeek) => Promise<void>;
  onToast: (msg: string) => void;
}

const DAYS: DayOfWeek[] = ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado', 'Domingo'];

const BADGE_STYLE: Record<BlockType, string> = {
  JINGLE: 'bg-violet-500/20 text-violet-300 border-violet-500/35',
  MÚSICA: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/35',
  'BLOCO COMERCIAL': 'bg-amber-500/20 text-amber-300 border-amber-500/35',
  CHAMADA: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/35',
  'AO VIVO': 'bg-rose-500/20 text-rose-300 border-rose-500/35',
};

export const Schedule: React.FC<ScheduleProps> = ({
  channels,
  schedule,
  onAddBlock,
  onUpdateBlock,
  onDeleteBlock,
  onCopyDay,
  onToast,
}) => {
  const [selectedChannelId, setSelectedChannelId] = useState<string>(
    channels[0]?.id || 'ch-boacompra'
  );
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>('Segunda');
  const [copyTargetDay, setCopyTargetDay] = useState<DayOfWeek>('Terça');
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [newTime, setNewTime] = useState('16:00');
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<BlockType>('BLOCO COMERCIAL');
  const [newDuration, setNewDuration] = useState(15);

  const dayBlocks = schedule
    .filter((b) => b.channelId === selectedChannelId && b.day === selectedDay)
    .sort((a, b) => a.time.localeCompare(b.time));

  const currentChannel = channels.find((c) => c.id === selectedChannelId) || channels[0];

  const openAdd = () => {
    setEditingId(null);
    setNewTime('16:00');
    setNewTitle('');
    setNewType('BLOCO COMERCIAL');
    setNewDuration(15);
    setShowModal(true);
  };

  const openEdit = (block: ScheduleBlock) => {
    audioEngine.playClick();
    setEditingId(block.id);
    setNewTime(block.time);
    setNewTitle(block.title);
    setNewType(block.type);
    setNewDuration(block.durationMin);
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    if (editingId) {
      await onUpdateBlock(editingId, {
        time: newTime,
        title: newTitle.trim(),
        type: newType,
        durationMin: newDuration,
      });
      onToast(`Bloco "${newTitle}" atualizado!`);
    } else {
      await onAddBlock({
        channelId: selectedChannelId,
        day: selectedDay,
        time: newTime,
        title: newTitle.trim(),
        type: newType,
        durationMin: newDuration,
      });
      onToast(`Bloco "${newTitle}" adicionado às ${newTime}!`);
    }
    audioEngine.playSuccess();
    setShowModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-white sm:text-3xl flex items-center gap-2.5">
            <CalendarClock className="h-7 w-7 text-fuchsia-400" />
            Grade de Programação
          </h1>
          <p className="text-sm text-slate-400">
            Organize os horários de músicas, jingles e comerciais de cada loja. Toque em qualquer bloco para testar ou editar.
          </p>
        </div>

        <button
          onClick={() => {
            audioEngine.playClick();
            openAdd();
          }}
          className="cdc-gradient cdc-glow-violet flex items-center justify-center gap-2 rounded-2xl px-5 py-3 text-xs font-bold text-white shadow-xl transition hover:brightness-110"
        >
          <Plus className="h-4 w-4" />
          Adicionar bloco
        </button>
      </div>

      {/* Swipeable Channel Pills */}
      <div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1">
        {channels.map((ch) => {
          const active = ch.id === selectedChannelId;
          return (
            <button
              key={ch.id}
              onClick={() => {
                audioEngine.playClick();
                setSelectedChannelId(ch.id);
              }}
              className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition ${
                active
                  ? 'border-fuchsia-400 bg-fuchsia-500/20 text-white shadow-md'
                  : 'border-white/10 bg-[#130f24] text-slate-300 hover:border-violet-400/40'
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              {ch.name}
            </button>
          );
        })}
      </div>

      {/* Day Tabs */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {DAYS.map((day) => {
          const active = day === selectedDay;
          return (
            <button
              key={day}
              onClick={() => {
                audioEngine.playClick();
                setSelectedDay(day);
              }}
              className={`shrink-0 rounded-xl px-4 py-2 text-xs font-bold transition ${
                active
                  ? 'cdc-gradient text-white shadow-md'
                  : 'border border-white/10 bg-[#130f24] text-slate-400 hover:text-white'
              }`}
            >
              {day}
            </button>
          );
        })}
      </div>

      {/* Timeline Card Container */}
      <div className="rounded-3xl border border-violet-500/20 bg-[#130f24] p-5 sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              {selectedDay} · {currentChannel?.name}
            </h2>
            <p className="text-xs text-slate-400">
              {dayBlocks.length} blocos programados · repete automaticamente todas as semanas
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">Copiar para:</span>
            <select
              value={copyTargetDay}
              onChange={(e) => setCopyTargetDay(e.target.value as DayOfWeek)}
              className="rounded-xl border border-white/15 bg-[#0c0818] px-3 py-1.5 text-xs font-semibold text-white outline-none"
            >
              {DAYS.filter((d) => d !== selectedDay).map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            <button
              onClick={async () => {
                await onCopyDay(selectedChannelId, selectedDay, copyTargetDay);
                audioEngine.playSuccess();
                onToast(`Grade de ${selectedDay} copiada para ${copyTargetDay}!`);
              }}
              className="flex items-center gap-1.5 rounded-xl border border-violet-400/35 bg-violet-500/15 px-3.5 py-1.5 text-xs font-bold text-violet-200 hover:bg-violet-500/25"
            >
              <Copy className="h-3.5 w-3.5" />
              Copiar programação
            </button>
          </div>
        </div>

        <div className="space-y-2.5">
          {dayBlocks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/15 py-10 text-center text-sm text-slate-500">
              Nenhum bloco programado para este dia. Clique em <strong>Adicionar bloco</strong> acima.
            </div>
          ) : (
            dayBlocks.map((block) => (
              <div
                key={block.id}
                className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 transition ${
                  block.isNowPlaying
                    ? 'border-emerald-400/60 bg-emerald-500/10 cdc-glow-emerald'
                    : 'border-white/10 bg-[#0d0a1a] hover:border-violet-500/35'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <button
                    onClick={() => {
                      audioEngine.speakAnnouncement(
                        `Entrando no ar: ${block.title}, em ${currentChannel?.name || 'sua rádio'}.`,
                        'clara'
                      );
                      onToast(`Testando bloco "${block.title}" ao vivo!`);
                    }}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-500/20 text-violet-200 transition hover:bg-fuchsia-500/30"
                    title="Ouvir prévia deste bloco"
                  >
                    <Play className="h-4 w-4 fill-current" />
                  </button>

                  <div className="flex items-center gap-1.5 rounded-xl bg-white/5 px-3 py-1.5 font-mono text-sm font-bold text-violet-300">
                    <Clock className="h-3.5 w-3.5" />
                    {block.time}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-white">{block.title}</p>
                    <div className="mt-0.5 flex items-center gap-2">
                      <span className="text-[11px] text-slate-400">{block.durationMin} min</span>
                      {block.isNowPlaying && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300">
                          <span className="h-1.5 w-1.5 animate-ping rounded-full bg-emerald-400" />
                          Tocando agora
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${BADGE_STYLE[block.type]}`}
                  >
                    {block.type}
                  </span>

                  <button
                    onClick={() => openEdit(block)}
                    className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-semibold text-slate-200 hover:bg-white/10"
                  >
                    <Pencil className="h-3.5 w-3.5 text-cyan-300" />
                    Editar
                  </button>

                  <button
                    onClick={async () => {
                      await onAddBlock({
                        channelId: block.channelId,
                        day: block.day,
                        time: block.time,
                        title: `${block.title} (Cópia)`,
                        type: block.type,
                        durationMin: block.durationMin,
                      });
                      audioEngine.playClick();
                      onToast('Bloco duplicado!');
                    }}
                    className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-semibold text-slate-300 hover:bg-white/10 hover:text-white"
                  >
                    Duplicar
                  </button>

                  <button
                    onClick={async () => {
                      await onDeleteBlock(block.id);
                      audioEngine.playClick();
                      onToast('Bloco removido da grade.');
                    }}
                    className="rounded-lg border border-rose-500/20 bg-rose-500/10 p-1.5 text-rose-300 hover:bg-rose-500/20"
                    title="Remover bloco"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleSubmit}
            className="w-full max-w-md rounded-3xl border border-violet-500/30 bg-[#130e24] p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-white">
                {editingId ? 'Editar bloco da grade' : 'Novo bloco na grade'}
              </h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-full bg-white/10 p-1.5 text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-400">Horário</label>
                <input
                  type="time"
                  value={newTime}
                  onChange={(e) => setNewTime(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#0c0818] px-3 py-2.5 text-sm text-white outline-none focus:border-fuchsia-400"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-400">Duração (min)</label>
                <input
                  type="number"
                  min={1}
                  max={240}
                  value={newDuration}
                  onChange={(e) => setNewDuration(Number(e.target.value))}
                  className="w-full rounded-xl border border-white/15 bg-[#0c0818] px-3 py-2.5 text-sm text-white outline-none focus:border-fuchsia-400"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-400">Nome do bloco</label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="Ex.: Bloco comercial ofertas da tarde"
                className="w-full rounded-xl border border-white/15 bg-[#0c0818] px-3.5 py-2.5 text-sm text-white outline-none focus:border-fuchsia-400"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-400">Tipo</label>
              <select
                value={newType}
                onChange={(e) => setNewType(e.target.value as BlockType)}
                className="w-full rounded-xl border border-white/15 bg-[#0c0818] px-3.5 py-2.5 text-sm text-white outline-none focus:border-fuchsia-400"
              >
                <option value="BLOCO COMERCIAL">BLOCO COMERCIAL</option>
                <option value="MÚSICA">MÚSICA</option>
                <option value="JINGLE">JINGLE</option>
                <option value="CHAMADA">CHAMADA</option>
                <option value="AO VIVO">AO VIVO</option>
              </select>
            </div>

            <button
              type="submit"
              className="cdc-gradient w-full rounded-2xl py-3 text-sm font-bold text-white shadow-lg"
            >
              {editingId ? 'Salvar alterações' : `Salvar na grade de ${selectedDay}`}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
