'use client';

import React from 'react';

export interface EquipoCampeonInfo {
  id: number;
  nombre: string;
  logo_url?: string | null;
}

export default function GraficaCampeon({
  categoria,
  campeon,
  subcampeon,
  puntosCampeon,
  puntosSubcampeon,
  mostrarMarcador,
  tituloPrincipal,
  subtitulo,
  sedeFecha,
  esStory,
  fondo,
}: {
  categoria: string;
  campeon: EquipoCampeonInfo | null;
  subcampeon: EquipoCampeonInfo | null;
  puntosCampeon: string;
  puntosSubcampeon: string;
  mostrarMarcador: boolean;
  tituloPrincipal: string;
  subtitulo: string;
  sedeFecha: string;
  esStory: boolean;
  fondo: string;
}) {
  return (
    <div
      className="relative overflow-hidden shadow-2xl shrink-0 flex flex-col justify-between"
      style={{
        width: '1080px',
        height: esStory ? '1920px' : '1440px',
        background:
          fondo === 'gold_champion'
            ? 'radial-gradient(circle at 50% 42%, #2b2108 0%, #0f172a 48%, #020617 100%)'
            : fondo === 'dark_premium'
            ? 'radial-gradient(circle at 50% 15%, #1e293b 0%, #0f172a 50%, #020617 100%)'
            : `url(${fondo}) center/cover no-repeat`,
      }}
    >
      {/* Efectos luminosos dorados de campeonato */}
      {(fondo === 'gold_champion' || fondo === 'dark_premium') && (
        <>
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none"
            style={{
              width: '820px',
              height: '820px',
              background:
                'radial-gradient(circle, rgba(250,204,21,0.22) 0%, rgba(234,179,8,0.06) 45%, transparent 72%)',
            }}
          />
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-amber-400/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute inset-0 bg-[radial-gradient(#facc15_1px,transparent_1px)] [background-size:38px_38px] opacity-15 pointer-events-none" />
        </>
      )}

      {/* Marco dorado sutil interior */}
      <div className="absolute inset-7 border-2 border-yellow-400/25 rounded-[36px] pointer-events-none z-10" />

      {/* 1. ENCABEZADO */}
      <div
        className={`w-full px-16 ${
          esStory ? 'pt-28 pb-4' : 'pt-14 pb-2'
        } flex flex-col items-center relative z-10`}
      >
        <img
          src="/logo-libalnna-header.png"
          alt="LIBALNNA"
          className={`${esStory ? 'h-[135px]' : 'h-[95px]'} w-auto object-contain drop-shadow-2xl`}
        />

        {subtitulo && (
          <span className="text-yellow-400 font-black text-[20px] tracking-[0.35em] uppercase drop-shadow-md mt-3">
            {subtitulo}
          </span>
        )}

        <div className="mt-3 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white font-black px-9 py-2 rounded-full shadow-xl border-2 border-white/30 flex items-center gap-3">
          <span className="text-yellow-400 text-2xl">🏀</span>
          <span
            className={`${esStory ? 'text-[30px]' : 'text-[24px]'} tracking-widest uppercase`}
            style={{ fontFamily: '"Montserrat", sans-serif' }}
          >
            CATEGORÍA {categoria}
          </span>
        </div>
      </div>

      {/* 2. ÁREA CENTRAL DEL CAMPEÓN */}
      <div className="w-full px-16 flex-1 flex flex-col items-center justify-center relative z-10">
        {/* Corona / Trofeo */}
        <div
          className={`${
            esStory ? 'text-[76px] mb-1' : 'text-[54px] mb-0'
          } leading-none drop-shadow-[0_6px_20px_rgba(250,204,21,0.55)]`}
        >
          🏆
        </div>

        {/* Título ¡CAMPEÓN! */}
        <h1
          className="font-black uppercase tracking-wider text-center leading-none drop-shadow-[0_8px_24px_rgba(0,0,0,0.85)]"
          style={{
            fontSize: esStory ? '104px' : '78px',
            fontFamily: '"Oswald", sans-serif',
            background: 'linear-gradient(180deg, #fef08a 0%, #facc15 45%, #ca8a04 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          {tituloPrincipal || '¡CAMPEÓN!'}
        </h1>

        {/* Escudo / Logo del Campeón */}
        <div className={`relative ${esStory ? 'my-8' : 'my-5'} flex items-center justify-center`}>
          <div
            className={`${
              esStory ? 'w-[340px] h-[340px]' : 'w-[245px] h-[245px]'
            } rounded-full p-3 bg-gradient-to-br from-yellow-300 via-amber-400 to-yellow-600 shadow-[0_0_60px_rgba(250,204,21,0.45)] flex items-center justify-center`}
          >
            <div className="w-full h-full rounded-full bg-white p-5 flex items-center justify-center overflow-hidden shadow-inner">
              {campeon?.logo_url ? (
                <img
                  src={campeon.logo_url}
                  crossOrigin="anonymous"
                  alt={campeon.nombre}
                  className="w-full h-full object-contain"
                />
              ) : (
                <span className="text-slate-300 font-black text-7xl">
                  {campeon ? campeon.nombre.charAt(0) : '🏆'}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Nombre del Club Campeón */}
        <div className="bg-white/10 backdrop-blur-md border-2 border-yellow-400/50 rounded-3xl px-10 py-4 shadow-2xl max-w-[92%] text-center">
          <h2
            className="text-white font-black uppercase tracking-tight leading-tight drop-shadow-lg"
            style={{
              fontSize:
                (campeon?.nombre?.length || 0) > 20
                  ? esStory
                    ? '44px'
                    : '36px'
                  : esStory
                  ? '56px'
                  : '44px',
              fontFamily: '"Montserrat", sans-serif',
            }}
          >
            {campeon ? campeon.nombre : 'POR DEFINIR'}
          </h2>
        </div>

        {/* Marcador Oficial de la Gran Final */}
        {mostrarMarcador && campeon && subcampeon && (
          <div
            className={`${
              esStory ? 'mt-8 px-8 py-4' : 'mt-5 px-6 py-3'
            } bg-slate-950/80 border border-white/20 rounded-2xl shadow-xl flex flex-col items-center gap-2 min-w-[660px]`}
          >
            <span className="text-yellow-400 font-black text-[14px] uppercase tracking-[0.28em]">
              RESULTADO GRAN FINAL
            </span>
            <div className="flex items-center justify-center gap-6 w-full">
              <div className="flex items-center gap-3 flex-1 justify-end">
                <span className="text-white font-black text-[22px] uppercase truncate max-w-[210px] text-right">
                  {campeon.nombre}
                </span>
                <span className="bg-gradient-to-r from-yellow-400 to-amber-500 text-slate-950 font-black text-[34px] px-4 py-0.5 rounded-xl min-w-[68px] text-center shadow">
                  {puntosCampeon || '0'}
                </span>
              </div>

              <span className="text-white/40 font-black text-[22px]">-</span>

              <div className="flex items-center gap-3 flex-1 justify-start">
                <span className="bg-white/15 text-white font-black text-[34px] px-4 py-0.5 rounded-xl min-w-[68px] text-center">
                  {puntosSubcampeon || '0'}
                </span>
                <span className="text-white/75 font-bold text-[20px] uppercase truncate max-w-[210px] text-left">
                  {subcampeon.nombre}
                </span>
              </div>
            </div>
            {sedeFecha && (
              <span className="text-white/50 font-bold text-[13px] uppercase tracking-widest mt-0.5">
                {sedeFecha}
              </span>
            )}
          </div>
        )}
      </div>

      {/* 3. PIE DE PÁGINA */}
      <div
        className={`w-full px-16 ${
          esStory ? 'pb-28 pt-5' : 'pb-14 pt-4'
        } flex flex-col items-center justify-center relative z-10 border-t border-white/15`}
      >
        <span className="text-white/60 font-bold text-[14px] uppercase tracking-[0.25em] mb-3">
          Presentado por:
        </span>
        <div className="flex items-center justify-center gap-12">
          <img
            src="/logo-29once-white.png"
            alt="29Once Medios"
            className={`${esStory ? 'h-[48px]' : 'h-[36px]'} w-auto object-contain drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)]`}
          />
          <img
            src="/logo-yesdan-white.png"
            alt="Yesdan"
            className={`${esStory ? 'h-[48px]' : 'h-[36px]'} w-auto object-contain drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)]`}
          />
        </div>
      </div>
    </div>
  );
}
