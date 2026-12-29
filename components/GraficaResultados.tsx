'use client';

import React from 'react';

export default function GraficaResultados({
  fechaTexto,
  sede,
  partidos,
  esStory,
  fondo,
  tituloFase,
}: {
  fechaTexto: string;
  sede: string;
  partidos: any[];
  esStory: boolean;
  fondo: string;
  tituloFase: string;
}) {
  return (
    <div
      className="relative overflow-hidden shadow-2xl shrink-0 flex flex-col justify-between"
      style={{
        width: '1080px',
        height: esStory ? '1920px' : '1440px',
        background:
          fondo === 'dark_premium'
            ? 'radial-gradient(circle at 50% 15%, #1e293b 0%, #0f172a 50%, #020617 100%)'
            : `url(${fondo}) center/cover no-repeat`,
      }}
    >
      {fondo === 'dark_premium' && (
        <>
          <div className="absolute -top-32 -right-32 w-96 h-96 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-yellow-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute inset-0 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:32px_32px] opacity-10 pointer-events-none" />
        </>
      )}

      {/* 1. CABECERA */}
      <div className={`w-full px-14 ${esStory ? 'pt-28 pb-5' : 'pt-14 pb-3'} flex flex-col items-center relative z-10`}>
        <img
          src="/logo-libalnna-header.png"
          alt="LIBALNNA"
          className={`${esStory ? 'h-[130px]' : 'h-[95px]'} w-auto object-contain drop-shadow-2xl`}
        />
        {tituloFase && (
          <span className="text-yellow-400 font-black text-[18px] tracking-[0.35em] uppercase drop-shadow-md mt-2.5">
            {tituloFase}
          </span>
        )}
        <h1
          className="text-white font-black uppercase tracking-tight text-center leading-none drop-shadow-xl mt-1"
          style={{ fontSize: esStory ? '68px' : '54px', fontFamily: '"Oswald", sans-serif' }}
        >
          RESULTADOS OFICIALES
        </h1>
        <div className="mt-3 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white font-black px-8 py-1.5 rounded-full shadow-xl border-2 border-white/30 flex items-center gap-3 text-[22px] uppercase tracking-wider">
          <span>{fechaTexto}</span>
          {sede && (
            <>
              <span className="text-yellow-400">•</span>
              <span>CANCHA: {sede}</span>
            </>
          )}
        </div>
      </div>

      {/* 2. LISTA DE RESULTADOS */}
      <div className="w-full px-14 flex-1 flex flex-col justify-start gap-4 relative z-10 mt-3">
        {partidos.length === 0 ? (
          <div className="py-20 text-center text-white/60 font-black text-2xl bg-white/5 rounded-3xl border border-white/10">
            No hay partidos finalizados para esta fecha y sede.
          </div>
        ) : (
          partidos.slice(0, esStory ? 7 : 5).map((p, idx) => {
            const pl = p.puntos_local ?? 0;
            const pv = p.puntos_visitante ?? 0;
            const ganoLocal = pl > pv;
            const ganoVis = pv > pl;
            const nombreLocal = p.local?.nombre_corto || p.local?.nombre || 'Local';
            const nombreVis = p.visitante?.nombre_corto || p.visitante?.nombre || 'Visitante';

            return (
              <div
                key={p.id || idx}
                className="w-full bg-white/95 rounded-2xl shadow-xl border border-white/30 overflow-hidden"
              >
                <div className="bg-slate-900 px-5 py-1.5 flex items-center justify-between text-[14px] font-black uppercase tracking-wider">
                  <span className="text-yellow-400">CATEGORÍA {p.categoria}</span>
                  <span className="text-white/75">{p.fase_torneo || 'Temporada Regular'}</span>
                </div>
                <div className="px-5 py-3 flex items-center justify-between gap-3">
                  {/* Local */}
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="w-14 h-14 rounded-full bg-white border-2 border-gray-200 p-1 flex items-center justify-center overflow-hidden shrink-0">
                      {p.local?.logo_url ? (
                        <img src={p.local.logo_url} crossOrigin="anonymous" alt={nombreLocal} className="w-full h-full object-contain" />
                      ) : (
                        <span className="text-gray-400 font-black text-xl">{nombreLocal.charAt(0)}</span>
                      )}
                    </div>
                    <span className={`text-[22px] uppercase truncate leading-tight ${ganoLocal ? 'font-black text-slate-950' : 'font-bold text-slate-500'}`}>
                      {nombreLocal}
                    </span>
                  </div>

                  {/* Marcador */}
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`min-w-[64px] text-center text-[34px] font-black px-3 py-0.5 rounded-xl ${ganoLocal ? 'bg-emerald-600 text-white shadow' : 'bg-slate-200 text-slate-700'}`}>
                      {pl}
                    </span>
                    <span className="text-slate-400 font-black text-xl">-</span>
                    <span className={`min-w-[64px] text-center text-[34px] font-black px-3 py-0.5 rounded-xl ${ganoVis ? 'bg-emerald-600 text-white shadow' : 'bg-slate-200 text-slate-700'}`}>
                      {pv}
                    </span>
                  </div>

                  {/* Visitante */}
                  <div className="flex items-center justify-end gap-3 flex-1 min-w-0 text-right">
                    <span className={`text-[22px] uppercase truncate leading-tight ${ganoVis ? 'font-black text-slate-950' : 'font-bold text-slate-500'}`}>
                      {nombreVis}
                    </span>
                    <div className="w-14 h-14 rounded-full bg-white border-2 border-gray-200 p-1 flex items-center justify-center overflow-hidden shrink-0">
                      {p.visitante?.logo_url ? (
                        <img src={p.visitante.logo_url} crossOrigin="anonymous" alt={nombreVis} className="w-full h-full object-contain" />
                      ) : (
                        <span className="text-gray-400 font-black text-xl">{nombreVis.charAt(0)}</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* 3. PIE DE PÁGINA */}
      <div className={`w-full px-16 ${esStory ? 'pb-28 pt-5' : 'pb-14 pt-4'} flex flex-col items-center justify-center relative z-10 border-t border-white/15`}>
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
