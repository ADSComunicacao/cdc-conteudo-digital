import React, { useRef, useState } from 'react';
import {
  Mic,
  Mic2,
  Play,
  Sparkles,
  Square,
  Volume2,
  Wand2,
  Radio,
  Headphones,
} from 'lucide-react';
import { audioEngine, VOICE_PROFILES } from '../engine/audioEngine';
import type { RadioChannel, StudioCall } from '../types/cdc';

interface StudioIAProps {
  channels: RadioChannel[];
  calls: StudioCall[];
  onSaveCall: (call: Omit<StudioCall, 'id' | 'createdAt'>) => Promise<void>;
  onToast: (msg: string) => void;
}

const QUICK_TEMPLATES = [
  {
    label: '🍞 Pão quentinho',
    text: 'Atenção clientes! Acabou de sair pão francês quentinho da nossa padaria. Aproveite!',
  },
  {
    label: '⚡ Oferta no caixa',
    text: 'Oferta relâmpago! Só nos próximos quinze minutos, condições especiais esperando por você nos caixas.',
  },
  {
    label: '🕒 Fechamento 15 min',
    text: 'Atenção senhores clientes! Nossa loja encerrará o atendimento em quinze minutos. Obrigado pela preferência!',
  },
  {
    label: '👋 Boas-vindas',
    text: 'Seja muito bem-vindo! É um prazer receber você aqui. Aproveite a nossa seleção musical exclusiva.',
  },
  {
    label: '💪 Treino / Academia',
    text: 'Bora manter o foco no treino! Hidrate-se e aproveite a energia da nossa playlist Workout Hits!',
  },
];

const AI_IDEAS: Record<string, string[]> = {
  'Ofertas do dia': [
    'Atenção clientes! Só hoje você encontra ofertas imperdíveis em toda a loja com descontos especiais preparados para você. Aproveite!',
    'Passando para lembrar: nossas ofertas relâmpago do dia já estão valendo nos corredores. Garanta qualidade e economia agora mesmo!',
  ],
  'Boas-vindas': [
    'Seja muito bem-vindo! É um prazer receber você aqui. Aproveite a nossa seleção musical exclusiva enquanto faz suas compras com tranquilidade.',
    'Olá! Obrigado pela sua visita. Nossa equipe está à disposição para tornar a sua experiência ainda melhor!',
  ],
  'Aviso relâmpago': [
    'Atenção! Nos próximos quinze minutos teremos uma condição especial no caixa. Não perca essa oportunidade única!',
    'Aviso importante: acabou de sair fornada fresquinha na nossa padaria. Venha conferir o aroma irresistível!',
  ],
  'Datas comemorativas': [
    'Nossos canais desejam boas festas, saúde e ótimos momentos a todos os clientes e amigos! Conte sempre com a gente.',
  ],
  'Motivação Academia': [
    'Bora manter o foco no treino! Cada repetição conta para o seu resultado. Hidrate-se e aproveite a nossa trilha Workout Hits!',
  ],
};

