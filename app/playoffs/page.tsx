'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/app/supabase';
import PanelPlayoffsPage from '@/app/panel/playoffs/page';

export default function PlayoffsPublicoPage() {
  const [habilitado, setHabilitado] = useState<boolean | null>(null);

  useEffect(() => {
    supabase
      .from('configuracion_liga')
      .select('valor')
      .eq('clave', 'playoffs_publicos')
      .maybeSingle()
      .then(({ data }) => {
        setHabilitado(Boolean(data?.valor?.habilitado));
      });
  }, []);

  if (habilitado === null) {
    return (
      <main className="container mx-auto py-20 px-4 text-center">
        <p className="text-gray-400 font-black uppercase animate-pulse">Verificando disponibilidad...</p>
      </main>
    );
  }

  if (!habilitado) {
    return (
      <main className="container mx-auto py-20 px-4 max-w-xl text-center">
        <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-10">
          <div className="text-5xl mb-3">🔒</div>
          <h1 className="text-2xl font-black text-gray-900 uppercase">Llave de Playoffs No Pública</h1>
          <p className="text-sm text-gray-500 font-medium mt-2">
            La vista pública de Playoffs se encuentra desactivada en este momento por la directiva de LIBALNNA.
          </p>
          <Link
            href="/posiciones"
            className="inline-block mt-6 bg-blue-600 hover:bg-blue-700 text-white font-black text-xs uppercase px-6 py-3 rounded-xl"
          >
            Ver Tabla de Posiciones
          </Link>
        </div>
      </main>
    );
  }

  return <PanelPlayoffsPage />;
}
