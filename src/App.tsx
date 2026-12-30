import React, { useEffect, useState } from 'react';
import { X, Sparkles } from 'lucide-react';
import { Layout } from './components/Layout';
import { MasterPlayerBar } from './components/MasterPlayerBar';
import { ShareChannelModal } from './components/ShareChannelModal';
import { Dashboard } from './pages/Dashboard';
import { RealtimeOps } from './pages/RealtimeOps';
import { Channels10k } from './pages/Channels10k';
import { StudioIA } from './pages/StudioIA';
import { Schedule } from './pages/Schedule';
import { Commercials } from './pages/Commercials';
import { Management } from './pages/Management';
import { StandalonePlayer } from './pages/StandalonePlayer';
import { LoginPage, type AuthUser } from './pages/LoginPage';
import { CDCLogo } from './components/CDCLogo';
import { audioEngine } from './engine/audioEngine';
import {
  fetchWithFallback,
  isUnauthenticatedError,
  localStore,
  setBackendActive,
  UNAUTH_EVENT,
} from './engine/localApi';
import type {
  CommercialBlock,
  DayOfWeek,
  Establishment,
  JingleItem,
  LiveTickPayload,
  NavTab,
  OfferItem,
  RadioChannel,
  Reseller,
  ScheduleBlock,
  StudioCall,
  SystemOverview,
} from './types/cdc';

const FALLBACK_CHANNEL: RadioChannel = {
  id: 'ch-boacompra',
  portNumber: 8001,
  slug: 'supermercado-boa-compra',
  name: 'Supermercado Boa Compra',
  subtitle: 'Supermercado · Filial Centro',
  segment: 'Supermercado',
  city: 'Curitiba, PR',
  resellerId: 'rev-sul',
  resellerName: 'Revenda Sul Mídia',
  status: 'NO AR',
  listeners: 195,
  currentTrack: 'Horizonte Dourado — Luna Prado',
  currentBlock: 'Bloco comercial tarde',
  genre: 'supermercado',
  image: 'images/cat-supermercado.jpg',
  cover: 'images/cover-horizonte.jpg',
  latencyMs: 18,
  bitrateKbps: 128,
  featured: true,
};

function getPublicPlayerSlug(): string | null {
  const params = new URLSearchParams(window.location.search);
  return params.get('channel') || params.get('player');
}

