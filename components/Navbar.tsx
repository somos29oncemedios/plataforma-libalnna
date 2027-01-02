'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { supabase } from '@/app/supabase';
import { LibalnnaBrandBar } from '@/components/BrandIcons';

export default function Navbar() {
  const pathname = usePathname();
  const [playoffsPublicos, setPlayoffsPublicos] = useState(false);

  useEffect(() => {
    supabase
      .from('configuracion_liga')
      .select('valor')
      .eq('clave', 'playoffs_publicos')
      .maybeSingle()
      .then(({ data }) => {
        if (data?.valor?.habilitado) setPlayoffsPublicos(true);
      });
  }, []);

  return (
    <>
      {/* 1. TOP NAVBAR (Para PC y Cabecera de Móvil) */}
      <nav className="bg-white border-b border-gray-200 text-libalnna-dark sticky top-0 z-40 shadow-sm">
        <LibalnnaBrandBar className="h-[3px]" />
        <div className="container mx-auto flex justify-between items-center p-4">
          
          {/* Logo de la agencia 29once */}
          <Link href="/" className="flex items-center hover:opacity-80 transition-opacity">
            <img 
              src="/logo-29once.png" 
              alt="Logo 29once Agencia" 
              className="h-10 w-auto object-contain" 
            />
          </Link>
          
          {/* Enlaces Desktop (Se ocultan en móviles con 'hidden md:flex') */}
          <div className="hidden md:flex gap-4 md:gap-8 font-semibold text-sm tracking-wide items-center">
            <Link href="/" className={`transition-colors ${pathname === '/' ? 'text-libalnna-blue font-bold' : 'text-libalnna-dark/80 hover:text-libalnna-blue'}`}>INICIO</Link>
            <Link href="/calendario" className={`transition-colors ${pathname === '/calendario' ? 'text-libalnna-blue font-bold' : 'text-libalnna-dark/80 hover:text-libalnna-blue'}`}>PARTIDOS</Link>
            <Link href="/equipos" className={`transition-colors ${pathname === '/equipos' ? 'text-libalnna-blue font-bold' : 'text-libalnna-dark/80 hover:text-libalnna-blue'}`}>EQUIPOS</Link>
            <Link href="/posiciones" className={`transition-colors ${pathname === '/posiciones' ? 'text-libalnna-blue font-bold' : 'text-libalnna-dark/80 hover:text-libalnna-blue'}`}>POSICIONES</Link>
            {playoffsPublicos && (
              <Link href="/playoffs" className={`transition-colors ${pathname === '/playoffs' ? 'text-libalnna-red font-bold' : 'text-libalnna-dark/80 hover:text-libalnna-red'}`}>PLAYOFFS</Link>
            )}
          </div>
          
          {/* Botón VIP Panel (Siempre visible, ícono corporativo) */}
          <Link 
            href="/panel" 
            title="Panel de Administración"
            className="text-libalnna-dark hover:text-white bg-gray-50 hover:bg-libalnna-dark p-2 rounded-xl transition-colors border border-gray-200 hover:border-libalnna-dark ml-auto md:ml-2 shadow-xs"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.85} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
            </svg>
          </Link>

        </div>
      </nav>

      {/* 2. BOTTOM APP BAR (Solo para Móviles) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-gray-200 z-50 px-2 pb-safe">
        <div className="flex justify-around items-center py-2">
          
          {/* Ícono: Inicio */}
          <Link 
            href="/" 
            className={`p-3 rounded-xl transition-all duration-200 flex justify-center items-center ${pathname === '/' ? 'bg-libalnna-blue/10 text-libalnna-blue scale-105' : 'text-gray-400 hover:text-libalnna-dark'}`}
          >
            <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.9} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
            </svg>
          </Link>
          
          {/* Ícono: Calendario */}
          <Link 
            href="/calendario" 
            className={`p-3 rounded-xl transition-all duration-200 flex justify-center items-center ${pathname === '/calendario' ? 'bg-libalnna-green/10 text-libalnna-green scale-105' : 'text-gray-400 hover:text-libalnna-dark'}`}
          >
            <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.9} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />
            </svg>
          </Link>
          
          {/* Ícono: Equipos */}
          <Link 
            href="/equipos" 
            className={`p-3 rounded-xl transition-all duration-200 flex justify-center items-center ${pathname === '/equipos' ? 'bg-libalnna-blue/10 text-libalnna-blue scale-105' : 'text-gray-400 hover:text-libalnna-dark'}`}
          >
            <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.9} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 0 0 2.625.372 9.337 9.337 0 0 0 4.121-.952 4.125 4.125 0 0 0-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 0 1 8.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0 1 11.964-3.07M12 6.375a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0Zm8.25 2.25a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0Z" />
            </svg>
          </Link>
          
          {/* Ícono: Posiciones */}
          <Link 
            href="/posiciones" 
            className={`p-3 rounded-xl transition-all duration-200 flex justify-center items-center ${pathname === '/posiciones' ? 'bg-libalnna-red/10 text-libalnna-red scale-105' : 'text-gray-400 hover:text-libalnna-dark'}`}
          >
            <svg fill="none" viewBox="0 0 24 24" strokeWidth={1.9} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" />
            </svg>
          </Link>

        </div>
      </nav>
    </>
  );
}
