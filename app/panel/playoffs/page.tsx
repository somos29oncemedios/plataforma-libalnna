'use client';

import { useState, useEffect } from 'react';
import { cargarLlavePlayoffs, LlavePlayoffs, PartidoLlave, EquipoLlave } from '@/lib/playoffs';

function formatearHoraCorta(horaStr?: string | null) {
  if (!horaStr || horaStr === '00:00:00') return 'Por definir';
  const [h, m] = horaStr.split(':');
  if (!h || !m) return horaStr;
  let num = parseInt(h, 10);
  const ampm = num >= 12 ? 'PM' : 'AM';
  num = num % 12 || 12;
  return `${num}:${m} ${ampm}`;
}

function formatearFechaCorta(fechaStr?: string | null) {
  if (!fechaStr) return '';
  const [, month, day] = fechaStr.split('-');
  if (!month || !day) return fechaStr;
  const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  return `${day} ${meses[parseInt(month, 10) - 1] || month}`;
}

function FilaEquipo({
  equipo,
  placeholder,
  puntos,
  esGanador,
  esPerdedor,
}: {
  equipo: EquipoLlave | null;
  placeholder: string;
  puntos: number | null;
  esGanador: boolean;
  esPerdedor: boolean;
}) {
  return (
    <div
      className={`flex items-center justify-between gap-2 px-3 py-2.5 transition-colors ${
        esGanador
          ? 'bg-emerald-50/90 font-black'
          : esPerdedor
          ? 'bg-gray-50/60 opacity-65'
          : 'bg-white'
      }`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        <span
          className={`w-6 h-6 rounded-lg text-[11px] font-black flex items-center justify-center shrink-0 ${
            equipo
              ? esGanador
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-900 text-white'
              : 'bg-gray-200 text-gray-500'
          }`}
        >
          {equipo ? equipo.seed : '?'}
        </span>

        <div className="w-7 h-7 rounded-full bg-gray-50 border border-gray-200 flex items-center justify-center overflow-hidden shrink-0">
          {equipo?.logo_url ? (
            <img
              src={equipo.logo_url}
              alt={equipo.nombre}
              className="w-full h-full object-contain p-0.5"
            />
          ) : (
            <span className="text-[10px] font-black text-gray-400">
              {equipo ? equipo.nombre.charAt(0) : '🏀'}
            </span>
          )}
        </div>

        <span
          className={`text-xs uppercase truncate ${
            equipo
              ? esGanador
                ? 'text-emerald-950 font-black'
                : 'text-gray-900 font-bold'
              : 'text-gray-400 italic font-semibold normal-case'
          }`}
          title={equipo ? equipo.nombre : placeholder}
        >
          {equipo ? equipo.nombre : placeholder}
        </span>
      </div>

      <span
        className={`min-w-[28px] text-center text-sm font-black px-1.5 py-0.5 rounded-md ${
          puntos !== null
            ? esGanador
              ? 'bg-emerald-600 text-white'
              : 'bg-gray-100 text-gray-700'
            : 'text-gray-300'
        }`}
      >
        {puntos !== null ? puntos : '-'}
      </span>
    </div>
  );
}

function TarjetaCruce({
  cruce,
  destacado = false,
}: {
  cruce: PartidoLlave;
  destacado?: boolean;
}) {
  const ganadorA = Boolean(cruce.ganador && cruce.equipoA && cruce.ganador.id === cruce.equipoA.id);
  const ganadorB = Boolean(cruce.ganador && cruce.equipoB && cruce.ganador.id === cruce.equipoB.id);
  const hayGanador = ganadorA || ganadorB;
  const esEnVivo = cruce.estado === 'en curso';
  const esProgramado = cruce.estado === 'programado' && cruce.lugar && cruce.lugar !== 'Por definir';

  return (
    <div
      className={`rounded-2xl overflow-hidden shadow-md border-2 bg-white w-full ${
        destacado
          ? 'border-amber-400 ring-2 ring-amber-200/70'
          : esEnVivo
          ? 'border-red-400'
          : 'border-slate-200'
      }`}
    >
      <div
        className={`px-3 py-1.5 flex items-center justify-between gap-2 text-[10px] font-black uppercase tracking-wider ${
          destacado
            ? 'bg-gradient-to-r from-amber-500 to-yellow-500 text-slate-950'
            : 'bg-slate-900 text-white'
        }`}
      >
        <span>{cruce.etiqueta}</span>
        {esEnVivo ? (
          <span className="bg-red-600 text-white px-2 py-0.5 rounded-full animate-pulse">
            EN VIVO
          </span>
        ) : cruce.estado === 'finalizado' ? (
          <span className="bg-emerald-500 text-white px-2 py-0.5 rounded-full">FINAL</span>
        ) : esProgramado ? (
          <span className="text-amber-300 font-bold">
            {formatearFechaCorta(cruce.fecha)} • {formatearHoraCorta(cruce.hora)}
          </span>
        ) : null}
      </div>

      <div className="divide-y divide-gray-200">
        <FilaEquipo
          equipo={cruce.equipoA}
          placeholder={cruce.placeholderA}
          puntos={cruce.puntosA}
          esGanador={ganadorA}
          esPerdedor={hayGanador && !ganadorA}
        />
        <FilaEquipo
          equipo={cruce.equipoB}
          placeholder={cruce.placeholderB}
          puntos={cruce.puntosB}
          esGanador={ganadorB}
          esPerdedor={hayGanador && !ganadorB}
        />
      </div>

      {esProgramado && cruce.lugar && (
        <div className="bg-slate-50 px-3 py-1 border-t border-gray-100 text-[10px] font-bold text-slate-500 truncate">
          📍 {cruce.lugar}
        </div>
      )}
    </div>
  );
}

export default function PlayoffsPage() {
  const CATEGORIAS_PLAYOFF = ['U10', 'U12', 'U14', 'U16 Femenino', 'U16 Masculino'];
  const [categoriaActiva, setCategoriaActiva] = useState('U10');
  const [llave, setLlave] = useState<LlavePlayoffs | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let activo = true;
    const cargar = async () => {
      setCargando(true);
      const data = await cargarLlavePlayoffs(categoriaActiva);
      if (activo) {
        setLlave(data);
        setCargando(false);
      }
    };
    cargar();
    return () => {
      activo = false;
    };
  }, [categoriaActiva]);

  return (
    <main className="container mx-auto py-8 px-3 md:px-6 max-w-7xl">
      {/* Encabezado */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <span className="inline-block bg-amber-100 text-amber-900 border border-amber-300 text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full mb-2">
            🏆 Postemporada Oficial • Libalnna 2026-2
          </span>
          <h1 className="text-3xl md:text-4xl font-black text-gray-900 uppercase tracking-tight">
            Llave de Playoffs
          </h1>
          <p className="text-gray-500 font-semibold text-sm mt-1">
            Cuartos de Final (1° vs 8° / 4° vs 5° y 2° vs 7° / 3° vs 6°) rumbo a la Gran Final.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
          <a
            href="/panel"
            className="inline-flex items-center justify-center gap-2 bg-gray-200 hover:bg-gray-300 text-gray-800 font-black text-xs uppercase tracking-wider px-4 py-2.5 rounded-xl transition-colors"
          >
            ← Volver al Panel
          </a>
          <a
            href="/registro-partidos/generador"
            className="inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-black text-white font-black text-xs uppercase tracking-wider px-4 py-2.5 rounded-xl shadow-sm transition-colors"
          >
            <span>🎨</span> Descargar Gráfica Instagram
          </a>
        </div>
      </div>

      {/* Selector de Categorías */}
      <div className="flex flex-wrap gap-2 mb-8">
        {CATEGORIAS_PLAYOFF.map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoriaActiva(cat)}
            className={`px-6 py-2.5 rounded-xl font-black text-sm uppercase tracking-wider transition-all border-2 ${
              categoriaActiva === cat
                ? 'bg-blue-600 text-white border-blue-600 shadow-md scale-[1.02]'
                : 'bg-white text-gray-700 border-gray-200 hover:border-blue-300'
            }`}
          >
            🏀 Categoría {cat}
          </button>
        ))}
      </div>

      {cargando || !llave ? (
        <div className="bg-white rounded-3xl border border-gray-200 p-16 text-center shadow-sm">
          <p className="text-gray-400 font-black uppercase tracking-widest animate-pulse">
            Construyendo llave oficial de {categoriaActiva}...
          </p>
        </div>
      ) : (
        <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 rounded-3xl p-4 sm:p-6 md:p-8 shadow-2xl border border-slate-800 overflow-x-auto">
          {/* Título dentro del tablero */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-6 mb-6 border-b border-white/10">
            <div className="flex items-center gap-3">
              <span className="bg-amber-400 text-slate-950 font-black text-xs uppercase px-3 py-1 rounded-full">
                CATEGORÍA {llave.categoria}
              </span>
              <span className="text-white/70 text-xs font-bold uppercase tracking-widest">
                {llave.tipoLlave === 'semifinales'
                  ? 'Eliminación Directa • Top 4 Clasificados'
                  : 'Eliminación Directa • Top 8 Clasificados'}
              </span>
            </div>
            <span className="text-amber-300 text-xs font-black uppercase tracking-wider">
              {llave.tipoLlave === 'semifinales'
                ? 'Semifinal 1 (1° vs 4°) ⚡ Semifinal 2 (2° vs 3°)'
                : 'Llave A (1v8 • 4v5) ⚡ Llave B (2v7 • 3v6)'}
            </span>
          </div>

          {/* BRACKET DESKTOP */}
          {llave.tipoLlave === 'semifinales' || !llave.cuartos ? (
            <div className="hidden lg:grid lg:grid-cols-[1fr_40px_1fr_40px_1fr] items-center gap-y-4">
              <div className="flex flex-col gap-3">
                <div className="text-center text-[11px] font-black uppercase tracking-widest text-amber-300">
                  Semifinal 1
                </div>
                <TarjetaCruce cruce={llave.semis.sf1} />
              </div>
              <div className="flex items-center justify-center">
                <div className="w-full h-[2px] bg-amber-400/80" />
              </div>
              <div className="flex flex-col items-center gap-4">
                <span className="inline-block bg-amber-400 text-slate-950 font-black text-xs uppercase px-3 py-1 rounded-full shadow">
                  🏆 Gran Final
                </span>
                <TarjetaCruce cruce={llave.final} destacado />
                <div className="w-full bg-amber-400/10 border border-amber-400/40 rounded-2xl p-3 text-center">
                  <div className="text-[10px] font-black uppercase tracking-widest text-amber-300">
                    Campeón {llave.categoria}
                  </div>
                  <div className="text-sm font-black text-white uppercase mt-1 truncate">
                    {llave.campeon ? `🏆 ${llave.campeon.nombre}` : 'Por definir'}
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-center">
                <div className="w-full h-[2px] bg-amber-400/80" />
              </div>
              <div className="flex flex-col gap-3">
                <div className="text-center text-[11px] font-black uppercase tracking-widest text-amber-300">
                  Semifinal 2
                </div>
                <TarjetaCruce cruce={llave.semis.sf2} />
              </div>
            </div>
          ) : (
            <div className="hidden lg:grid lg:grid-cols-[1fr_28px_1fr_28px_1fr_28px_1fr_28px_1fr] items-center gap-y-4 min-w-[1060px]">
              {/* Col 1: Cuartos Llave A (1v8 y 4v5) */}
              <div className="flex flex-col gap-10">
                <div className="text-center text-[11px] font-black uppercase tracking-widest text-blue-300 -mb-6">
                  Cuartos • Llave A
                </div>
                <TarjetaCruce cruce={llave.cuartos.qf1} />
                <TarjetaCruce cruce={llave.cuartos.qf2} />
              </div>

              {/* Conectores QF-A -> SF-1 */}
              <div className="h-[220px] flex flex-col justify-center items-center">
                <div className="w-full h-full border-r-2 border-t-2 border-b-2 border-amber-400/70 rounded-r-xl relative">
                  <div className="absolute top-1/2 -right-[14px] w-[14px] h-[2px] bg-amber-400/70" />
                </div>
              </div>

              {/* Col 3: Semifinal 1 */}
              <div className="flex flex-col gap-3">
                <div className="text-center text-[11px] font-black uppercase tracking-widest text-amber-300">
                  Semifinal 1
                </div>
                <TarjetaCruce cruce={llave.semis.sf1} />
              </div>

              {/* Conector SF-1 -> Final */}
              <div className="flex items-center justify-center">
                <div className="w-full h-[2px] bg-amber-400/80" />
              </div>

              {/* Col 5: Gran Final + Campeón */}
              <div className="flex flex-col items-center gap-4">
                <div className="text-center">
                  <span className="inline-block bg-amber-400 text-slate-950 font-black text-xs uppercase px-3 py-1 rounded-full shadow">
                    🏆 Gran Final
                  </span>
                </div>
                <TarjetaCruce cruce={llave.final} destacado />
                <div className="w-full bg-amber-400/10 border border-amber-400/40 rounded-2xl p-3 text-center">
                  <div className="text-[10px] font-black uppercase tracking-widest text-amber-300">
                    Campeón {llave.categoria}
                  </div>
                  <div className="text-sm font-black text-white uppercase mt-1 truncate">
                    {llave.campeon ? `🏆 ${llave.campeon.nombre}` : 'Por definir'}
                  </div>
                </div>
              </div>

              {/* Conector Final <- SF-2 */}
              <div className="flex items-center justify-center">
                <div className="w-full h-[2px] bg-amber-400/80" />
              </div>

              {/* Col 7: Semifinal 2 */}
              <div className="flex flex-col gap-3">
                <div className="text-center text-[11px] font-black uppercase tracking-widest text-amber-300">
                  Semifinal 2
                </div>
                <TarjetaCruce cruce={llave.semis.sf2} />
              </div>

              {/* Conectores SF-2 <- QF-B */}
              <div className="h-[220px] flex flex-col justify-center items-center">
                <div className="w-full h-full border-l-2 border-t-2 border-b-2 border-amber-400/70 rounded-l-xl relative">
                  <div className="absolute top-1/2 -left-[14px] w-[14px] h-[2px] bg-amber-400/70" />
                </div>
              </div>

              {/* Col 9: Cuartos Llave B (2v7 y 3v6) */}
              <div className="flex flex-col gap-10">
                <div className="text-center text-[11px] font-black uppercase tracking-widest text-blue-300 -mb-6">
                  Cuartos • Llave B
                </div>
                <TarjetaCruce cruce={llave.cuartos.qf3} />
                <TarjetaCruce cruce={llave.cuartos.qf4} />
              </div>
            </div>
          )}

          {/* VISTA MÓVIL / TABLET (APILADA POR LLAVES) */}
          <div className="lg:hidden flex flex-col gap-6">
            {llave.cuartos ? (
              <>
                {/* Llave A */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col gap-4">
                  <h2 className="text-xs font-black uppercase tracking-widest text-blue-300">
                    Llave A • Cuartos de Final → Semifinal 1
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <TarjetaCruce cruce={llave.cuartos.qf1} />
                    <TarjetaCruce cruce={llave.cuartos.qf2} />
                  </div>
                  <div className="pt-2 border-t border-white/10">
                    <TarjetaCruce cruce={llave.semis.sf1} />
                  </div>
                </div>

                {/* Llave B */}
                <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col gap-4">
                  <h2 className="text-xs font-black uppercase tracking-widest text-blue-300">
                    Llave B • Cuartos de Final → Semifinal 2
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <TarjetaCruce cruce={llave.cuartos.qf3} />
                    <TarjetaCruce cruce={llave.cuartos.qf4} />
                  </div>
                  <div className="pt-2 border-t border-white/10">
                    <TarjetaCruce cruce={llave.semis.sf2} />
                  </div>
                </div>
              </>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <TarjetaCruce cruce={llave.semis.sf1} />
                <TarjetaCruce cruce={llave.semis.sf2} />
              </div>
            )}

            {/* Gran Final */}
            <div className="bg-amber-400/10 border border-amber-400/30 rounded-2xl p-4 flex flex-col gap-3">
              <h2 className="text-xs font-black uppercase tracking-widest text-amber-300 text-center">
                🏆 Gran Final • Categoría {llave.categoria}
              </h2>
              <TarjetaCruce cruce={llave.final} destacado />
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
