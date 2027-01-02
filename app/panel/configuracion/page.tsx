'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { IconTrophy } from '@/components/BrandIcons';

export default function ConfiguracionLigaPage() {
  const [temporadas, setTemporadas] = useState<any[]>([]);
  const [sedes, setSedes] = useState<any[]>([]);
  const [playoffsPublicos, setPlayoffsPublicos] = useState(false);
  const [logs, setLogs] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);
  const [procesando, setProcesando] = useState(false);

  // Nueva Sede
  const [nuevaSedeNombre, setNuevaSedeNombre] = useState('');
  const [nuevaSedeDir, setNuevaSedeDir] = useState('');
  const [nuevaSedeMaps, setNuevaSedeMaps] = useState('');

  // Nueva Temporada
  const [nuevoCodTemp, setNuevoCodTemp] = useState('');
  const [nuevoNomTemp, setNuevoNomTemp] = useState('');

  const cargarTodo = async () => {
    setCargando(true);
    try {
      const res = await fetch('/api/admin/config');
      const data = await res.json();
      if (res.ok) {
        setTemporadas(data.temporadas || []);
        setSedes(data.sedes || []);
        setPlayoffsPublicos(Boolean(data.config?.playoffs_publicos?.habilitado));
        setLogs(data.logs || []);
      }
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarTodo();
  }, []);

  const togglePlayoffs = async () => {
    setProcesando(true);
    try {
      const nuevo = !playoffsPublicos;
      const res = await fetch('/api/admin/config', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tipo: 'toggle_playoffs_publicos', habilitado: nuevo }),
      });
      if (res.ok) {
        setPlayoffsPublicos(nuevo);
        await cargarTodo();
      }
    } finally {
      setProcesando(false);
    }
  };

  const activarTemporada = async (codigo: string) => {
    if (!window.confirm(`¿Activar la temporada ${codigo} como temporada principal de la plataforma?`)) return;
    setProcesando(true);
    try {
      const res = await fetch('/api/admin/config', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tipo: 'activar_temporada', codigo }),
      });
      if (res.ok) await cargarTodo();
    } finally {
      setProcesando(false);
    }
  };

  const crearTemporada = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nuevoCodTemp.trim() || !nuevoNomTemp.trim()) return;
    setProcesando(true);
    try {
      const res = await fetch('/api/admin/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tipo: 'crear_temporada',
          codigo: nuevoCodTemp.trim(),
          nombre: nuevoNomTemp.trim(),
          categorias: ['U9', 'U11', 'U13', 'U15 Masculino', 'U15 Femenino', 'U17 Masculino', 'U17 Femenino', 'U19 Masculino'],
        }),
      });
      const data = await res.json();
      if (!res.ok) alert(data.error);
      else {
        setNuevoCodTemp('');
        setNuevoNomTemp('');
        await cargarTodo();
      }
    } finally {
      setProcesando(false);
    }
  };

  const crearSede = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nuevaSedeNombre.trim()) return;
    setProcesando(true);
    try {
      const res = await fetch('/api/admin/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tipo: 'crear_sede',
          nombre: nuevaSedeNombre.trim(),
          direccion: nuevaSedeDir.trim(),
          maps_url: nuevaSedeMaps.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) alert(data.error);
      else {
        setNuevaSedeNombre('');
        setNuevaSedeDir('');
        setNuevaSedeMaps('');
        await cargarTodo();
      }
    } finally {
      setProcesando(false);
    }
  };

  const eliminarSede = async (id: number, nombre: string) => {
    if (!window.confirm(`¿Eliminar la sede "${nombre}" del catálogo?`)) return;
    setProcesando(true);
    try {
      await fetch(`/api/admin/config?tipo=sede&id=${id}`, { method: 'DELETE' });
      await cargarTodo();
    } finally {
      setProcesando(false);
    }
  };

  return (
    <main className="container mx-auto py-8 px-4 max-w-6xl space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="inline-block bg-libalnna-dark text-libalnna-yellow text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-2">
            Centro de Control LIBALNNA
          </span>
          <h1 className="text-3xl md:text-4xl text-libalnna-dark uppercase">
            Configuración, Temporadas y Sedes
          </h1>
          <p className="text-gray-500 text-sm font-medium mt-1">
            Administra temporadas, visibilidad pública de Playoffs, catálogo de canchas e historial de auditoría.
          </p>
        </div>
        <Link
          href="/panel"
          className="bg-white border border-gray-200 hover:border-libalnna-dark text-libalnna-dark font-bold text-xs uppercase px-4 py-2.5 rounded-xl transition-colors self-start"
        >
          ← Volver al Panel
        </Link>
      </div>

      {cargando ? (
        <div className="bg-white rounded-3xl border border-gray-200 p-16 text-center text-gray-400 font-bold uppercase animate-pulse">
          Cargando configuración...
        </div>
      ) : (
        <>
          {/* 1. INTERRUPTOR PLAYOFFS PÚBLICOS */}
          <section className="bg-white rounded-2xl border border-gray-200 border-l-4 border-l-libalnna-yellow p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl text-libalnna-dark uppercase flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-lg bg-libalnna-yellow/20 text-libalnna-dark inline-flex items-center justify-center shrink-0">
                  <IconTrophy className="w-5 h-5" />
                </span>
                Visibilidad Pública de Llave de Playoffs (/playoffs)
              </h2>
              <p className="text-xs text-gray-600 font-medium mt-1">
                {playoffsPublicos
                  ? 'ACTIVO: El público general puede ver la pestaña PLAYOFFS en la barra de navegación y consultar las llaves en vivo.'
                  : 'PRIVADO: La llave de playoffs está oculta al público y solo es visible para administradores en /panel/playoffs.'}
              </p>
            </div>
            <button
              type="button"
              disabled={procesando}
              onClick={togglePlayoffs}
              className={`px-6 py-3 rounded-xl font-black text-xs uppercase tracking-wider shadow-md transition-all shrink-0 ${
                playoffsPublicos
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-slate-900 hover:bg-black text-white'
              }`}
            >
              {playoffsPublicos ? '🌐 Público (Desactivar)' : '🔒 Privado (Hacer Público)'}
            </button>
          </section>

          {/* 2. MULTITEMPORADA */}
          <section className="bg-white rounded-3xl border border-gray-200 p-6 shadow-sm space-y-5">
            <h2 className="text-lg font-black text-gray-900 uppercase border-b pb-3">
              📅 Gestión de Temporadas (Multitemporada)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {temporadas.map((t) => (
                <div
                  key={t.id}
                  className={`rounded-2xl border-2 p-4 flex flex-col justify-between gap-3 ${
                    t.activa ? 'border-blue-500 bg-blue-50/40' : 'border-gray-200 bg-gray-50/50'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-black text-base text-gray-900 uppercase">{t.nombre}</span>
                      {t.activa ? (
                        <span className="bg-blue-600 text-white text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full">
                          ★ ACTIVA
                        </span>
                      ) : (
                        <span className="bg-gray-200 text-gray-600 text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full">
                          {t.estado}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-gray-500 font-bold mt-1">Código: {t.codigo}</div>
                    <div className="flex flex-wrap gap-1 mt-2">
                      {(t.categorias || []).map((c: string) => (
                        <span key={c} className="bg-white border border-gray-200 text-[10px] font-bold px-2 py-0.5 rounded">
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                  {!t.activa && (
                    <button
                      type="button"
                      disabled={procesando}
                      onClick={() => activarTemporada(t.codigo)}
                      className="w-full bg-slate-900 hover:bg-black text-white font-black text-xs uppercase py-2 rounded-xl transition-colors"
                    >
                      Activar Temporada {t.codigo}
                    </button>
                  )}
                </div>
              ))}
            </div>

            <form onSubmit={crearTemporada} className="flex flex-col sm:flex-row gap-2 pt-3 border-t border-gray-100">
              <input
                type="text"
                value={nuevoCodTemp}
                onChange={(e) => setNuevoCodTemp(e.target.value)}
                placeholder="Código (ej: 2027-2)"
                className="border border-gray-300 rounded-xl px-3 py-2 text-xs font-bold sm:w-44"
              />
              <input
                type="text"
                value={nuevoNomTemp}
                onChange={(e) => setNuevoNomTemp(e.target.value)}
                placeholder="Nombre (ej: Temporada 2027-2)"
                className="border border-gray-300 rounded-xl px-3 py-2 text-xs font-bold flex-1"
              />
              <button
                type="submit"
                disabled={procesando}
                className="bg-blue-600 hover:bg-blue-700 text-white font-black text-xs uppercase px-5 py-2.5 rounded-xl"
              >
                + Nueva Temporada
              </button>
            </form>
          </section>

          {/* 3. CATÁLOGO NORMALIZADO DE SEDES */}
          <section className="bg-white rounded-3xl border border-gray-200 p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b pb-3">
              <h2 className="text-lg font-black text-gray-900 uppercase">
                📍 Catálogo Oficial de Sedes / Canchas ({sedes.length})
              </h2>
            </div>

            <form onSubmit={crearSede} className="grid grid-cols-1 md:grid-cols-4 gap-2">
              <input
                type="text"
                required
                value={nuevaSedeNombre}
                onChange={(e) => setNuevaSedeNombre(e.target.value)}
                placeholder="Nombre cancha (ej: Napoleón Rodríguez)"
                className="border border-gray-300 rounded-xl px-3 py-2 text-xs font-bold"
              />
              <input
                type="text"
                value={nuevaSedeDir}
                onChange={(e) => setNuevaSedeDir(e.target.value)}
                placeholder="Dirección (opcional)"
                className="border border-gray-300 rounded-xl px-3 py-2 text-xs font-semibold"
              />
              <input
                type="url"
                value={nuevaSedeMaps}
                onChange={(e) => setNuevaSedeMaps(e.target.value)}
                placeholder="Enlace Google Maps (opcional)"
                className="border border-gray-300 rounded-xl px-3 py-2 text-xs font-semibold"
              />
              <button
                type="submit"
                disabled={procesando}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase px-4 py-2 rounded-xl"
              >
                + Agregar Sede
              </button>
            </form>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[340px] overflow-y-auto pr-1">
              {sedes.map((s) => (
                <div
                  key={s.id}
                  className="bg-gray-50 border border-gray-200 rounded-xl px-3.5 py-2.5 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="font-black text-xs text-gray-900 truncate">{s.nombre}</div>
                    {s.maps_url && (
                      <a href={s.maps_url} target="_blank" rel="noreferrer" className="text-[10px] text-blue-600 font-bold underline">
                        Ver Mapa ↗
                      </a>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => eliminarSede(s.id, s.nombre)}
                    className="text-gray-400 hover:text-red-600 text-xs p-1"
                    title="Eliminar sede"
                  >
                    🗑️
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* 4. HISTORIAL DE AUDITORÍA */}
          <section className="bg-white rounded-3xl border border-gray-200 p-6 shadow-sm space-y-4">
            <h2 className="text-lg font-black text-gray-900 uppercase border-b pb-3">
              📜 Historial de Auditoría (Últimos 50 movimientos)
            </h2>
            {logs.length === 0 ? (
              <p className="text-xs text-gray-400 italic">Aún no hay movimientos registrados en el log de auditoría.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-gray-200 text-gray-500 uppercase text-[10px]">
                      <th className="py-2 pr-3">Fecha</th>
                      <th className="py-2 pr-3">Acción</th>
                      <th className="py-2 pr-3">Entidad</th>
                      <th className="py-2">Detalle</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {logs.map((l) => (
                      <tr key={l.id}>
                        <td className="py-2 pr-3 text-gray-500 whitespace-nowrap">
                          {new Date(l.created_at).toLocaleString('es-VE')}
                        </td>
                        <td className="py-2 pr-3 font-black text-blue-700">{l.accion}</td>
                        <td className="py-2 pr-3 font-bold text-gray-700">
                          {l.entidad} {l.entidad_id ? `#${l.entidad_id}` : ''}
                        </td>
                        <td className="py-2 text-gray-500 font-mono text-[10px] max-w-xs truncate">
                          {JSON.stringify(l.detalles || {})}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </main>
  );
}
