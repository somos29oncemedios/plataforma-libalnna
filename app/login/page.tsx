'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '../supabase';
import { LibalnnaBrandBar, IconLock, IconEye, IconEyeOff } from '@/components/BrandIcons';

const STORAGE_EMAIL_KEY = 'libalnna_remember_email';

export default function LoginAdmin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [recordarUsuario, setRecordarUsuario] = useState(false);
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    try {
      const savedEmail = localStorage.getItem(STORAGE_EMAIL_KEY);
      if (savedEmail) {
        setEmail(savedEmail);
        setRecordarUsuario(true);
      }
    } catch {
      // Ignorar si el navegador restringe localStorage
    }
  }, []);

  const iniciarSesion = async (e: React.FormEvent) => {
    e.preventDefault();
    setCargando(true);
    setError('');

    try {
      if (recordarUsuario) {
        localStorage.setItem(STORAGE_EMAIL_KEY, email.trim().toLowerCase());
      } else {
        localStorage.removeItem(STORAGE_EMAIL_KEY);
      }
    } catch {
      // Ignorar errores de almacenamiento local
    }

    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (authError) {
      setError('Correo o contraseña incorrectos.');
      setCargando(false);
    } else if (data.session) {
      document.cookie = 'libalnna_admin=true; path=/; max-age=86400';
      if (data.user?.user_metadata?.debe_cambiar_password) {
        window.location.href = '/cambiar-password';
      } else {
        window.location.href = '/panel';
      }
    }
  };

  return (
    <main className="container mx-auto py-16 px-4 flex justify-center items-center min-h-[75vh]">
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden w-full max-w-md shadow-xl text-center">
        <LibalnnaBrandBar className="h-1.5" />
        <div className="p-9 md:p-10">
          <div className="w-16 h-16 bg-libalnna-dark text-white rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-md">
            <IconLock className="w-8 h-8" />
          </div>

          <h1 className="text-3xl md:text-4xl text-libalnna-dark uppercase mb-1">Acceso Oficial</h1>
          <p className="text-gray-500 text-sm font-medium mb-8">Inicia sesión para administrar LIBALNNA.</p>

          <form onSubmit={iniciarSesion} className="flex flex-col gap-4 text-left">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                Correo Electrónico
              </label>
              <input
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-gray-300 p-3 rounded-xl focus:outline-none focus:border-libalnna-blue focus:ring-2 focus:ring-libalnna-blue/15 bg-gray-50 focus:bg-white transition-all text-sm"
                required
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-600">
                  Contraseña
                </label>
                <Link
                  href="/recuperar-password"
                  className="text-xs font-semibold text-libalnna-blue hover:underline"
                >
                  ¿Olvidaste tu contraseña?
                </Link>
              </div>
              <div className="relative">
                <input
                  type={mostrarPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border border-gray-300 p-3 pr-11 rounded-xl focus:outline-none focus:border-libalnna-blue focus:ring-2 focus:ring-libalnna-blue/15 bg-gray-50 focus:bg-white transition-all text-sm"
                  required
                />
                <button
                  type="button"
                  onClick={() => setMostrarPassword((v) => !v)}
                  title={mostrarPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  aria-label={mostrarPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-libalnna-dark transition-colors p-1 cursor-pointer"
                >
                  {mostrarPassword ? <IconEyeOff className="w-5 h-5" /> : <IconEye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-sm text-gray-600 font-medium cursor-pointer select-none">
              <input
                type="checkbox"
                checked={recordarUsuario}
                onChange={(e) => setRecordarUsuario(e.target.checked)}
                className="w-4 h-4 rounded border-gray-300 accent-libalnna-blue cursor-pointer"
              />
              Recordar mi usuario en este dispositivo
            </label>

            {error && (
              <p className="text-libalnna-red font-semibold text-sm bg-libalnna-red/10 border border-libalnna-red/20 p-3 rounded-xl text-center mt-1">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={cargando}
              className="w-full bg-libalnna-dark hover:bg-black text-white font-bold py-3.5 rounded-xl transition-colors shadow-md mt-2 uppercase tracking-wide text-sm disabled:opacity-50 cursor-pointer"
            >
              {cargando ? 'Verificando...' : 'Entrar al Sistema'}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
