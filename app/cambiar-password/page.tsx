'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/app/supabase';
import { LibalnnaBrandBar, IconLock, IconEye, IconEyeOff } from '@/components/BrandIcons';

export default function CambiarPasswordPage() {
  const [verificando, setVerificando] = useState(true);
  const [sesionValida, setSesionValida] = useState(false);
  const [esPrimerIngreso, setEsPrimerIngreso] = useState(false);
  const [correoUsuario, setCorreoUsuario] = useState('');
  const [rolUsuario, setRolUsuario] = useState<string>('');

  const [nuevaPassword, setNuevaPassword] = useState('');
  const [confirmarPassword, setConfirmarPassword] = useState('');
  const [mostrarNueva, setMostrarNueva] = useState(false);
  const [mostrarConfirmar, setMostrarConfirmar] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');
  const [exito, setExito] = useState(false);

  // Reglas de seguridad en tiempo real
  const tieneLongitud = nuevaPassword.length >= 8;
  const tieneLetra = /[A-Za-z]/.test(nuevaPassword);
  const tieneNumero = /\d/.test(nuevaPassword);
  const tieneEspecial = /[^A-Za-z0-9\s]/.test(nuevaPassword);
  const coinciden = nuevaPassword.length > 0 && nuevaPassword === confirmarPassword;
  const passwordValida = tieneLongitud && tieneLetra && tieneNumero && tieneEspecial;

  useEffect(() => {
    let montado = true;

    const inicializar = async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const tokenHash = params.get('token_hash');
        const tipo = params.get('type');
        const code = params.get('code');

        // 1. Enlace directo con token_hash (inmune a Site URL / escáneres de correo)
        if (tokenHash && tipo === 'recovery') {
          const { error: otpErr } = await supabase.auth.verifyOtp({
            token_hash: tokenHash,
            type: 'recovery',
          });
          if (otpErr) {
            console.error('Error verificando token_hash:', otpErr.message);
          } else {
            window.history.replaceState({}, '', '/cambiar-password?modo=recuperacion');
          }
        } else if (code) {
          // 2. Fallback para enlaces PKCE (?code=...)
          await supabase.auth.exchangeCodeForSession(code);
        }

        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!montado) return;

        if (session?.user) {
          setSesionValida(true);
          setCorreoUsuario(session.user.email || '');
          setEsPrimerIngreso(Boolean(session.user.user_metadata?.debe_cambiar_password));
          setRolUsuario(String(session.user.user_metadata?.rol || '').toLowerCase());
        }
      } catch (err) {
        console.error('Error validando sesión de cambio de contraseña:', err);
      } finally {
        if (montado) setVerificando(false);
      }
    };

    inicializar();

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!montado) return;
      if ((event === 'PASSWORD_RECOVERY' || event === 'SIGNED_IN') && session?.user) {
        setSesionValida(true);
        setCorreoUsuario(session.user.email || '');
        setEsPrimerIngreso(Boolean(session.user.user_metadata?.debe_cambiar_password));
        setRolUsuario(String(session.user.user_metadata?.rol || '').toLowerCase());
        setVerificando(false);
      }
    });

    return () => {
      montado = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  const guardarNuevaPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!passwordValida) {
      setError(
        'Tu contraseña debe tener al menos 8 caracteres, incluir letras, números y al menos un carácter especial (ej. ! @ # $ % & *).'
      );
      return;
    }

    if (!coinciden) {
      setError('Las contraseñas no coinciden. Verifícalas e intenta de nuevo.');
      return;
    }

    setGuardando(true);
    try {
      const { data, error: updErr } = await supabase.auth.updateUser({
        password: nuevaPassword,
        data: { debe_cambiar_password: false },
      });

      if (updErr) {
        setError(updErr.message || 'No se pudo actualizar tu contraseña.');
        setGuardando(false);
        return;
      }

      document.cookie = 'libalnna_admin=true; path=/; max-age=86400';
      setExito(true);

      const rolFinal = String(data.user?.user_metadata?.rol || rolUsuario).toLowerCase();
      setTimeout(() => {
        window.location.href = rolFinal === 'entrenador' ? '/portal-entrenador' : '/panel';
      }, 1500);
    } catch {
      setError('Error inesperado al guardar tu contraseña.');
      setGuardando(false);
    }
  };

  if (verificando) {
    return (
      <main className="container mx-auto py-20 px-4 flex justify-center items-center min-h-[70vh]">
        <p className="text-base font-semibold text-libalnna-dark/70 animate-pulse">
          Validando enlace seguro...
        </p>
      </main>
    );
  }

  const reglas = [
    { ok: tieneLongitud, texto: 'Mínimo 8 caracteres' },
    { ok: tieneLetra, texto: 'Al menos una letra (A-Z)' },
    { ok: tieneNumero, texto: 'Al menos un número (0-9)' },
    { ok: tieneEspecial, texto: 'Al menos un carácter especial (! @ # $ % & * . _ -)' },
    { ok: coinciden, texto: 'Ambas contraseñas coinciden' },
  ];

  return (
    <main className="container mx-auto py-16 px-4 flex justify-center items-center min-h-[75vh]">
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden w-full max-w-md shadow-xl text-center">
        <LibalnnaBrandBar className="h-1.5" />
        <div className="p-9 md:p-10">
          <div className="w-16 h-16 bg-libalnna-dark text-white rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-md">
            <IconLock className="w-8 h-8" />
          </div>

          <h1 className="text-3xl md:text-4xl text-libalnna-dark uppercase mb-1">
            {esPrimerIngreso ? 'Crea Tu Contraseña' : 'Nueva Contraseña'}
          </h1>

          {!sesionValida ? (
            <div className="mt-5 space-y-4">
              <div className="bg-libalnna-red/10 border border-libalnna-red/20 text-libalnna-red text-sm font-medium p-4 rounded-xl">
                El enlace ha expirado o no tienes una sesión activa. Solicita un nuevo enlace de
                recuperación o inicia sesión nuevamente.
              </div>
              <div className="flex flex-col gap-2.5">
                <Link
                  href="/recuperar-password"
                  className="w-full bg-libalnna-blue hover:bg-[#005fa6] text-white font-bold py-3 rounded-xl text-sm uppercase tracking-wide transition-colors"
                >
                  Solicitar Nuevo Enlace
                </Link>
                <Link
                  href="/login"
                  className="w-full bg-gray-100 hover:bg-gray-200 text-libalnna-dark font-bold py-3 rounded-xl text-sm uppercase tracking-wide transition-colors"
                >
                  Ir a Iniciar Sesión
                </Link>
              </div>
            </div>
          ) : exito ? (
            <div className="mt-5 space-y-3">
              <div className="bg-libalnna-green/10 border border-libalnna-green/30 text-libalnna-dark text-sm font-semibold p-4 rounded-xl">
                Contraseña actualizada correctamente. Redirigiendo a tu panel...
              </div>
            </div>
          ) : (
            <>
              <p className="text-gray-500 text-sm font-medium mb-5">
                {esPrimerIngreso
                  ? 'Por seguridad, antes de ingresar al Portal del Entrenador debes crear tu propia contraseña personal.'
                  : 'Crea una nueva contraseña segura para completar la recuperación de tu cuenta.'}
              </p>

              {correoUsuario && (
                <div className="mb-5 text-xs font-semibold text-gray-600 bg-gray-50 border border-gray-200 rounded-lg py-2 px-3">
                  Cuenta: <span className="text-libalnna-dark">{correoUsuario}</span>
                </div>
              )}

              <form onSubmit={guardarNuevaPassword} className="flex flex-col gap-4 text-left">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                    Nueva Contraseña
                  </label>
                  <div className="relative">
                    <input
                      type={mostrarNueva ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={nuevaPassword}
                      onChange={(e) => setNuevaPassword(e.target.value)}
                      placeholder="Ej. Libalnna2027*"
                      className="w-full border border-gray-300 p-3 pr-11 rounded-xl focus:outline-none focus:border-libalnna-blue focus:ring-2 focus:ring-libalnna-blue/15 bg-gray-50 focus:bg-white transition-all text-sm"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setMostrarNueva((v) => !v)}
                      title={mostrarNueva ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                      aria-label={mostrarNueva ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-libalnna-dark transition-colors p-1 cursor-pointer"
                    >
                      {mostrarNueva ? <IconEyeOff className="w-5 h-5" /> : <IconEye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                    Confirmar Nueva Contraseña
                  </label>
                  <div className="relative">
                    <input
                      type={mostrarConfirmar ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={confirmarPassword}
                      onChange={(e) => setConfirmarPassword(e.target.value)}
                      placeholder="Repite tu contraseña"
                      className="w-full border border-gray-300 p-3 pr-11 rounded-xl focus:outline-none focus:border-libalnna-blue focus:ring-2 focus:ring-libalnna-blue/15 bg-gray-50 focus:bg-white transition-all text-sm"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setMostrarConfirmar((v) => !v)}
                      title={mostrarConfirmar ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                      aria-label={mostrarConfirmar ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-libalnna-dark transition-colors p-1 cursor-pointer"
                    >
                      {mostrarConfirmar ? <IconEyeOff className="w-5 h-5" /> : <IconEye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {/* Requisitos de contraseña segura en tiempo real */}
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-3.5 space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-libalnna-dark mb-1">
                    Requisitos de seguridad:
                  </p>
                  {reglas.map((r) => (
                    <div
                      key={r.texto}
                      className={`flex items-center gap-2 text-xs font-medium transition-colors ${
                        r.ok ? 'text-libalnna-green' : 'text-gray-500'
                      }`}
                    >
                      <span
                        className={`w-4 h-4 rounded-full inline-flex items-center justify-center text-[10px] font-bold shrink-0 ${
                          r.ok
                            ? 'bg-libalnna-green text-white'
                            : 'bg-gray-200 text-gray-500'
                        }`}
                      >
                        {r.ok ? '✓' : '•'}
                      </span>
                      <span>{r.texto}</span>
                    </div>
                  ))}
                </div>

                {error && (
                  <p className="text-libalnna-red font-semibold text-sm bg-libalnna-red/10 border border-libalnna-red/20 p-3 rounded-xl text-center">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={guardando || !passwordValida || !coinciden}
                  className="w-full bg-libalnna-green hover:bg-[#008f32] text-white font-bold py-3.5 rounded-xl transition-colors shadow-md mt-1 uppercase tracking-wide text-sm disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                >
                  {guardando ? 'Guardando contraseña...' : 'Guardar y Continuar'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
