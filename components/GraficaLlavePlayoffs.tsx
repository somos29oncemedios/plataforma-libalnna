'use client';

import React from 'react';
import { LlavePlayoffs, PartidoLlave, EquipoLlave } from '@/lib/playoffs';

function FilaEquipoGrafica({
  equipo,
  placeholder,
  puntos,
  esGanador,
  compacto,
}: {
  equipo: EquipoLlave | null;
  placeholder: string;
  puntos: number | null;
  esGanador: boolean;
  compacto: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between gap-2.5 px-3.5 ${
        compacto ? 'py-2' : 'py-2.5'
      } ${esGanador ? 'bg-emerald-50' : 'bg-white'}`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div
          className={`${
            compacto ? 'w-9 h-9' : 'w-11 h-11'
          } rounded-full bg-white border border-gray-200 flex items-center justify-center overflow-hidden shrink-0 p-0.5`}
        >
          {equipo?.logo_url ? (
            <img
              src={equipo.logo_url}
              crossOrigin="anonymous"
              alt={equipo.nombre}
              className="w-full h-full object-contain"
            />
          ) : (
            <span className="text-gray-400 font-black text-sm">
              {equipo ? equipo.nombre.charAt(0) : '🏀'}
            </span>
          )}
        </div>

        <span
          className={`${
            compacto ? 'text-[16px]' : 'text-[18px]'
          } leading-tight uppercase truncate ${
            equipo
              ? esGanador
                ? 'text-emerald-950 font-black'
                : 'text-slate-950 font-black'
              : 'text-slate-400 font-bold italic normal-case'
          }`}
        >
          {equipo ? equipo.nombre : placeholder}
        </span>
      </div>

      {puntos !== null && (
        <div
          className={`px-2.5 py-0.5 rounded-lg font-black ${
            compacto ? 'text-[18px]' : 'text-[20px]'
          } shrink-0 ${
            esGanador ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-800'
          }`}
        >
          {puntos}
        </div>
      )}
    </div>
  );
}

function TarjetaGrafica({
  cruce,
  compacto,
  destacado = false,
  anchoClass = 'w-full',
}: {
  cruce: PartidoLlave;
  compacto: boolean;
  destacado?: boolean;
  anchoClass?: string;
}) {
  const ganadorA = Boolean(cruce.ganador && cruce.equipoA && cruce.ganador.id === cruce.equipoA.id);
  const ganadorB = Boolean(cruce.ganador && cruce.equipoB && cruce.ganador.id === cruce.equipoB.id);

  return (
    <div
      className={`${anchoClass} rounded-2xl overflow-hidden shadow-xl border-2 ${
        destacado ? 'border-yellow-400' : 'border-white/30'
      }`}
    >
      <div
        className={`px-3.5 py-1 flex items-center justify-between text-[13px] font-black uppercase tracking-wider ${
          destacado
            ? 'bg-gradient-to-r from-yellow-400 via-amber-400 to-yellow-500 text-slate-950'
            : 'bg-slate-900/95 text-yellow-400'
        }`}
      >
        <span>{cruce.etiqueta}</span>
        {cruce.estado === 'finalizado' && (
          <span className="bg-emerald-500 text-white px-2 py-0.2 rounded-full text-[11px]">
            FINAL
          </span>
        )}
      </div>
      <div className="divide-y divide-gray-200">
        <FilaEquipoGrafica
          equipo={cruce.equipoA}
          placeholder={cruce.placeholderA}
          puntos={cruce.puntosA}
          esGanador={ganadorA}
          compacto={compacto}
        />
        <FilaEquipoGrafica
          equipo={cruce.equipoB}
          placeholder={cruce.placeholderB}
          puntos={cruce.puntosB}
          esGanador={ganadorB}
          compacto={compacto}
        />
      </div>
    </div>
  );
}

export default function GraficaLlavePlayoffs({
  llave,
  esStory,
  fondo,
  tituloFase,
}: {
  llave: LlavePlayoffs;
  esStory: boolean;
  fondo: string;
  tituloFase: string;
}) {
  const compacto = !esStory;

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
          <div className="absolute -top-32 -right-32 w-96 h-96 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-yellow-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute inset-0 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:32px_32px] opacity-10 pointer-events-none" />
        </>
      )}

      {/* 1. ENCABEZADO */}
      <div
        className={`w-full px-12 ${
          esStory ? 'pt-24 pb-4' : 'pt-12 pb-2'
        } flex flex-col items-center relative z-10`}
      >
        <img
          src="/logo-libalnna-header.png"
          alt="LIBALNNA"
          className={`${esStory ? 'h-[125px]' : 'h-[85px]'} w-auto object-contain drop-shadow-2xl`}
        />

        {tituloFase && (
          <span className="text-yellow-400 font-black text-[18px] tracking-[0.35em] uppercase drop-shadow-md mt-2">
            {tituloFase}
          </span>
        )}

        <h1
          className="text-white font-black uppercase tracking-tight text-center leading-none drop-shadow-xl mt-1"
          style={{
            fontSize: esStory ? '64px' : '48px',
            fontFamily: '"Oswald", sans-serif',
          }}
        >
          {llave.tipoLlave === 'semifinales' ? 'SEMIFINALES' : 'LLAVE DE PLAYOFFS'}
        </h1>

        <div className="mt-2.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white font-black px-8 py-1.5 rounded-full shadow-xl border-2 border-white/30 flex items-center gap-3">
          <span className="text-yellow-400 text-xl">🏀</span>
          <span
            className={`${esStory ? 'text-[28px]' : 'text-[22px]'} tracking-widest uppercase`}
            style={{ fontFamily: '"Montserrat", sans-serif' }}
          >
            CATEGORÍA {llave.categoria}
          </span>
        </div>
      </div>

      {/* 2. BRACKET SIMÉTRICO */}
      <div className="w-full px-12 flex-1 flex flex-col justify-center items-center relative z-10">
        {llave.tipoLlave === 'semifinales' || !llave.cuartos ? (
          /* === FORMATO 4 CLASIFICADOS: SEMIFINAL 1 -> GRAN FINAL <- SEMIFINAL 2 === */
          <div className="w-full flex flex-col items-center justify-center">
            <TarjetaGrafica
              cruce={llave.semis.sf1}
              compacto={false}
              anchoClass="w-[78%]"
            />

            <div className={`w-[5px] ${esStory ? 'h-16' : 'h-10'} bg-yellow-400`} />

            <div className="w-[82%] relative">
              <TarjetaGrafica
                cruce={llave.final}
                compacto={false}
                destacado
              />
            </div>

            <div className={`w-[5px] ${esStory ? 'h-16' : 'h-10'} bg-yellow-400`} />

            <TarjetaGrafica
              cruce={llave.semis.sf2}
              compacto={false}
              anchoClass="w-[78%]"
            />
          </div>
        ) : (
          /* === FORMATO 8 CLASIFICADOS: LLAVE A ARRIBA -> FINAL CENTRO -> LLAVE B ABAJO === */
          <>
            {/* === LLAVE A: 1v8 y 4v5 === */}
            <div className="w-full grid grid-cols-2 gap-8">
              <TarjetaGrafica cruce={llave.cuartos.qf1} compacto={compacto} />
              <TarjetaGrafica cruce={llave.cuartos.qf2} compacto={compacto} />
            </div>

            {/* Conector QF-A -> SF1 */}
            <div className={`w-[52%] ${esStory ? 'h-9' : 'h-5'} relative`}>
              <div className="w-full h-1/2 border-l-4 border-r-4 border-b-4 border-yellow-400/80 rounded-b-xl" />
              <div className="w-[4px] h-1/2 bg-yellow-400/80 mx-auto" />
            </div>

            {/* SEMIFINAL 1 */}
            <TarjetaGrafica
              cruce={llave.semis.sf1}
              compacto={compacto}
              anchoClass="w-[58%]"
            />

            {/* Conector SF1 -> GRAN FINAL */}
            <div className={`w-[4px] ${esStory ? 'h-8' : 'h-4'} bg-yellow-400`} />

            {/* === GRAN FINAL (CENTRO) === */}
            <div className="w-[64%] relative">
              <TarjetaGrafica
                cruce={llave.final}
                compacto={compacto}
                destacado
              />
            </div>

            {/* Conector GRAN FINAL <- SF2 */}
            <div className={`w-[4px] ${esStory ? 'h-8' : 'h-4'} bg-yellow-400`} />

            {/* SEMIFINAL 2 */}
            <TarjetaGrafica
              cruce={llave.semis.sf2}
              compacto={compacto}
              anchoClass="w-[58%]"
            />

            {/* Conector SF2 <- QF-B */}
            <div className={`w-[52%] ${esStory ? 'h-9' : 'h-5'} relative`}>
              <div className="w-[4px] h-1/2 bg-yellow-400/80 mx-auto" />
              <div className="w-full h-1/2 border-l-4 border-r-4 border-t-4 border-yellow-400/80 rounded-t-xl" />
            </div>

            {/* === LLAVE B: 2v7 y 3v6 === */}
            <div className="w-full grid grid-cols-2 gap-8">
              <TarjetaGrafica cruce={llave.cuartos.qf3} compacto={compacto} />
              <TarjetaGrafica cruce={llave.cuartos.qf4} compacto={compacto} />
            </div>
          </>
        )}
      </div>

      {/* 3. PIE DE PÁGINA */}
      <div
        className={`w-full px-16 ${
          esStory ? 'pb-24 pt-5' : 'pb-12 pt-3'
        } flex flex-col items-center justify-center relative z-10 border-t border-white/15`}
      >
        <span className="text-white/60 font-bold text-[13px] uppercase tracking-[0.25em] mb-2.5">
          Presentado por:
        </span>
        <div className="flex items-center justify-center gap-12">
          <img
            src="/logo-29once-white.png"
            alt="29Once Medios"
            className={`${esStory ? 'h-[46px]' : 'h-[34px]'} w-auto object-contain drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)]`}
          />
          <img
            src="/logo-yesdan-white.png"
            alt="Yesdan"
            className={`${esStory ? 'h-[46px]' : 'h-[34px]'} w-auto object-contain drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)]`}
          />
        </div>
      </div>
    </div>
  );
}
