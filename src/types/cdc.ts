export type ChannelStatus = 'NO AR' | 'PAUSADO' | 'OFFLINE';
export type BlockType = 'JINGLE' | 'MÚSICA' | 'BLOCO COMERCIAL' | 'CHAMADA' | 'AO VIVO';
export type DayOfWeek = 'Segunda' | 'Terça' | 'Quarta' | 'Quinta' | 'Sexta' | 'Sábado' | 'Domingo';
export type MusicGenre = 'supermercado' | 'workout' | 'pop' | 'sertanejo';

export interface Reseller {
  id: string;
  name: string;
  region: string;
  contact: string;
  activeChannels: number;
  status: 'Ativo' | 'Inativo';
}

export interface Establishment {
  id: string;
  name: string;
  segment: 'Supermercado' | 'Academia' | 'Lanchonete' | 'Farmácia' | 'Empório' | 'Hotel' | 'Rádio Web';
  city: string;
  resellerId: string;
  resellerName: string;
  channelId: string;
  channelName: string;
  image: string;
  status: 'Online' | 'Offline';
}

export interface RadioChannel {
  id: string;
  portNumber: number;
  slug: string;
  name: string;
  subtitle: string;
  segment: Establishment['segment'];
  city: string;
  resellerId: string;
  resellerName: string;
  status: ChannelStatus;
  listeners: number;
  currentTrack: string;
  currentBlock: string;
  genre: MusicGenre;
  image: string;
  cover: string;
  latencyMs: number;
  bitrateKbps: number;
  featured?: boolean;
}

export interface ScheduleBlock {
  id: string;
  channelId: string;
  day: DayOfWeek;
  time: string;
  title: string;
  type: BlockType;
  durationMin: number;
  isNowPlaying?: boolean;
}

export interface CommercialBlock {
  id: string;
  title: string;
  clientName: string;
  channelId: string;
  channelName: string;
  destination: string;
  period: string;
  frequency: string;
  status: 'Vigente' | 'Pausado';
  playsCount: number;
  audienceReach: number;
  durationSec: number;
}

export interface OfferItem {
  id: string;
  title: string;
  description: string;
  price: string;
  oldPrice?: string;
  channelId: string;
  channelName: string;
  badge: string;
  active: boolean;
}

export interface JingleItem {
  id: string;
  title: string;
  style: string;
  tag: 'CANTADO' | 'VOZ IA' | 'VINHETA';
  duration: string;
  script: string;
}

export interface StudioCall {
  id: string;
  text: string;
  voiceId: string;
  voiceName: string;
  voiceBadge: 'COM LOCUTOR' | 'VOZ IA' | 'MICROFONE';
  targetLabel: string;
  createdAt: string;
  theme?: string;
}

export interface SystemOverview {
  resellersCount: number;
  establishmentsCount: number;
  totalPorts: number;
  onlinePorts: number;
  offlinePorts: number;
  pausedPorts: number;
  totalListeners: number;
  totalInsertionsToday: number;
  totalCommercialReach: number;
  activity24h: { hour: string; plays: number; reach: number }[];
}

export interface LiveTickPayload {
  timestamp: string;
  totalListeners: number;
  totalInsertionsToday: number;
  totalCommercialReach: number;
  featuredListeners: Record<string, number>;
  commercialUpdates: Record<string, { playsCount: number; audienceReach: number }>;
}

export type NavTab =
  | 'dashboard'
  | 'realtime'
  | 'resellers'
  | 'establishments'
  | 'channels'
  | 'schedule'
  | 'studio'
  | 'commercials'
  | 'players'
  | 'reports';