export function App() {
  const publicPlayerSlug = getPublicPlayerSlug();
  const isPublicPlayer = Boolean(publicPlayerSlug);

  const [authStatus, setAuthStatus] = useState<'checking' | 'authenticated' | 'unauthenticated' | 'offline'>(
    isPublicPlayer ? 'offline' : 'checking'
  );
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [globalSearch, setGlobalSearch] = useState('');
  const [selectedReseller, setSelectedReseller] = useState('all');

  const [overview, setOverview] = useState<SystemOverview | null>(null);
  const [resellers, setResellers] = useState<Reseller[]>([]);
  const [establishments, setEstablishments] = useState<Establishment[]>([]);
  const [featuredChannels, setFeaturedChannels] = useState<RadioChannel[]>([FALLBACK_CHANNEL]);
  const [schedule, setSchedule] = useState<ScheduleBlock[]>([]);
  const [commercials, setCommercials] = useState<CommercialBlock[]>([]);
  const [offers, setOffers] = useState<OfferItem[]>([]);
  const [jingles, setJingles] = useState<JingleItem[]>([]);
  const [studioCalls, setStudioCalls] = useState<StudioCall[]>([]);

  const [activeChannel, setActiveChannel] = useState<RadioChannel>(FALLBACK_CHANNEL);
  const [isPlaying, setIsPlaying] = useState(false);
  const [standaloneChannel, setStandaloneChannel] = useState<RadioChannel | null>(null);
  const [shareChannel, setShareChannel] = useState<RadioChannel | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const [showNewChannelModal, setShowNewChannelModal] = useState(false);
  const [newChName, setNewChName] = useState('');
  const [newChCity, setNewChCity] = useState('Curitiba, PR');
  const [newChSegment, setNewChSegment] = useState<Establishment['segment']>('Supermercado');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 3200);
  };

  const applyTick = (tick: LiveTickPayload) => {
    setOverview((prev) =>
      prev
        ? {
            ...prev,
            totalListeners: tick.totalListeners,
            totalInsertionsToday: tick.totalInsertionsToday,
            totalCommercialReach: tick.totalCommercialReach,
          }
        : prev
    );
    setFeaturedChannels((prev) =>
      prev.map((ch) =>
        tick.featuredListeners[ch.id] !== undefined
          ? { ...ch, listeners: tick.featuredListeners[ch.id] }
          : ch
      )
    );
    setCommercials((prev) =>
      prev.map((com) =>
        tick.commercialUpdates[com.id]
          ? {
              ...com,
              playsCount: tick.commercialUpdates[com.id].playsCount,
              audienceReach: tick.commercialUpdates[com.id].audienceReach,
            }
          : com
      )
    );
  };

  const loadAll = async (resellerId = selectedReseller) => {
    const [ov, rev, est, chData, sch, comData, calls] = await Promise.all([
      fetchWithFallback(`/api/overview?resellerId=${resellerId}`, undefined, () =>
        localStore.getOverview(resellerId)
      ),
      fetchWithFallback('/api/resellers', undefined, () => [...localStore.state.resellers]),
      fetchWithFallback('/api/establishments', undefined, () => [...localStore.state.establishments]),
      fetchWithFallback(`/api/ports?featured=true&resellerId=${resellerId}`, undefined, () =>
        localStore.getPorts({ featured: true, resellerId })
      ),
      fetchWithFallback('/api/schedule', undefined, () => [...localStore.state.schedule]),
      fetchWithFallback('/api/commercials', undefined, () => ({
        commercials: [...localStore.state.commercials],
        offers: [...localStore.state.offers],
        jingles: [...localStore.state.jingles],
      })),
      fetchWithFallback('/api/studio/calls', undefined, () => [...localStore.state.studioCalls]),
    ]);

    setOverview(ov);
    setResellers(rev);
    setEstablishments(est);
    const list = chData.items?.length ? chData.items : [FALLBACK_CHANNEL];
    setFeaturedChannels(list);
    setActiveChannel((prev) => list.find((x: RadioChannel) => x.id === prev.id) || list[0]);
    setSchedule(sch);
    setCommercials(comData.commercials || []);
    setOffers(comData.offers || []);
    setJingles(comData.jingles || []);
    setStudioCalls(calls || []);
  };

  const canUsePanel = authStatus === 'authenticated' || authStatus === 'offline';

  useEffect(() => {
    const onUnauth = () => {
      setAuthUser(null);
      setAuthStatus('unauthenticated');
    };
    const onReject = (event: PromiseRejectionEvent) => {
      if (isUnauthenticatedError(event.reason)) event.preventDefault();
    };
    window.addEventListener(UNAUTH_EVENT, onUnauth);
    window.addEventListener('unhandledrejection', onReject);
    return () => {
      window.removeEventListener(UNAUTH_EVENT, onUnauth);
      window.removeEventListener('unhandledrejection', onReject);
    };
  }, []);

  useEffect(() => {
    if (isPublicPlayer) return;
    let cancelled = false;
    (async () => {
      try {
        const health = await fetch('/api/health', { credentials: 'include' });
        const healthType = health.headers.get('content-type') || '';
        if (!health.ok || !healthType.includes('application/json')) {
          if (!cancelled) {
            setBackendActive(false);
            setAuthStatus('offline');
          }
          return;
        }
        setBackendActive(true);
        const me = await fetch('/api/auth/me', { credentials: 'include' });
        if (cancelled) return;
        if (me.ok) {
          const data = (await me.json()) as { user?: AuthUser };
          if (data.user) {
            setAuthUser(data.user);
            setAuthStatus('authenticated');
            return;
          }
        }
        setAuthStatus('unauthenticated');
      } catch {
        if (!cancelled) {
          setBackendActive(false);
          setAuthStatus('offline');
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isPublicPlayer]);

  useEffect(() => {
    if (!canUsePanel || isPublicPlayer) return;
    loadAll(selectedReseller).catch((err) => {
      if (isUnauthenticatedError(err)) {
        setAuthUser(null);
        setAuthStatus('unauthenticated');
      }
    });
  }, [selectedReseller, canUsePanel, isPublicPlayer]);

  // Direct standalone player link (?player=<slug> or ?channel=<slug>)
  useEffect(() => {
    const slug = publicPlayerSlug;
    if (!slug) return;
    const endpoint = isPublicPlayer
      ? `/api/public/player/${encodeURIComponent(slug)}`
      : `/api/ports/${encodeURIComponent(slug)}`;
    fetchWithFallback(endpoint, undefined, () => localStore.getPortByKey(slug) || null)
      .then((ch) => {
        if (ch) {
          setActiveChannel(ch);
          setStandaloneChannel(ch);
        }
      })
      .catch(() => {
        // public player keeps a local fallback; auth errors are handled by the panel gate
      });
  }, [publicPlayerSlug, isPublicPlayer]);

  // Live SSE when local API is running, or seamless local live ticker on static cloud hosting
  useEffect(() => {
    if (!canUsePanel || isPublicPlayer) return;
    let fallbackTimer: number | null = null;
    const startLocalTicker = () => {
      if (fallbackTimer !== null) return;
      fallbackTimer = window.setInterval(() => {
        applyTick(localStore.tick());
      }, 2200);
    };

    let es: EventSource | null = null;
    try {
      es = new EventSource('/api/events', { withCredentials: true });
      es.onmessage = (event) => {
        try {
          applyTick(JSON.parse(event.data) as LiveTickPayload);
        } catch {
          // ignore
        }
      };
      es.onerror = () => {
        es?.close();
        void (async () => {
          if (authStatus === 'authenticated') {
            try {
              const me = await fetch('/api/auth/me', { credentials: 'include' });
              if (me.status === 401) {
                window.dispatchEvent(new CustomEvent(UNAUTH_EVENT));
                return;
              }
            } catch {
              // keep going to local ticker if the session check itself fails
            }
          }
          startLocalTicker();
        })();
      };
    } catch {
      startLocalTicker();
    }

    return () => {
      es?.close();
      if (fallbackTimer !== null) clearInterval(fallbackTimer);
    };
  }, [canUsePanel, isPublicPlayer, authStatus]);

  const handlePlayChannel = (ch: RadioChannel) => {
    if (activeChannel.id === ch.id && isPlaying) {
      audioEngine.stopMusic();
      setIsPlaying(false);
    } else {
      setActiveChannel(ch);
      audioEngine.playOnAirChime();
      audioEngine.startMusic(ch.genre);
      setIsPlaying(true);
      showToast(`Tocando ao vivo: ${ch.name} (Porta ${ch.portNumber})`);
    }
  };

  const handleTogglePlay = () => {
    const playing = audioEngine.toggleMusic(activeChannel.genre);
    setIsPlaying(playing);
  };

  const handleNextPrev = (dir: 1 | -1) => {
    const idx = featuredChannels.findIndex((c) => c.id === activeChannel.id);
    const nextIdx = (idx + dir + featuredChannels.length) % featuredChannels.length;
    const next = featuredChannels[nextIdx];
    if (next) {
      setActiveChannel(next);
      if (isPlaying) audioEngine.startMusic(next.genre);
    }
  };

  const handleCopyLink = (ch: RadioChannel) => {
    const baseUrl = window.location.href.split('?')[0];
    const url = `${baseUrl}?player=${ch.slug}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    audioEngine.playSuccess();
    showToast(`Link copiado: ${url}`);
  };

  const handleBoostCommercial = (id: string) => {
    setCommercials((prev) =>
      prev.map((c) =>
        c.id === id
          ? { ...c, playsCount: c.playsCount + 1, audienceReach: c.audienceReach + 185 }
          : c
      )
    );
    const found = localStore.state.commercials.find((c) => c.id === id);
    if (found) {
      found.playsCount += 1;
      found.audienceReach += 185;
      localStore.save();
    }
  };

  const handleCreateChannel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChName.trim()) return;
    await fetchWithFallback(
      '/api/ports',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newChName.trim(),
          city: newChCity,
          segment: newChSegment,
        }),
      },
      () => {
        const nextPort = 8001 + localStore.state.portScaleTarget;
        const slug = `${newChName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${nextPort}`;
        const created: RadioChannel = {
          id: `ch-${Date.now()}`,
          portNumber: nextPort,
          slug,
          name: newChName.trim(),
          subtitle: `${newChSegment} · ${newChCity}`,
          segment: newChSegment,
          city: newChCity,
          resellerId: 'rev-sul',
          resellerName: 'Revenda Sul Mídia',
          status: 'NO AR',
          listeners: 42,
          currentTrack: 'Horizonte Dourado — Luna Prado',
          currentBlock: 'Musical tarde',
          genre: 'supermercado',
          image: 'images/cat-supermercado.jpg',
          cover: 'images/cover-horizonte.jpg',
          latencyMs: 17,
          bitrateKbps: 128,
          featured: true,
        };
        localStore.state.featuredChannels.unshift(created);
        localStore.state.establishments.unshift({
          id: `est-${Date.now()}`,
          name: created.name,
          segment: created.segment,
          city: created.city,
          resellerId: created.resellerId,
          resellerName: created.resellerName,
          channelId: created.id,
          channelName: created.name,
          image: created.image,
          status: 'Online',
        });
        localStore.seedScheduleForChannel(created.id);
        localStore.rebuildPool(localStore.state.portScaleTarget + 1);
        localStore.save();
        return created;
      }
    );
    audioEngine.playSuccess();
    setNewChName('');
    setShowNewChannelModal(false);
    await loadAll();
    showToast('Novo canal criado com grade pronta e colocado NO AR!');
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    } catch {
      // ignore network errors on logout
    }
    setAuthUser(null);
    setAuthStatus('unauthenticated');
  };

  if (authStatus === 'checking') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#07050e] text-white">
        <CDCLogo />
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-fuchsia-400/30 border-t-cyan-300" />
        <p className="text-xs font-semibold text-slate-400">Carregando CDC Conteúdo Digital...</p>
      </div>
    );
  }

  if (!isPublicPlayer && authStatus === 'unauthenticated') {
    return (
      <LoginPage
        onSuccess={(user) => {
          setAuthUser(user);
          setAuthStatus('authenticated');
        }}
      />
    );
  }

  if (isPublicPlayer && !standaloneChannel) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#07050e] text-white">
        <CDCLogo />
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-fuchsia-400/30 border-t-cyan-300" />
        <p className="text-xs font-semibold text-slate-400">Abrindo player do canal...</p>
      </div>
    );
  }

  if (standaloneChannel) {
    return (
      <>
        <StandalonePlayer
          channel={standaloneChannel}
          isPlaying={isPlaying && activeChannel.id === standaloneChannel.id}
          onTogglePlay={() => handlePlayChannel(standaloneChannel)}
          onBack={() => setStandaloneChannel(null)}
          onCopyLink={handleCopyLink}
        />
        {toast && (
          <div className="fixed top-5 right-5 z-50 rounded-2xl border border-fuchsia-400/40 bg-[#17102c]/95 px-4 py-3 text-xs font-bold text-white shadow-2xl">
            {toast}
          </div>
        )}
      </>
    );
  }

  return (
    <>
      <Layout
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        globalSearch={globalSearch}
        onGlobalSearchChange={(v) => {
          setGlobalSearch(v);
          if (v.trim() && activeTab !== 'channels') setActiveTab('channels');
        }}
        totalPorts={overview?.totalPorts ?? 10000}
        totalListeners={overview?.totalListeners ?? 764000}
        onQuickNewChannel={() => setShowNewChannelModal(true)}
        userName={authUser?.name}
        userRole={authUser?.role === 'admin' ? 'Administrador' : authUser?.role || 'Operacional'}
        onLogout={authStatus === 'authenticated' ? handleLogout : undefined}
      >
        {activeTab === 'dashboard' && (
          <Dashboard
            overview={overview}
            resellers={resellers}
            selectedReseller={selectedReseller}
            onSelectReseller={setSelectedReseller}
            featuredChannels={featuredChannels}
            activeChannel={activeChannel}
            isPlaying={isPlaying}
            onPlayChannel={handlePlayChannel}
            onShareChannel={(ch) => setShareChannel(ch)}
            onOpenStandalone={(ch) => setStandaloneChannel(ch)}
            onGoToTab={setActiveTab}
            onNewChannel={() => setShowNewChannelModal(true)}
          />
        )}

        {activeTab === 'realtime' && (
          <RealtimeOps
            channels={featuredChannels}
            activeChannel={activeChannel}
            isPlaying={isPlaying}
            totalListeners={overview?.totalListeners ?? 764000}
            onPlayChannel={handlePlayChannel}
            onCopyLink={handleCopyLink}
            onOpenStandalone={(ch) => setStandaloneChannel(ch)}
            onGoToStudio={() => setActiveTab('studio')}
          />
        )}

        {activeTab === 'channels' && (
          <Channels10k
            featuredChannels={featuredChannels}
            activeChannel={activeChannel}
            isPlaying={isPlaying}
            totalPorts={overview?.totalPorts ?? 10000}
            externalSearch={globalSearch}
            onPlayChannel={handlePlayChannel}
            onToggleChannelStatus={async (ch) => {
              await fetchWithFallback(
                `/api/ports/${ch.id}/status`,
                { method: 'PATCH' },
                () => {
                  const found = localStore.getPortByKey(ch.id);
                  if (found) {
                    found.status = found.status === 'NO AR' ? 'PAUSADO' : 'NO AR';
                    localStore.save();
                  }
                  return found;
                }
              );
              audioEngine.playClick();
              await loadAll();
            }}
            onShareChannel={(ch) => setShareChannel(ch)}
            onOpenStandalone={(ch) => setStandaloneChannel(ch)}
            onNewChannel={() => setShowNewChannelModal(true)}
            onScalePool={async (target) => {
              await fetchWithFallback(
                '/api/ports/scale',
                {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ target }),
                },
                () => {
                  localStore.rebuildPool(target);
                  localStore.save();
                  return { ok: true, totalPorts: target };
                }
              );
              await loadAll();
            }}
            onToast={showToast}
          />
        )}

        {activeTab === 'studio' && (
          <StudioIA
            channels={featuredChannels}
            calls={studioCalls}
            onSaveCall={async (call) => {
              await fetchWithFallback(
                '/api/studio/calls',
                {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(call),
                },
                () => {
                  const now = new Date();
                  const item: StudioCall = {
                    ...call,
                    id: `call-${Date.now()}`,
                    createdAt: `Hoje ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
                  };
                  localStore.state.studioCalls.unshift(item);
                  localStore.save();
                  return item;
                }
              );
              await loadAll();
            }}
            onToast={showToast}
          />
        )}

        {activeTab === 'schedule' && (
          <Schedule
            channels={featuredChannels}
            schedule={schedule}
            onAddBlock={async (block) => {
              await fetchWithFallback(
                '/api/schedule',
                {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(block),
                },
                () => {
                  const created = { ...block, id: `sch-${Date.now()}` };
                  localStore.state.schedule.push(created);
                  localStore.save();
                  return created;
                }
              );
              await loadAll();
            }}
            onUpdateBlock={async (id, data) => {
              await fetchWithFallback(
                `/api/schedule/${id}`,
                {
                  method: 'PATCH',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(data),
                },
                () => {
                  const found = localStore.state.schedule.find((s) => s.id === id);
                  if (found) {
                    Object.assign(found, data);
                    localStore.save();
                  }
                  return found;
                }
              );
              await loadAll();
            }}
            onDeleteBlock={async (id) => {
              await fetchWithFallback(`/api/schedule/${id}`, { method: 'DELETE' }, () => {
                localStore.state.schedule = localStore.state.schedule.filter((s) => s.id !== id);
                localStore.save();
                return { ok: true };
              });
              await loadAll();
            }}
            onCopyDay={async (channelId: string, fromDay: DayOfWeek, toDay: DayOfWeek) => {
              await fetchWithFallback(
                '/api/schedule/copy',
                {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ channelId, fromDay, toDay }),
                },
                () => {
                  const src = localStore.state.schedule.filter(
                    (s) => s.channelId === channelId && s.day === fromDay
                  );
                  localStore.state.schedule = localStore.state.schedule.filter(
                    (s) => !(s.channelId === channelId && s.day === toDay)
                  );
                  localStore.state.schedule.push(
                    ...src.map((s, i) => ({
                      ...s,
                      id: `sch-${channelId}-${toDay}-${Date.now()}-${i}`,
                      day: toDay,
                    }))
                  );
                  localStore.save();
                  return { ok: true };
                }
              );
              await loadAll();
            }}
            onToast={showToast}
          />
        )}

        {activeTab === 'commercials' && (
          <Commercials
            commercials={commercials}
            offers={offers}
            jingles={jingles}
            totalCommercialReach={overview?.totalCommercialReach ?? 3468090}
            onAddCommercial={async (item) => {
              await fetchWithFallback(
                '/api/commercials',
                {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(item),
                },
                () => {
                  const created: CommercialBlock = {
                    id: `com-${Date.now()}`,
                    title: item.title || 'Nova Campanha',
                    clientName: item.clientName || 'Anunciante CDC',
                    channelId: item.channelId || 'ch-boacompra',
                    channelName: item.channelName || 'Supermercado',
                    destination: item.destination || 'Rede CDC',
                    period: '2026-01-01 — 2030-12-31',
                    frequency: item.frequency || 'A cada 3 músicas',
                    status: 'Vigente',
                    playsCount: item.playsCount || 450,
                    audienceReach: item.audienceReach || 68400,
                    durationSec: 30,
                  };
                  localStore.state.commercials.unshift(created);
                  localStore.save();
                  return created;
                }
              );
              await loadAll();
            }}
            onToggleCommercial={async (id) => {
              await fetchWithFallback(
                `/api/commercials/${id}`,
                { method: 'PATCH' },
                () => {
                  const found = localStore.state.commercials.find((c) => c.id === id);
                  if (found) {
                    found.status = found.status === 'Vigente' ? 'Pausado' : 'Vigente';
                    localStore.save();
                  }
                  return found;
                }
              );
              await loadAll();
            }}
            onDeleteCommercial={async (id) => {
              await fetchWithFallback(`/api/commercials/${id}`, { method: 'DELETE' }, () => {
                localStore.state.commercials = localStore.state.commercials.filter((c) => c.id !== id);
                localStore.save();
                return { ok: true };
              });
              await loadAll();
            }}
            onAddOffer={async (item) => {
              await fetchWithFallback(
                '/api/offers',
                {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(item),
                },
                () => {
                  const created: OfferItem = {
                    id: `off-${Date.now()}`,
                    title: item.title || 'Oferta Especial',
                    description: item.description || 'Aproveite hoje na loja!',
                    price: item.price || 'R$ 19,90',
                    channelId: 'ch-boacompra',
                    channelName: 'Supermercado Boa Compra',
                    badge: item.badge || 'OFERTA',
                    active: true,
                  };
                  localStore.state.offers.unshift(created);
                  localStore.save();
                  return created;
                }
              );
              await loadAll();
            }}
            onDeleteOffer={async (id) => {
              await fetchWithFallback(`/api/offers/${id}`, { method: 'DELETE' }, () => {
                localStore.state.offers = localStore.state.offers.filter((o) => o.id !== id);
                localStore.save();
                return { ok: true };
              });
              await loadAll();
            }}
            onAddJingle={async (item) => {
              await fetchWithFallback(
                '/api/jingles',
                {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(item),
                },
                () => {
                  const created: JingleItem = {
                    id: `jng-${Date.now()}`,
                    title: item.title || 'Nova Vinheta IA',
                    style: item.style || 'Institucional · Pop',
                    tag: item.tag || 'VOZ IA',
                    duration: item.duration || '0:10',
                    script: item.script || 'CDC Conteúdo Digital no ar!',
                  };
                  localStore.state.jingles.unshift(created);
                  localStore.save();
                  return created;
                }
              );
              await loadAll();
            }}
            onDeleteJingle={async (id) => {
              await fetchWithFallback(`/api/jingles/${id}`, { method: 'DELETE' }, () => {
                localStore.state.jingles = localStore.state.jingles.filter((j) => j.id !== id);
                localStore.save();
                return { ok: true };
              });
              await loadAll();
            }}
            onBoostCommercial={handleBoostCommercial}
            onToast={showToast}
          />
        )}

        {(activeTab === 'resellers' ||
          activeTab === 'establishments' ||
          activeTab === 'players' ||
          activeTab === 'reports') && (
          <Management
            mode={activeTab}
            resellers={resellers}
            establishments={establishments}
            channels={featuredChannels}
            commercials={commercials}
            onAddReseller={async (data) => {
              await fetchWithFallback(
                '/api/resellers',
                {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(data),
                },
                () => {
                  const created: Reseller = {
                    id: `rev-${Date.now()}`,
                    name: data.name || 'Nova Revenda',
                    region: data.region || 'Brasil',
                    contact: 'contato@revenda.com.br',
                    activeChannels: 25,
                    status: 'Ativo',
                  };
                  localStore.state.resellers.unshift(created);
                  localStore.save();
                  return created;
                }
              );
              await loadAll();
            }}
            onDeleteReseller={async (id) => {
              await fetchWithFallback(`/api/resellers/${id}`, { method: 'DELETE' }, () => {
                localStore.state.resellers = localStore.state.resellers.filter((r) => r.id !== id);
                localStore.save();
                return { ok: true };
              });
              await loadAll();
            }}
            onAddEstablishment={async (data) => {
              await fetchWithFallback(
                '/api/establishments',
                {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify(data),
                },
                () => {
                  const created: Establishment = {
                    id: `est-${Date.now()}`,
                    name: data.name || 'Novo Estabelecimento',
                    segment: data.segment || 'Supermercado',
                    city: data.city || 'Curitiba, PR',
                    resellerId: 'rev-sul',
                    resellerName: 'Revenda Sul Mídia',
                    channelId: 'ch-boacompra',
                    channelName: 'Supermercado',
                    image: 'images/cat-supermercado.jpg',
                    status: 'Online',
                  };
                  localStore.state.establishments.unshift(created);
                  localStore.save();
                  return created;
                }
              );
              await loadAll();
            }}
            onDeleteEstablishment={async (id) => {
              await fetchWithFallback(`/api/establishments/${id}`, { method: 'DELETE' }, () => {
                localStore.state.establishments = localStore.state.establishments.filter((e) => e.id !== id);
                localStore.save();
                return { ok: true };
              });
              await loadAll();
            }}
            onOpenStandalone={(ch) => setStandaloneChannel(ch)}
            onShareChannel={(ch) => setShareChannel(ch)}
            onToast={showToast}
          />
        )}
      </Layout>

      {/* MasterPlayerBar with Share */}
      <MasterPlayerBar
        channel={activeChannel}
        isPlaying={isPlaying}
        onTogglePlay={handleTogglePlay}
        onNext={() => handleNextPrev(1)}
        onPrev={() => handleNextPrev(-1)}
        onOpenStandalone={(ch) => setStandaloneChannel(ch)}
        onShareChannel={(ch) => setShareChannel(ch)}
      />

      {/* QR Code & WhatsApp Share Modal */}
      <ShareChannelModal
        channel={shareChannel}
        onClose={() => setShareChannel(null)}
        onCopyLink={handleCopyLink}
        onOpenStandalone={(ch) => setStandaloneChannel(ch)}
      />

      {/* Quick New Channel Modal */}
      {showNewChannelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <form
            onSubmit={handleCreateChannel}
            className="w-full max-w-md rounded-3xl border border-violet-500/30 bg-[#130e24] p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-cyan-400" />
                Criar Novo Canal / Porta
              </h3>
              <button
                type="button"
                onClick={() => setShowNewChannelModal(false)}
                className="rounded-full bg-white/10 p-1.5 text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-slate-400">
              O sistema gera automaticamente a nova porta, a grade semanal pronta e o QR Code / link exclusivo da loja.
            </p>
            <input
              type="text"
              value={newChName}
              onChange={(e) => setNewChName(e.target.value)}
              placeholder="Nome do canal / estabelecimento"
              className="w-full rounded-xl border border-white/15 bg-[#0c0818] px-3.5 py-2.5 text-sm text-white outline-none focus:border-fuchsia-400"
              required
            />
            <input
              type="text"
              value={newChCity}
              onChange={(e) => setNewChCity(e.target.value)}
              placeholder="Cidade / UF"
              className="w-full rounded-xl border border-white/15 bg-[#0c0818] px-3.5 py-2.5 text-sm text-white outline-none focus:border-fuchsia-400"
            />
            <select
              value={newChSegment}
              onChange={(e) => setNewChSegment(e.target.value as Establishment['segment'])}
              className="w-full rounded-xl border border-white/15 bg-[#0c0818] px-3.5 py-2.5 text-sm text-white outline-none"
            >
              <option value="Supermercado">Supermercado</option>
              <option value="Academia">Academia</option>
              <option value="Lanchonete">Lanchonete</option>
              <option value="Farmácia">Farmácia</option>
              <option value="Empório">Empório</option>
              <option value="Hotel">Hotel</option>
              <option value="Rádio Web">Rádio Web</option>
            </select>
            <button
              type="submit"
              className="cdc-gradient w-full rounded-2xl py-3 text-sm font-bold text-white shadow-lg"
            >
              Colocar canal NO AR agora
            </button>
          </form>
        </div>
      )}

      {toast && (
        <div className="fixed top-20 right-4 z-50 rounded-2xl border border-fuchsia-400/40 bg-[#17102c]/95 px-4 py-3 text-xs font-bold text-white shadow-2xl backdrop-blur-md">
          {toast}
        </div>
      )}
    </>
  );
}

export default App;
