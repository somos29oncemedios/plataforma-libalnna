'use client';

import React from 'react';

export interface EquipoCampeonInfo {
  id: number;
  nombre: string;
  logo_url?: string | null;
}

export default function GraficaCampeon({
  tipoReconocimiento = 'campeon',
  categoria,
  equipoPrincipal,
  equipoRival,
  puntosPrincipal,
  puntosRival,
  mostrarMarcador,
  tituloPrincipal,
  subtitulo,
  sedeFecha,
  esStory,
  fondo,
}: {
  tipoReconocimiento?: 'campeon' | 'subcampeon';
  categoria: string;
  equipoPrincipal: EquipoCampeonInfo | null;
  equipoRival: EquipoCampeonInfo | null;
  puntosPrincipal: string;
  puntosRival: string;
  mostrarMarcador: boolean;
  tituloPrincipal: string;
  subtitulo: string;
  sedeFecha: string;
  esStory: boolean;
  fondo: string;
}) {
  const esCampeon = tipoReconocimiento === 'campeon';

  // Paleta metálica estilo NBA Finals (Oro vs Platino/Plata)
  const accentHex = esCampeon ? '#D4AF37' : '#CBD5E1';
  const accentLight = esCampeon ? '#FDE68A' : '#F8FAFC';
  const accentDark = esCampeon ? '#926F18' : '#64748B';
  const glowColor = esCampeon ? 'rgba(212, 175, 55, 0.28)' : 'rgba(203, 213, 225, 0.22)';
  const beamColor = esCampeon ? 'rgba(250, 204, 21, 0.11)' : 'rgba(226, 232, 240, 0.10)';

  const bgStyle =
    fondo === 'nba_pro'
      ? esCampeon
        ? 'radial-gradient(ellipse at 50% 38%, #1e190c 0%, #0a0d14 52%, #030407 100%)'
        : 'radial-gradient(ellipse at 50% 38%, #161d29 0%, #090c12 52%, #030407 100%)'
      : fondo === 'dark_premium'
      ? 'radial-gradient(circle at 50% 15%, #1e293b 0%, #0f172a 50%, #020617 100%)'
      : `url(${fondo}) center/cover no-repeat`;

  const nombreEquipo = equipoPrincipal ? equipoPrincipal.nombre : 'POR DEFINIR';
  const tamanoNombre =
    nombreEquipo.length > 22
      ? esStory
        ? '50px'
        : '40px'
      : nombreEquipo.length > 15
      ? esStory
        ? '62px'
        : '48px'
      : esStory
      ? '76px'
      : '58px';

  return (
    <div
      className="relative overflow-hidden shadow-2xl shrink-0 flex flex-col justify-between"
      style={{
        width: '1080px',
        height: esStory ? '1920px' : '1440px',
        background: bgStyle,
      }}
    >
      {/* 1. ILUMINACIÓN DE ARENA / REFLECTORES NBA */}
      {(fondo === 'nba_pro' || fondo === 'dark_premium') && (
        <>
          {/* Reflector diagonal izquierdo */}
          <div
            className="absolute -top-24 -left-32 pointer-events-none"
            style={{
              width: '720px',
              height: '1300px',
              background: `linear-gradient(155deg, ${beamColor} 0%, transparent 65%)`,
              transform: 'rotate(-14deg)',
            }}
          />
          {/* Reflector diagonal derecho */}
          <div
            className="absolute -top-24 -right-32 pointer-events-none"
            style={{
              width: '720px',
              height: '1300px',
              background: `linear-gradient(205deg, ${beamColor} 0%, transparent 65%)`,
              transform: 'rotate(14deg)',
            }}
          />
          {/* Halo central detrás del escudo */}
          <div
            className="absolute top-[46%] left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none"
            style={{
              width: '860px',
              height: '860px',
              background: `radial-gradient(circle, ${glowColor} 0%, rgba(15,23,42,0) 68%)`,
            }}
          />
          {/* Líneas geométricas finas tipo cancha / broadcast */}
          <div
            className="absolute inset-0 pointer-events-none opacity-[0.06]"
            style={{
              backgroundImage:
                'linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)',
              backgroundSize: '90px 90px',
            }}
          />
        </>
      )}

      {/* MARCA DE AGUA GIGANTE DE FONDO (ESTILO POSTER NBA FINALS) */}
      <div
        className="absolute inset-x-0 top-[30%] flex flex-col items-center justify-center pointer-events-none select-none overflow-hidden"
        style={{ opacity: 0.055 }}
      >
        <span
          className="text-white font-black uppercase tracking-tighter leading-none whitespace-nowrap"
          style={{ fontSize: '260px', fontFamily: '"Oswald", sans-serif' }}
        >
          {esCampeon ? 'CHAMPIONS' : 'FINALIST'}
        </span>
        <span
          className="text-white font-black uppercase tracking-widest leading-none whitespace-nowrap -mt-6"
          style={{ fontSize: '210px', fontFamily: '"Oswald", sans-serif' }}
        >
          2026
        </span>
      </div>

      {/* Marco editorial metálico fino */}
      <div
        className="absolute inset-6 pointer-events-none z-10"
        style={{ border: `1px solid ${esCampeon ? 'rgba(212,175,55,0.32)' : 'rgba(203,213,225,0.28)'}` }}
      />
      {/* Esquinas metálicas tipo poster deportivo */}
      <div className="absolute top-6 left-6 w-12 h-12 pointer-events-none z-10" style={{ borderTop: `4px solid ${accentHex}`, borderLeft: `4px solid ${accentHex}` }} />
      <div className="absolute top-6 right-6 w-12 h-12 pointer-events-none z-10" style={{ borderTop: `4px solid ${accentHex}`, borderRight: `4px solid ${accentHex}` }} />
      <div className="absolute bottom-6 left-6 w-12 h-12 pointer-events-none z-10" style={{ borderBottom: `4px solid ${accentHex}`, borderLeft: `4px solid ${accentHex}` }} />
      <div className="absolute bottom-6 right-6 w-12 h-12 pointer-events-none z-10" style={{ borderBottom: `4px solid ${accentHex}`, borderRight: `4px solid ${accentHex}` }} />

      {/* ========================================== */}
      {/* 1. CABECERA EDITORIAL (MARGEN SEGURO IG)   */}
      {/* ========================================== */}
      <div
        className={`w-full px-16 ${
          esStory ? 'pt-28 pb-4' : 'pt-14 pb-2'
        } flex flex-col items-center relative z-10`}
      >
        <img
          src="/logo-libalnna-header.png"
          alt="LIBALNNA"
          className={`${esStory ? 'h-[120px]' : 'h-[88px]'} w-auto object-contain drop-shadow-[0_6px_18px_rgba(0,0,0,0.75)]`}
        />

        {/* Barra editorial de temporada */}
        <div className="w-full max-w-[780px] flex items-center gap-4 mt-5">
          <div className="flex-1 h-[2px]" style={{ background: `linear-gradient(90deg, transparent, ${accentHex})` }} />
          <span
            className="font-black text-[18px] tracking-[0.38em] uppercase whitespace-nowrap"
            style={{ color: accentLight, fontFamily: '"Montserrat", sans-serif' }}
          >
            {subtitulo || 'LIBALNNA FINALS • 2026-2'}
          </span>
          <div className="flex-1 h-[2px]" style={{ background: `linear-gradient(270deg, transparent, ${accentHex})` }} />
        </div>

        {/* Etiqueta rectangular afilada de Categoría */}
        <div
          className="mt-4 px-8 py-1.5 uppercase font-black tracking-[0.28em]"
          style={{
            backgroundColor: accentHex,
            color: '#05070c',
            fontSize: esStory ? '22px' : '19px',
            fontFamily: '"Montserrat", sans-serif',
          }}
        >
          CATEGORÍA {categoria}
        </div>
      </div>

      {/* ========================================== */}
      {/* 2. HERO CENTRAL ESTILO NBA FINALS          */}
      {/* ========================================== */}
      <div className="w-full px-14 flex-1 flex flex-col items-center justify-center relative z-10">
        {/* Emblema / Logo del Club con Aro Metálico Realista */}
        <div className={`relative ${esStory ? 'mb-8' : 'mb-4'} flex items-center justify-center`}>
          {/* Anillo exterior fino */}
          <div
            className={`${
              esStory ? 'w-[410px] h-[410px]' : 'w-[285px] h-[285px]'
            } rounded-full flex items-center justify-center`}
            style={{
              border: `2px solid ${esCampeon ? 'rgba(212,175,55,0.4)' : 'rgba(203,213,225,0.35)'}`,
              boxShadow: `0 0 90px ${glowColor}`,
            }}
          >
            {/* Aro metálico cepillado */}
            <div
              className={`${
                esStory ? 'w-[360px] h-[360px]' : 'w-[250px] h-[250px]'
              } rounded-full p-[6px] flex items-center justify-center shadow-[0_24px_60px_rgba(0,0,0,0.85)]`}
              style={{
                background: `linear-gradient(145deg, ${accentLight} 0%, ${accentHex} 45%, ${accentDark} 100%)`,
              }}
            >
              <div className="w-full h-full rounded-full bg-white p-6 flex items-center justify-center overflow-hidden shadow-inner">
                {equipoPrincipal?.logo_url ? (
                  <img
                    src={equipoPrincipal.logo_url}
                    crossOrigin="anonymous"
                    alt={equipoPrincipal.nombre}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <span className="text-slate-300 font-black text-7xl">
                    {equipoPrincipal ? equipoPrincipal.nombre.charAt(0) : 'L'}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Título Metálico Masivo (CAMPEÓN / SUBCAMPEÓN) */}
        <div className="flex flex-col items-center text-center w-full">
          <div className="flex items-center justify-center gap-4 mb-1">
            <div className="w-16 h-[3px]" style={{ backgroundColor: accentHex }} />
            <span
              className="font-black text-[18px] tracking-[0.42em] uppercase"
              style={{ color: accentHex, fontFamily: '"Montserrat", sans-serif' }}
            >
              {esCampeon ? 'OFICIAL • 1° LUGAR' : 'OFICIAL • 2° LUGAR'}
            </span>
            <div className="w-16 h-[3px]" style={{ backgroundColor: accentHex }} />
          </div>

          <h1
            className="font-black uppercase leading-none tracking-[0.04em] drop-shadow-[0_12px_28px_rgba(0,0,0,0.95)]"
            style={{
              fontSize: esStory
                ? esCampeon
                  ? '128px'
                  : '104px'
                : esCampeon
                ? '96px'
                : '78px',
              fontFamily: '"Oswald", sans-serif',
              background: `linear-gradient(180deg, #ffffff 0%, ${accentLight} 28%, ${accentHex} 68%, ${accentDark} 100%)`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            {tituloPrincipal || (esCampeon ? 'CAMPEÓN' : 'SUBCAMPEÓN')}
          </h1>

          {/* Nombre del Club en barra editorial oscura */}
          <div
            className={`${esStory ? 'mt-5 px-12 py-4' : 'mt-3 px-9 py-2.5'} bg-black/65 backdrop-blur-md shadow-2xl max-w-[92%]`}
            style={{
              borderTop: `3px solid ${accentHex}`,
              borderBottom: `3px solid ${accentHex}`,
            }}
          >
            <h2
              className="text-white font-black uppercase tracking-[0.04em] leading-none"
              style={{
                fontSize: tamanoNombre,
                fontFamily: '"Oswald", sans-serif',
              }}
            >
              {nombreEquipo}
            </h2>
          </div>
        </div>

        {/* Ticker de Marcador estilo Broadcast TV (ESPN / NBA) */}
        {mostrarMarcador && equipoPrincipal && equipoRival && (
          <div
            className={`${
              esStory ? 'mt-9' : 'mt-5'
            } w-full max-w-[780px] bg-black/75 backdrop-blur-md border border-white/15 shadow-2xl overflow-hidden`}
            style={{ borderLeft: `6px solid ${accentHex}` }}
          >
            <div className="px-6 py-2 bg-white/5 border-b border-white/10 flex items-center justify-between text-[13px] font-black uppercase tracking-[0.22em]">
              <span style={{ color: accentLight }}>RESULTADO GRAN FINAL</span>
              <span className="text-white/55">{sedeFecha}</span>
            </div>
            <div className="px-6 py-3.5 flex items-center justify-between gap-4">
              {/* Equipo Principal */}
              <div className="flex items-center gap-3 flex-1 min-w-0 justify-end">
                <span className="text-white font-black text-[22px] uppercase truncate text-right" style={{ fontFamily: '"Montserrat", sans-serif' }}>
                  {equipoPrincipal.nombre}
                </span>
                <span
                  className="font-black text-[34px] px-4 py-0.5 min-w-[72px] text-center leading-tight"
                  style={{
                    backgroundColor: accentHex,
                    color: '#05070c',
                    fontFamily: '"Oswald", sans-serif',
                  }}
                >
                  {puntosPrincipal || '0'}
                </span>
              </div>

              <span className="text-white/35 font-black text-[22px] px-1">VS</span>

              {/* Equipo Rival */}
              <div className="flex items-center gap-3 flex-1 min-w-0 justify-start">
                <span
                  className="bg-white/10 text-white/90 font-black text-[34px] px-4 py-0.5 min-w-[72px] text-center leading-tight"
                  style={{ fontFamily: '"Oswald", sans-serif' }}
                >
                  {puntosRival || '0'}
                </span>
                <span className="text-white/70 font-bold text-[20px] uppercase truncate text-left" style={{ fontFamily: '"Montserrat", sans-serif' }}>
                  {equipoRival.nombre}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ========================================== */}
      {/* 3. PIE DE PÁGINA OFICIAL (MARGEN SEGURO)   */}
      {/* ========================================== */}
      <div
        className={`w-full px-16 ${
          esStory ? 'pb-28 pt-5' : 'pb-14 pt-3.5'
        } flex flex-col items-center justify-center relative z-10 border-t border-white/15`}
      >
        <span className="text-white/55 font-bold text-[13px] uppercase tracking-[0.3em] mb-3">
          Presentado por:
        </span>
        <div className="flex items-center justify-center gap-12">
          <img
            src="/logo-29once-white.png"
            alt="29Once Medios"
            className={`${esStory ? 'h-[46px]' : 'h-[36px]'} w-auto object-contain drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)]`}
          />
          <img
            src="/logo-yesdan-white.png"
            alt="Yesdan"
            className={`${esStory ? 'h-[46px]' : 'h-[36px]'} w-auto object-contain drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)]`}
          />
        </div>
      </div>
    </div>
  );
}
