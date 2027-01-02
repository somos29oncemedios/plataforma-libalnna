'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from './supabase';
import { LibalnnaBrandBar } from '@/components/BrandIcons';

const ORDEN_CATEGORIAS = ['U8', 'U10', 'U12', 'U14', 'U16 Femenino', 'U16 Masculino', 'U18', 'U20'];

export default function Home() {
  const [equipos, setEquipos] = useState<any[]>([]);

  useEffect(() => {
    const fetchEquipos = async () => {
      const { data, error } = await supabase
        .from('equipos')
        .select('*')
        .order('nombre', { ascending: true }); 

      if (!error && data) {
        setEquipos(data);
      }
    };

    fetchEquipos();
  }, []);

  const ordenarCategorias = (categorias: string[]) => {
    if (!categorias) return [];
    return [...categorias].sort(
      (a, b) => ORDEN_CATEGORIAS.indexOf(a) - ORDEN_CATEGORIAS.indexOf(b)
    );
  };

  return (
    <main className="container mx-auto flex flex-col items-center justify-center py-10 md:py-16 px-4">
      
      {/* Banner Principal */}
      <div className="flex flex-col items-center mb-12 md:mb-16 text-center w-full">
        
        {/* Logo de la Liga */}
        <div className="mb-4 md:mb-5">
          <img 
            src="/logo-libalnna.png" 
            alt="Logo Libalnna" 
            className="h-28 md:h-40 w-auto object-contain mx-auto" 
          />
        </div>

        <LibalnnaBrandBar className="h-1 max-w-[180px] rounded-full mb-5" />

        {/* Sección de Patrocinantes Oficiales */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 md:gap-6 mb-6 md:mb-8 bg-white px-6 py-3 rounded-2xl border border-gray-200/80 shadow-xs">
          <span className="text-[10px] md:text-xs font-bold text-gray-400 uppercase tracking-widest">
            Presentado por:
          </span>
          <div className="flex items-center gap-6">
            <img 
              src="/logo-yesdan.png" 
              alt="Sponsor Yesdan" 
              className="h-6 md:h-8 w-auto object-contain grayscale hover:grayscale-0 transition-all duration-300 opacity-80 hover:opacity-100"
            />
            <img 
              src="/logo-29once.png" 
              alt="Sponsor 29once" 
              className="h-6 md:h-8 w-auto object-contain grayscale hover:grayscale-0 transition-all duration-300 opacity-80 hover:opacity-100"
            />
          </div>
        </div>
        
        {/* Botones Principales (Mobile First) */}
        <div className="flex flex-col sm:flex-row gap-3 md:gap-4 w-full sm:w-auto mt-2 md:mt-4">
          <Link href="/calendario" className="w-full sm:w-auto bg-libalnna-blue text-white px-8 py-3.5 md:py-4 rounded-xl font-bold uppercase tracking-wide hover:bg-[#005fa6] transition-colors shadow-md text-center text-sm md:text-base">
            Partidos de Hoy
          </Link>
          <Link href="/posiciones" className="w-full sm:w-auto bg-white text-libalnna-dark border-2 border-libalnna-dark px-8 py-3.5 md:py-4 rounded-xl font-bold uppercase tracking-wide hover:bg-libalnna-dark hover:text-white transition-colors shadow-md text-center text-sm md:text-base">
            Tabla de Posiciones
          </Link>
        </div>
      </div>
      
      {/* Sección: Equipos Oficiales */}
      <div className="w-full max-w-6xl">
        <h2 className="text-3xl md:text-4xl text-center mb-8 md:mb-10 text-libalnna-dark uppercase">
          Equipos <span className="text-libalnna-blue">Oficiales</span>
        </h2>

        {/* Cuadrícula de Equipos */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {equipos.length === 0 ? (
            <p className="text-gray-500 col-span-full text-center py-10 font-medium">
              Cargando equipos en la pista...
            </p>
          ) : (
            equipos.map((equipo) => (
              <Link 
                href={`/equipos?id=${equipo.id}`}
                key={equipo.id} 
                className="bg-white border border-gray-200 rounded-2xl p-4 md:p-6 flex flex-col items-center shadow-xs hover:shadow-lg hover:border-libalnna-blue transition-all duration-300 cursor-pointer group"
              >
                {/* Logo del Equipo */}
                <div className="w-20 h-20 md:w-28 md:h-28 rounded-full flex items-center justify-center bg-gray-50 mb-3 md:mb-4 overflow-hidden border-2 border-gray-100 group-hover:scale-105 transition-transform duration-300 shadow-xs">
                  {equipo.logo_url ? (
                    <img 
                      src={equipo.logo_url} 
                      alt={`Logo de ${equipo.nombre}`} 
                      className="w-full h-full object-contain p-2 md:p-3" 
                    />
                  ) : (
                    <span className="text-3xl md:text-5xl font-black text-gray-300 group-hover:text-libalnna-blue transition-colors">
                      {equipo.nombre.charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>

                {/* Nombre del equipo */}
                <h3 className="text-base md:text-xl text-center text-libalnna-dark mb-2 md:mb-3 group-hover:text-libalnna-blue transition-colors uppercase leading-tight line-clamp-2">
                  {equipo.nombre}
                </h3>

                {/* Categorías Ordenadas */}
                {equipo.categorias && equipo.categorias.length > 0 && (
                  <div className="flex flex-wrap justify-center gap-1.5 md:gap-2">
                    {ordenarCategorias(equipo.categorias).map((cat: string) => (
                      <span 
                        key={cat} 
                        className="text-[9px] md:text-[11px] font-bold bg-gray-100 text-gray-600 border border-gray-200 px-2 py-0.5 md:py-1 rounded-full group-hover:bg-libalnna-blue/10 group-hover:border-libalnna-blue/30 group-hover:text-libalnna-blue transition-colors whitespace-nowrap"
                      >
                        {cat}
                      </span>
                    ))}
                  </div>
                )}
              </Link>
            ))
          )}
        </div>
      </div>
      
    </main>
  );
}