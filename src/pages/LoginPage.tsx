import React, { useState } from 'react';
import { Eye, EyeOff, Lock, Mail, Radio } from 'lucide-react';
import { CDCLogo } from '../components/CDCLogo';
import { AmbientVideoCanvas } from '../components/AmbientVideoCanvas';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
  active: boolean;
}

interface LoginPageProps {
  onSuccess: (user: AuthUser) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('Informe seu e-mail e sua senha para entrar.');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string; user?: AuthUser };
      if (!res.ok || !data.user) {
        setError(data.error || 'Não foi possível entrar. Confira e-mail e senha.');
        return;
      }
      onSuccess(data.user);
    } catch {
      setError('Servidor indisponível no momento. Tente novamente em instantes.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#07050e] text-white flex items-center justify-center p-4">
      <AmbientVideoCanvas className="absolute inset-0 h-full w-full opacity-80" intensity={1.1} />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#07050e]/70 via-[#0e0920]/75 to-[#07050e]" />

      <div className="relative z-10 w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <CDCLogo />
          <p className="mt-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-cyan-200">
            <Radio className="h-3.5 w-3.5" />
            Rádio Indoor & Web Streaming
          </p>
          <h1 className="mt-4 font-display text-2xl font-black text-white">Acesso ao painel CDC</h1>
          <p className="mt-1 text-sm text-slate-400">Entre com e-mail e senha para operar a rede.</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="cdc-glass rounded-[28px] p-6 sm:p-8 shadow-2xl space-y-4"
        >
          <label className="block">
            <span className="mb-1.5 block text-xs font-bold text-slate-300">E-mail</span>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
                className="w-full rounded-xl border border-violet-500/20 bg-[#0c0818] py-2.5 pl-10 pr-3.5 text-sm text-white outline-none transition focus:border-fuchsia-400 focus:ring-2 focus:ring-fuchsia-500/20"
                required
              />
            </div>
          </label>

          <label className="block">
            <span className="mb-1.5 block text-xs font-bold text-slate-300">Senha</span>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Sua senha"
                className="w-full rounded-xl border border-violet-500/20 bg-[#0c0818] py-2.5 pl-10 pr-11 text-sm text-white outline-none transition focus:border-fuchsia-400 focus:ring-2 focus:ring-fuchsia-500/20"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:text-white"
                title={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </label>

          {error && (
            <div className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-200">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="cdc-gradient cdc-glow-violet w-full rounded-2xl py-3 text-sm font-bold text-white shadow-lg transition hover:opacity-95 disabled:cursor-wait disabled:opacity-70"
          >
            {loading ? 'Entrando...' : 'Entrar no sistema'}
          </button>
        </form>

        <p className="mt-6 text-center text-[11px] font-semibold tracking-wide text-fuchsia-300">
          CDC Conteúdo Digital
        </p>
      </div>
    </div>
  );
};
