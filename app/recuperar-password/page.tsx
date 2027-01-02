'use client';

import { useState } from 'react';
import Link from 'next/link';
import { LibalnnaBrandBar, IconLock } from '@/components/BrandIcons';

export default function RecuperarPasswordPage() {
  const [email, setEmail] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [error, setError] = useState('');

  const enviarSolicitud = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setEnviando(true);
    try {
      const res = await fetch('/api/auth/recuperar-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'No se pudo enviar el enlace de recuperación.');
      } else {
        setEnviado(true);
      }
    } catch {
      setError('Error de conexión. Intenta nuevamente.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <main className="container mx-auto py-16 px-4 flex justify-center items-center min-h-[75vh]">
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden w-full max-w-md shadow-xl text-center">
        <LibalnnaBrandBar className="h-1.5" />
        <div className="p-9 md:p-10">
          <div className="w-16 h-16 bg-libalnna-blue text-white rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-md">
            <IconLock className="w-8 h-8" />
          </div>

          <h1 className="text-3xl md:text-4xl text-libalnna-dark uppercase mb-1">
            Recuperar Contraseña
          </h1>

          {enviado ? (
            <div className="mt-5 space-y-5">
              <div className="bg-libalnna-green/10 border border-libalnna-green/30 text-libalnna-dark text-sm font-medium p-4 rounded-xl text-left">
                Si el correo <strong>{email}</strong> está registrado en LIBALNNA, recibirás un
                enlace en los próximos minutos para crear una nueva contraseña. Revisa también tu
                carpeta de spam.
              </div>
              <Link
                href="/login"
                className="block w-full bg-libalnna-dark hover:bg-black text-white font-bold py-3.5 rounded-xl transition-colors uppercase tracking-wide text-sm"
              >
                Volver a Iniciar Sesión
              </Link>
            </div>
          ) : (
            <>
              <p className="text-gray-500 text-sm font-medium mb-7">
                Ingresa tu correo electrónico registrado y te enviaremos un enlace seguro para
                restablecer tu contraseña.
              </p>

              <form onSubmit={enviarSolicitud} className="flex flex-col gap-4 text-left">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-600 mb-1.5">
                    Correo Electrónico
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tu-correo@ejemplo.com"
                    className="w-full border border-gray-300 p-3 rounded-xl focus:outline-none focus:border-libalnna-blue focus:ring-2 focus:ring-libalnna-blue/15 bg-gray-50 focus:bg-white transition-all text-sm"
                    required
                  />
                </div>

                {error && (
                  <p className="text-libalnna-red font-semibold text-sm bg-libalnna-red/10 border border-libalnna-red/20 p-3 rounded-xl text-center">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={enviando}
                  className="w-full bg-libalnna-blue hover:bg-[#005fa6] text-white font-bold py-3.5 rounded-xl transition-colors shadow-md mt-2 uppercase tracking-wide text-sm disabled:opacity-50 cursor-pointer"
                >
                  {enviando ? 'Enviando enlace...' : 'Enviar Enlace de Recuperación'}
                </button>
              </form>

              <div className="mt-6 pt-5 border-t border-gray-100">
                <Link
                  href="/login"
                  className="text-xs font-bold uppercase tracking-wider text-gray-500 hover:text-libalnna-blue transition-colors"
                >
                  ← Volver a Iniciar Sesión
                </Link>
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
