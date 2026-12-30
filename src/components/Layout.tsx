import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard,
  Activity,
  Users,
  Store,
  Radio,
  CalendarClock,
  Mic2,
  Megaphone,
  MonitorSmartphone,
  BarChart3,
  Search,
  Volume2,
  VolumeX,
  HelpCircle,
  Plus,
  X,
  Sparkles,
  Grid,
  LogOut,
} from 'lucide-react';
import { CDCLogo } from './CDCLogo';
import { audioEngine } from '../engine/audioEngine';
import type { NavTab } from '../types/cdc';

interface LayoutProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  globalSearch: string;
  onGlobalSearchChange: (v: string) => void;
  totalPorts: number;
  totalListeners: number;
  onQuickNewChannel: () => void;
  userName?: string;
  userRole?: string;
  onLogout?: () => void;
  children: React.ReactNode;
}

interface NavGroup {
  label: string;
  items: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }>; badge?: string }[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: 'VISÃO GERAL',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'realtime', label: 'Operação em Tempo Real', icon: Activity, badge: 'AO VIVO' },
    ],
  },
  {
    label: 'GESTÃO',
    items: [
      { id: 'resellers', label: 'Revendedores', icon: Users },
      { id: 'establishments', label: 'Estabelecimentos', icon: Store },
      { id: 'channels', label: 'Canais de Rádio', icon: Radio, badge: '10k+' },
    ],
  },
  {
    label: 'PROGRAMAÇÃO INDOOR',
    items: [
      { id: 'schedule', label: 'Grade de Programação', icon: CalendarClock },
      { id: 'studio', label: 'Estúdio IA & Voz', icon: Mic2, badge: 'IA' },
      { id: 'commercials', label: 'Comerciais e Campanhas', icon: Megaphone },
    ],
  },
  {
    label: 'OPERAÇÃO',
    items: [
      { id: 'players', label: 'Dispositivos (Players)', icon: MonitorSmartphone },
      { id: 'reports', label: 'Relatórios', icon: BarChart3 },
    ],
  },
];