export const StudioIA: React.FC<StudioIAProps> = ({
  channels,
  calls,
  onSaveCall,
  onToast,
}) => {
  const [target, setTarget] = useState<string>('all');
  const [voiceId, setVoiceId] = useState<string>('bianca');
  const [text, setText] = useState<string>(
    'Atenção clientes! Aproveite as ofertas especiais desta tarde em toda a nossa rede.'
  );
  const [theme, setTheme] = useState<string>('Ofertas do dia');
  const [isSpeaking, setIsSpeaking] = useState(false);

  const [isRecording, setIsRecording] = useState(false);
  const [recordings, setRecordings] = useState<{ id: string; url: string; label: string; time: string }[]>([]);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const selectedVoice = VOICE_PROFILES.find((v) => v.id === voiceId) || VOICE_PROFILES[0];
  const targetLabel =
    target === 'all'
      ? `Todos os canais (${channels.length} destaque + rede)`
      : channels.find((c) => c.id === target)?.name || 'Canal selecionado';

  const handleSpeakNow = async () => {
    if (!text.trim()) {
      onToast('Digite o texto da chamada ou escolha um modelo pronto acima.');
      return;
    }
    setIsSpeaking(true);
    audioEngine.speakAnnouncement(
      text,
      voiceId,
      () => setIsSpeaking(true),
      () => setIsSpeaking(false)
    );
    await onSaveCall({
      text: text.trim(),
      voiceId: selectedVoice.id,
      voiceName: selectedVoice.name,
      voiceBadge: selectedVoice.badge,
      targetLabel,
      theme,
    });
    onToast(`Chamada enviada ao vivo com voz de ${selectedVoice.name}!`);
  };

  const handleSampleVoice = (e: React.MouseEvent, id: string, name: string) => {
    e.stopPropagation();
    setVoiceId(id);
    setIsSpeaking(true);
    audioEngine.speakAnnouncement(
      `Olá! Eu sou ${name}, da CDC Conteúdo Digital. Sua rádio indoor no ar!`,
      id,
      () => setIsSpeaking(true),
      () => setIsSpeaking(false)
    );
  };

  const handleGenerateIdea = () => {
    audioEngine.playSuccess();
    const list = AI_IDEAS[theme] || AI_IDEAS['Ofertas do dia'];
    const pick = list[Math.floor(Math.random() * list.length)];
    setText(pick);
    onToast('Roteiro gerado pela IA! Clique em "Falar agora" para transmitir.');
  };

  const toggleRecording = async () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        const now = new Date();
        const hh = String(now.getHours()).padStart(2, '0');
        const mm = String(now.getMinutes()).padStart(2, '0');
        setRecordings((prev) => [
          {
            id: `rec-${Date.now()}`,
            url,
            label: `Gravação ao vivo · ${targetLabel}`,
            time: `Hoje ${hh}:${mm}`,
          },
          ...prev,
        ]);
        stream.getTracks().forEach((t) => t.stop());
        audioEngine.playSuccess();
        onToast('Gravação salva! Clique em ouvir para testar ou transmitir.');
      };
      mediaRecorderRef.current = mr;
      mr.start();
      audioEngine.playOnAirChime();
      setIsRecording(true);
    } catch {
      onToast('Permita o acesso ao microfone no navegador para gravar sua voz.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Studio Hero Header */}
      <div className="relative overflow-hidden rounded-3xl border border-violet-500/25 bg-[#130e24] p-6">
        <img
          src="images/studio-hero.jpg"
          alt="Estúdio IA CDC"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-25"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0d0919] via-[#130e24]/90 to-fuchsia-950/40" />
        <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-rose-500/20 px-3 py-1 text-xs font-bold text-rose-300 border border-rose-500/35">
              <span className={`h-2 w-2 rounded-full bg-rose-400 ${isSpeaking || isRecording ? 'animate-ping' : ''}`} />
              {isSpeaking ? 'LOCUÇÃO NO AR AGORA' : isRecording ? 'GRAVANDO MICROFONE' : 'ESTÚDIO IA · AO VIVO'}
            </div>
            <h1 className="mt-2 font-display text-2xl font-extrabold text-white sm:text-3xl">
              Estúdio IA & Chamada Instantânea
            </h1>
            <p className="text-sm text-slate-300">
              Escolha um aviso pronto ou digite o texto — a voz fala por você na loja sem precisar de microfone.
            </p>
          </div>

          {/* Live Voice VU Meter */}
          <div className="flex items-end gap-1.5 rounded-2xl border border-white/10 bg-black/45 px-4 py-3 h-14">
            {[0.35, 0.7, 0.5, 0.95, 0.65, 1, 0.55, 0.85, 0.45].map((h, i) => (
              <span
                key={i}
                className={`w-1.5 rounded-full bg-gradient-to-t from-violet-500 via-fuchsia-400 to-cyan-300 transition-all ${
                  isSpeaking || isRecording ? 'eq-bar' : 'opacity-35'
                }`}
                style={{
                  height: `${isSpeaking || isRecording ? Math.round(h * 34) : 10}px`,
                  animationDelay: `${i * 0.08}s`,
                }}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Instant Call Composer */}
        <div className="lg:col-span-7 space-y-5 rounded-3xl border border-violet-500/20 bg-[#130f24] p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
              <Mic2 className="h-5 w-5 text-fuchsia-400" />
              Chamada instantânea
            </h2>
            <span className="rounded-full bg-rose-500/20 px-2.5 py-0.5 text-[10px] font-bold text-rose-300 border border-rose-500/30">
              AO VIVO
            </span>
          </div>

          {/* Target Channel Selector */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-400">
              1. Para qual loja enviar?
            </label>
            <select
              value={target}
              onChange={(e) => {
                audioEngine.playClick();
                setTarget(e.target.value);
              }}
              className="w-full rounded-xl border border-violet-500/25 bg-[#0c0818] px-4 py-3 text-sm font-semibold text-white outline-none focus:border-fuchsia-400"
            >
              <option value="all">Todos os canais (Rede completa · 10.000+ portas)</option>
              {channels.map((ch) => (
                <option key={ch.id} value={ch.id}>
                  {ch.name} — Porta {ch.portNumber}
                </option>
              ))}
            </select>
          </div>

          {/* Voice Selector Grid with Sample Button */}
          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-400">
              2. Escolha a Voz (clique no fone para ouvir amostra)
            </label>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {VOICE_PROFILES.map((v) => {
                const active = v.id === voiceId;
                return (
                  <div
                    key={v.id}
                    onClick={() => {
                      audioEngine.playClick();
                      setVoiceId(v.id);
                    }}
                    className={`cursor-pointer flex items-center justify-between gap-2 rounded-2xl border p-3 transition ${
                      active
                        ? 'border-fuchsia-400 bg-fuchsia-500/15 shadow-lg shadow-fuchsia-500/15'
                        : 'border-white/10 bg-[#0d0a1a] hover:border-violet-400/40'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${v.color} text-sm font-black text-white shadow-md`}
                      >
                        {v.initial}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white">{v.name}</p>
                        <p className="text-xs text-slate-400">{v.role}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleSampleVoice(e, v.id, v.name)}
                      className="rounded-xl border border-white/10 bg-white/5 p-2 text-cyan-300 transition hover:bg-violet-500/30 hover:text-white"
                      title={`Ouvir amostra de ${v.name}`}
                    >
                      <Headphones className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 1-Click Ready Templates for Beginners */}
          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-400">
              3. Avisos prontos em 1 clique (ou escreva o seu abaixo)
            </label>
            <div className="flex flex-wrap gap-2">
              {QUICK_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.label}
                  type="button"
                  onClick={() => {
                    audioEngine.playClick();
                    setText(tpl.text);
                  }}
                  className="rounded-full border border-violet-500/25 bg-violet-500/10 px-3 py-1.5 text-xs font-semibold text-violet-200 transition hover:border-fuchsia-400 hover:bg-fuchsia-500/20"
                >
                  {tpl.label}
                </button>
              ))}
            </div>
          </div>

          {/* Script Textarea */}
          <div>
            <textarea
              rows={4}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Digite o texto. A voz fala por você, sem microfone."
              className="w-full rounded-2xl border border-violet-500/25 bg-[#0c0818] p-4 text-sm text-white placeholder-slate-500 outline-none focus:border-fuchsia-400"
            />
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              onClick={handleSpeakNow}
              disabled={isSpeaking}
              className="cdc-gradient cdc-glow-violet flex items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-bold text-white shadow-xl transition hover:brightness-110 active:scale-95 disabled:opacity-60"
            >
              {isSpeaking ? (
                <>
                  <Volume2 className="h-4 w-4 animate-bounce" />
                  Falando ao vivo...
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-white" />
                  Falar agora
                </>
              )}
            </button>

            <button
              onClick={toggleRecording}
              className={`flex items-center justify-center gap-2 rounded-2xl border py-3.5 text-sm font-bold transition ${
                isRecording
                  ? 'border-rose-500 bg-rose-500/20 text-rose-200 animate-pulse'
                  : 'border-white/15 bg-white/5 text-white hover:bg-white/10'
              }`}
            >
              {isRecording ? <Square className="h-4 w-4 fill-rose-400" /> : <Mic className="h-4 w-4 text-cyan-300" />}
              {isRecording ? 'Parar gravação' : 'Gravar com microfone'}
            </button>
          </div>
        </div>

        {/* Right: AI Surprise Call + History & Recordings */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-3xl border border-violet-500/25 bg-gradient-to-br from-[#181130] to-[#120d22] p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-white flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-cyan-300" />
                Chamada surpresa com IA
              </h3>
              <span className="rounded-full bg-cyan-500/15 px-2.5 py-0.5 text-[10px] font-bold text-cyan-300">
                AUTOMÁTICO
              </span>
            </div>
            <p className="mt-1.5 text-xs text-slate-400">
              A IA cria um texto pronto e persuasivo usando o tema escolhido e o perfil do canal.
            </p>

            <div className="mt-4">
              <label className="mb-1.5 block text-xs font-semibold text-slate-400">Tema</label>
              <select
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#0c0818] px-3.5 py-2.5 text-sm font-medium text-white outline-none focus:border-cyan-400"
              >
                {Object.keys(AI_IDEAS).map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={handleGenerateIdea}
              className="mt-3.5 flex w-full items-center justify-center gap-2 rounded-xl border border-violet-400/35 bg-violet-500/15 py-2.5 text-xs font-bold text-violet-100 transition hover:bg-violet-500/25"
            >
              <Wand2 className="h-4 w-4 text-fuchsia-300" />
              Gerar ideia de chamada
            </button>
          </div>

          <div className="rounded-3xl border border-violet-500/20 bg-[#130f24] p-5 sm:p-6">
            <h3 className="font-display text-base font-bold text-white">Chamadas recentes</h3>
            <div className="mt-3.5 space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {calls.map((c) => (
                <div
                  key={c.id}
                  className="flex items-start gap-3 rounded-2xl border border-white/10 bg-[#0d0a1a] p-3.5"
                >
                  <button
                    onClick={() => {
                      audioEngine.speakAnnouncement(c.text, c.voiceId);
                      onToast(`Reproduzindo chamada de ${c.voiceName}...`);
                    }}
                    className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-500/20 text-violet-200 hover:bg-fuchsia-500/30"
                    title="Ouvir novamente"
                  >
                    <Play className="h-4 w-4 fill-current" />
                  </button>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold text-amber-300 rounded-full bg-amber-500/15 px-2 py-0.5 border border-amber-500/30">
                        {c.voiceBadge}
                      </span>
                      <span className="text-[10px] text-slate-500">{c.createdAt}</span>
                    </div>
                    <p className="mt-1.5 text-xs font-medium text-white leading-relaxed">{c.text}</p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      {c.targetLabel} · {c.voiceName}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <h4 className="mt-5 font-display text-sm font-bold text-white flex items-center gap-2">
              <Radio className="h-4 w-4 text-cyan-400" />
              Gravações de Microfone
            </h4>
            {recordings.length === 0 ? (
              <p className="mt-2 rounded-2xl border border-dashed border-white/15 p-4 text-center text-xs text-slate-500">
                Nenhuma gravação ainda. Use o botão "Gravar com microfone" ao lado.
              </p>
            ) : (
              <div className="mt-2.5 space-y-2">
                {recordings.map((rec) => (
                  <div
                    key={rec.id}
                    className="rounded-xl border border-cyan-500/25 bg-cyan-500/10 p-3"
                  >
                    <div className="flex items-center justify-between text-xs font-semibold text-white mb-1.5">
                      <span>{rec.label}</span>
                      <span className="text-[10px] text-cyan-300">{rec.time}</span>
                    </div>
                    <audio controls src={rec.url} className="h-8 w-full" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