export const Layout: React.FC<LayoutProps> = ({
  activeTab,
  onSelectTab,
  globalSearch,
  onGlobalSearchChange,
  totalPorts,
  totalListeners,
  onQuickNewChannel,
  userName,
  userRole,
  onLogout,
  children,
}) => {
  const [sfxOn, setSfxOn] = useState(true);
  const [showHelp, setShowHelp] = useState(false);
  const [showMobileMore, setShowMobileMore] = useState(false);

  const toggleSfx = () => {
    const next = !sfxOn;
    setSfxOn(next);
    audioEngine.sfxEnabled = next;
    if (next) audioEngine.playSuccess();
  };

  const handleNav = (tab: NavTab) => {
    audioEngine.playClick();
    onSelectTab(tab);
    setShowMobileMore(false);
  };

  return (
    <div className="min-h-screen cdc-grid-bg text-white flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-violet-500/15 bg-[#090613]/80 backdrop-blur-2xl">
        <div className="flex h-16 items-center justify-between gap-4 px-4 lg:px-6">
          <div className="flex items-center gap-6">
            <button onClick={() => handleNav('dashboard')} className="text-left">
              <CDCLogo />
            </button>

            {/* Quick status pill */}
            <div className="hidden xl:flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              <span className="tabular-nums font-bold">{totalPorts.toLocaleString('pt-BR')}</span>
              <span className="text-emerald-200/80">portas prontas</span>
              <span className="text-white/20">·</span>
              <span className="tabular-nums font-bold text-cyan-300">
                {totalListeners.toLocaleString('pt-BR')}
              </span>
              <span className="text-cyan-200/80">ouvintes ao vivo</span>
            </div>
          </div>

          {/* Search */}
          <div className="relative hidden max-w-md flex-1 md:block">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => onGlobalSearchChange(e.target.value)}
              placeholder="Buscar canal, porta, cidade ou campanha..."
              className="w-full rounded-xl border border-violet-500/20 bg-[#130f24] py-2 pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none transition focus:border-fuchsia-500/50 focus:ring-2 focus:ring-fuchsia-500/20"
            />
          </div>

          {/* Right Utilities */}
          <div className="flex items-center gap-2">
            <button
              onClick={toggleSfx}
              className={`flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                sfxOn
                  ? 'border-violet-500/30 bg-violet-500/15 text-violet-200 hover:bg-violet-500/25'
                  : 'border-white/10 bg-white/5 text-slate-400 hover:text-white'
              }`}
              title="Ligar ou desligar efeitos sonoros da interface"
            >
              {sfxOn ? <Volume2 className="h-4 w-4 text-fuchsia-400" /> : <VolumeX className="h-4 w-4" />}
              <span className="hidden sm:inline">{sfxOn ? 'Som Ativo' : 'Mudo'}</span>
            </button>

            <button
              onClick={() => {
                audioEngine.playClick();
                setShowHelp(true);
              }}
              className="flex items-center gap-1.5 rounded-xl border border-cyan-500/30 bg-cyan-500/10 px-3 py-2 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/20"
              title="Guia fácil para iniciantes"
            >
              <HelpCircle className="h-4 w-4" />
              <span className="hidden sm:inline">Guia Fácil</span>
            </button>

            <div className="hidden items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 sm:flex">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg cdc-gradient text-xs font-black">
                {(userName || 'CDC').slice(0, 2).toUpperCase()}
              </div>
              <div className="leading-tight">
                <p className="text-xs font-bold text-white">{userName || 'Administrador'}</p>
                <p className="text-[10px] text-emerald-400">{userRole || 'Operacional'}</p>
              </div>
            </div>

            {onLogout && (
              <button
                onClick={() => {
                  audioEngine.playClick();
                  onLogout();
                }}
                className="flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-white/10 hover:text-white"
                title="Sair do sistema"
              >
                <LogOut className="h-4 w-4 text-fuchsia-300" />
                <span>Sair</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex w-64 shrink-0 flex-col justify-between border-r border-violet-500/15 bg-[#0b0717]/75 backdrop-blur-2xl px-3.5 py-5 pb-36">
          <nav className="space-y-6">
            {NAV_GROUPS.map((group) => (
              <div key={group.label}>
                <p className="mb-2 px-3 text-[10px] font-bold tracking-widest text-slate-500">
                  {group.label}
                </p>
                <div className="space-y-1">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleNav(item.id)}
                        className={`group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                          active
                            ? 'cdc-gradient text-white shadow-lg shadow-fuchsia-600/25'
                            : 'text-slate-300 hover:bg-white/5 hover:text-white'
                        }`}
                      >
                        <span className="flex items-center gap-3">
                          <Icon
                            className={`h-4 w-4 ${
                              active ? 'text-white' : 'text-violet-400 group-hover:text-fuchsia-300'
                            }`}
                          />
                          <span>{item.label}</span>
                        </span>
                        {item.badge && (
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              active
                                ? 'bg-white/20 text-white'
                                : 'bg-violet-500/20 text-violet-300 border border-violet-500/30'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          {/* Footer Branding */}
          <div className="mt-8 rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-950/60 to-fuchsia-950/30 p-3.5">
            <p className="text-xs font-bold text-white">CDC Conteúdo Digital</p>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
              Sistema completo de Rádio Indoor, Estúdio IA e Gestão Comercial.
            </p>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-w-0 px-4 py-6 pb-48 sm:px-6 lg:px-8 lg:pb-36">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="mx-auto max-w-[1400px]"
            >
              {children}
            </motion.div>
          </AnimatePresence>

          {/* Persistent Content Footer */}
          <footer className="mx-auto mt-12 flex max-w-[1400px] flex-col items-center justify-between gap-2 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row">
            <span>© {new Date().getFullYear()} CDC — Conceito de Sistema · Todos os direitos reservados</span>
            <span className="font-bold tracking-wide text-fuchsia-300">CDC Conteúdo Digital</span>
          </footer>
        </main>
      </div>

      {/* Floating Modern Action Buttons (Tablet/iFood style FABs) */}
      <div className="fixed bottom-36 right-4 z-30 flex flex-col gap-2.5 lg:bottom-28 lg:right-6">
        <button
          onClick={() => {
            audioEngine.playClick();
            onQuickNewChannel();
          }}
          className="flex items-center gap-2 rounded-full border border-violet-400/40 bg-[#17112b]/95 px-4 py-2.5 text-xs font-bold text-white shadow-xl backdrop-blur-md transition hover:scale-105 hover:border-fuchsia-400"
          title="Criar novo canal ou porta de rádio"
        >
          <Plus className="h-4 w-4 text-cyan-400" />
          <span className="hidden sm:inline">Novo Canal</span>
        </button>

        <button
          onClick={() => handleNav('studio')}
          className="cdc-gradient cdc-glow-violet flex items-center gap-2 rounded-full px-4 py-3 text-xs font-bold text-white shadow-2xl transition hover:scale-105 active:scale-95"
          title="Falar ao vivo nos canais agora"
        >
          <Mic2 className="h-4 w-4 animate-pulse" />
          <span>Falar Ao Vivo</span>
        </button>
      </div>

      {/* Mobile & Tablet Floating Bottom Navigation Dock */}
      <div className="fixed bottom-[70px] left-1/2 z-30 w-[94%] max-w-md -translate-x-1/2 lg:hidden">
        <div className="cdc-glass flex items-center justify-around rounded-2xl px-2 py-2 shadow-2xl">
          {[
            { id: 'dashboard' as NavTab, label: 'Início', icon: LayoutDashboard },
            { id: 'channels' as NavTab, label: 'Canais', icon: Radio },
            { id: 'studio' as NavTab, label: 'Estúdio IA', icon: Mic2 },
            { id: 'schedule' as NavTab, label: 'Grade', icon: CalendarClock },
            { id: 'commercials' as NavTab, label: 'Comercial', icon: Megaphone },
          ].map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1.5 text-[10px] font-semibold transition ${
                  active ? 'cdc-gradient text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
          <button
            onClick={() => {
              audioEngine.playClick();
              setShowMobileMore(true);
            }}
            className="flex flex-col items-center gap-0.5 rounded-xl px-2.5 py-1.5 text-[10px] font-semibold text-slate-400 hover:text-white"
          >
            <Grid className="h-4 w-4" />
            <span>Mais</span>
          </button>
        </div>
      </div>

      {/* Mobile More Menu Drawer */}
      {showMobileMore && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm lg:hidden">
          <div className="w-full max-w-lg rounded-t-3xl border-t border-violet-500/30 bg-[#120d22] p-6">
            <div className="mb-4 flex items-center justify-between">
              <span className="font-display text-lg font-bold">Todas as Áreas · CDC</span>
              <button
                onClick={() => setShowMobileMore(false)}
                className="rounded-full bg-white/10 p-1.5 text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {NAV_GROUPS.flatMap((g) => g.items).map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNav(item.id)}
                    className={`flex items-center gap-2.5 rounded-xl border p-3 text-left text-xs font-semibold ${
                      activeTab === item.id
                        ? 'cdc-gradient border-transparent text-white'
                        : 'border-white/10 bg-white/5 text-slate-200'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Beginner-Friendly Guided Help Modal */}
      {showHelp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-xl rounded-3xl border border-violet-500/30 bg-[#130e24] p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="cdc-gradient flex h-9 w-9 items-center justify-center rounded-xl">
                  <Sparkles className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-white">
                    Guia Fácil — Como usar o CDC
                  </h3>
                  <p className="text-xs text-slate-400">
                    Feito para qualquer pessoa operar em segundos
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowHelp(false)}
                className="rounded-full bg-white/10 p-2 text-slate-300 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-3 text-sm text-slate-300">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
                <p className="font-bold text-white">1. Ouvir e Trocar de Rádio</p>
                <p className="mt-0.5 text-xs text-slate-400">
                  Deslize os cartões de canais no Dashboard ou clique em <strong>Tocar</strong> na barra inferior. Você pode copiar o link ou abrir o Player da loja em 1 clique.
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
                <p className="font-bold text-white">2. Falar Ao Vivo sem Microfone (Estúdio IA)</p>
                <p className="mt-0.5 text-xs text-slate-400">
                  Clique no botão flutuante <strong>Falar Ao Vivo</strong>, escolha uma voz (Clara, Rafael, Marcos ou Bianca), digite o aviso e aperte <strong>Falar agora</strong>. O som baixa a música e anuncia na hora!
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
                <p className="font-bold text-white">3. Vender Mais com Blocos Comerciais</p>
                <p className="mt-0.5 text-xs text-slate-400">
                  Em <strong>Comerciais e Campanhas</strong>, acompanhe os números crescentes de alcance em tempo real e use o <strong>Modo Apresentação Cliente</strong> para mostrar o impacto ao anunciante.
                </p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-3.5">
                <p className="font-bold text-white">4. Escala de 10.000+ Portas/Links</p>
                <p className="mt-0.5 text-xs text-slate-400">
                  Na aba <strong>Canais de Rádio</strong>, alterne para o modo <strong>Alta Escala (10.000 Portas)</strong> para pesquisar, monitorar e copiar links de milhares de unidades sem lentidão.
                </p>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between">
              <span className="text-xs font-semibold text-fuchsia-300">CDC Conteúdo Digital</span>
              <button
                onClick={() => {
                  audioEngine.playSuccess();
                  setShowHelp(false);
                }}
                className="cdc-gradient rounded-xl px-5 py-2.5 text-xs font-bold text-white shadow-lg"
              >
                Entendi, vamos começar!
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
