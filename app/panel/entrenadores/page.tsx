'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface CuerpoTecnico {
  id: number;
  categoria: string;
  rol: 'asistente_1' | 'asistente_2' | 'delegado';
  nombres: string;
  apellidos: string;
  cedula: string;
  telefono: string;
  correo_electronico: string;
  foto_url?: string | null;
}

interface Entrenador {
  id: number;
  temporada: string;
  nombres: string;
  apellidos: string;
  cedula: string;
  telefono: string;
  correo_electronico: string;
  foto_url?: string | null;
  nombre_escuela: string;
  logo_escuela_url?: string | null;
  logo_escuela_tipo: 'imagen' | 'pdf';
  nombre_sede: string;
  categorias_posibles: string[];
  estado: 'pendiente' | 'aprobado' | 'rechazado';
  auth_user_id?: string | null;
  observaciones_admin?: string | null;
  created_at: string;
  cuerpo_tecnico: CuerpoTecnico[];
}

const ROL_LABELS: Record<string, string> = {
  asistente_1: 'Asistente 1',
  asistente_2: 'Asistente 2',
  delegado: 'Delegado',
};

export default function PanelEntrenadoresPage() {
  const [entrenadores, setEntrenadores] = useState<Entrenador[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorTabla, setErrorTabla] = useState<string | null>(null);
  const [filtroEstado, setFiltroEstado] = useState<'todos' | 'pendiente' | 'aprobado' | 'rechazado'>('todos');
  const [busqueda, setBusqueda] = useState('');
  const [expandidoId, setExpandidoId] = useState<number | null>(null);
  const [procesandoId, setProcesandoId] = useState<number | null>(null);
  const [copiadoEnlace, setCopiadoEnlace] = useState(false);

  const cargarEntrenadores = async () => {
    setCargando(true);
    setErrorTabla(null);
    try {
      const res = await fetch('/api/entrenadores?temporada=2027-1');
      const data = await res.json();
      if (!res.ok) {
        setErrorTabla(data.error || 'Error cargando entrenadores.');
      } else {
        setEntrenadores(data.entrenadores || []);
      }
    } catch (e: any) {
      setErrorTabla(e.message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarEntrenadores();
  }, []);

  const cambiarEstado = async (id: number, nuevoEstado: 'pendiente' | 'aprobado' | 'rechazado') => {
    setProcesandoId(id);
    try {
      const res = await fetch('/api/entrenadores', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, estado: nuevoEstado }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(`Error: ${data.error}`);
      } else {
        if (nuevoEstado === 'aprobado' && data.cuentaCreadaAutomaticamente) {
          const avisoCorreo = data.correoEnviadoEntrenador
            ? 'Se envió un correo automático al entrenador con sus credenciales.'
            : 'Nota: no se pudo enviar el correo automático; comparte estas credenciales directamente.';
          alert(
            `Entrenador aprobado y acceso creado automáticamente.\n\nUsuario: ${data.entrenador?.correo_electronico}\nContraseña inicial (Cédula): ${data.passwordInicial}\n\nAl iniciar sesión, el sistema le pedirá crear su propia contraseña.\n${avisoCorreo}`
          );
        }
        await cargarEntrenadores();
      }
    } finally {
      setProcesandoId(null);
    }
  };

  const crearCuentaEntrenador = async (ent: Entrenador) => {
    const pwd = window.prompt(
      `Crear cuenta de acceso para ${ent.nombres} ${ent.apellidos}\nUsuario (Correo): ${ent.correo_electronico}\n\nIngresa una contraseña temporal (mín. 6 caracteres):`
    );
    if (!pwd) return;
    if (pwd.length < 6) {
      alert('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    setProcesandoId(ent.id);
    try {
      const res = await fetch('/api/entrenadores', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: ent.id, accion: 'crear_cuenta', password: pwd }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(`❌ ${data.error}`);
      } else {
        alert(
          `✅ Cuenta creada con éxito.\n\nCorreo: ${ent.correo_electronico}\nContraseña: ${pwd}\n\nEl entrenador ya quedó marcado como Aprobado.`
        );
        await cargarEntrenadores();
      }
    } finally {
      setProcesandoId(null);
    }
  };

  const eliminarRegistro = async (ent: Entrenador) => {
    if (!window.confirm(`¿Eliminar definitivamente el registro de ${ent.nombres} ${ent.apellidos} (${ent.nombre_escuela})?`)) {
      return;
    }
    setProcesandoId(ent.id);
    try {
      const res = await fetch(`/api/entrenadores?id=${ent.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) {
        alert(`Error: ${data.error}`);
      } else {
        await cargarEntrenadores();
      }
    } finally {
      setProcesandoId(null);
    }
  };

  const copiarEnlacePublico = () => {
    const url = `${window.location.origin}/registro-entrenadores`;
    navigator.clipboard.writeText(url);
    setCopiadoEnlace(true);
    setTimeout(() => setCopiadoEnlace(false), 2500);
  };

  const filtrados = entrenadores.filter((e) => {
    if (filtroEstado !== 'todos' && e.estado !== filtroEstado) return false;
    if (busqueda.trim()) {
      const q = busqueda.toLowerCase();
      const match =
        `${e.nombres} ${e.apellidos}`.toLowerCase().includes(q) ||
        e.nombre_escuela.toLowerCase().includes(q) ||
        e.cedula.toLowerCase().includes(q) ||
        e.nombre_sede.toLowerCase().includes(q) ||
        (e.categorias_posibles || []).some((c) => c.toLowerCase().includes(q));
      if (!match) return false;
    }
    return true;
  });

  const totalPendientes = entrenadores.filter((e) => e.estado === 'pendiente').length;
  const totalAprobados = entrenadores.filter((e) => e.estado === 'aprobado').length;
  const totalConCuenta = entrenadores.filter((e) => Boolean(e.auth_user_id)).length;

  return (
    <main className="container mx-auto py-8 px-4 max-w-6xl">
      {/* Cabecera */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <span className="inline-block bg-libalnna-blue/10 text-libalnna-blue text-xs font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-2">
            Temporada 2027-1 • Administración
          </span>
          <h1 className="text-3xl md:text-4xl text-libalnna-dark uppercase">
            Panel de Entrenadores y Cuerpo Técnico
          </h1>
          <p className="text-gray-500 text-sm font-medium mt-1">
            Revisa las planillas enviadas, aprueba escuelas y genera usuarios y contraseñas de acceso.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={copiarEnlacePublico}
            className="bg-libalnna-blue hover:bg-[#005fa6] text-white font-bold text-xs uppercase px-4 py-2.5 rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            {copiadoEnlace ? '✅ ¡Enlace Copiado!' : '🔗 Copiar Enlace de Registro'}
          </button>
          <Link
            href="/registro-entrenadores"
            target="_blank"
            className="bg-slate-900 hover:bg-black text-white font-black text-xs uppercase px-4 py-2.5 rounded-xl shadow-sm transition-colors"
          >
            📝 Ver Formulario ↗
          </Link>
          <Link
            href="/panel"
            className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-black text-xs uppercase px-4 py-2.5 rounded-xl transition-colors"
          >
            ← Volver al Panel
          </Link>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <div className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
          <div className="text-[11px] font-black text-gray-500 uppercase">Total Registrados</div>
          <div className="text-3xl font-black text-gray-900 mt-1">{entrenadores.length}</div>
        </div>
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 shadow-sm">
          <div className="text-[11px] font-black text-amber-800 uppercase">Pendientes</div>
          <div className="text-3xl font-black text-amber-900 mt-1">{totalPendientes}</div>
        </div>
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 shadow-sm">
          <div className="text-[11px] font-black text-emerald-800 uppercase">Aprobados</div>
          <div className="text-3xl font-black text-emerald-900 mt-1">{totalAprobados}</div>
        </div>
        <div className="bg-blue-50 border border-blue-200 rounded-2xl p-4 shadow-sm">
          <div className="text-[11px] font-black text-blue-800 uppercase">Con Usuario Activo</div>
          <div className="text-3xl font-black text-blue-900 mt-1">{totalConCuenta}</div>
        </div>
      </div>

      {/* Filtros y Buscador */}
      <div className="bg-white border border-gray-200 rounded-2xl p-4 mb-6 flex flex-col md:flex-row gap-3 items-center justify-between shadow-sm">
        <div className="flex flex-wrap gap-1.5">
          {(['todos', 'pendiente', 'aprobado', 'rechazado'] as const).map((est) => (
            <button
              key={est}
              type="button"
              onClick={() => setFiltroEstado(est)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-black uppercase transition-all ${
                filtroEstado === est
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {est}
            </button>
          ))}
        </div>
        <input
          type="text"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar por entrenador, escuela, cédula o categoría..."
          className="w-full md:w-80 border border-gray-300 focus:border-blue-500 rounded-xl px-3.5 py-2 text-xs font-semibold outline-none"
        />
      </div>

      {/* Error si falta ejecutar la migración SQL */}
      {errorTabla && (
        <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-6 mb-6 text-amber-950">
          <h3 className="font-black text-sm uppercase mb-1">⚠️ Falta aplicar la migración SQL en Supabase</h3>
          <p className="text-xs font-medium">
            Ejecuta el archivo <code className="bg-amber-100 px-1.5 py-0.5 rounded font-mono">supabase/migrations/20270101_registro_entrenadores.sql</code> en el SQL Editor de tu proyecto Supabase para crear las tablas <strong>entrenadores</strong> y <strong>cuerpo_tecnico_categoria</strong>.
          </p>
          <p className="text-[11px] text-amber-800 mt-2 font-mono">Detalle: {errorTabla}</p>
        </div>
      )}

      {cargando ? (
        <div className="bg-white rounded-3xl border border-gray-200 p-16 text-center text-gray-400 font-black uppercase animate-pulse">
          Cargando registros de entrenadores...
        </div>
      ) : filtrados.length === 0 ? (
        <div className="bg-white rounded-3xl border border-gray-200 p-16 text-center">
          <p className="text-gray-500 font-bold text-sm">
            No hay entrenadores registrados con los filtros actuales.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtrados.map((ent) => {
            const abierto = expandidoId === ent.id;
            const staffPorCat: Record<string, CuerpoTecnico[]> = {};
            (ent.cuerpo_tecnico || []).forEach((m) => {
              if (!staffPorCat[m.categoria]) staffPorCat[m.categoria] = [];
              staffPorCat[m.categoria].push(m);
            });

            return (
              <div
                key={ent.id}
                className="bg-white rounded-2xl border-2 border-gray-200 shadow-sm overflow-hidden transition-all"
              >
                {/* Resumen principal */}
                <div className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex items-center gap-4 min-w-0">
                    {/* Foto entrenador */}
                    <div className="w-16 h-16 rounded-full bg-gray-100 border-2 border-gray-200 overflow-hidden flex items-center justify-center shrink-0">
                      {ent.foto_url ? (
                        <img src={ent.foto_url} alt={ent.nombres} className="w-full h-full object-cover" />
                      ) : (
                        <span className="text-2xl text-gray-300">👤</span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-black text-base text-gray-900 uppercase">
                          {ent.nombres} {ent.apellidos}
                        </h2>
                        <span
                          className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full ${
                            ent.estado === 'aprobado'
                              ? 'bg-emerald-100 text-emerald-800'
                              : ent.estado === 'rechazado'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-amber-100 text-amber-900'
                          }`}
                        >
                          {ent.estado}
                        </span>
                        {ent.auth_user_id && (
                          <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800">
                            🔑 Usuario Activo
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-black text-blue-700 uppercase mt-0.5">
                        🏫 {ent.nombre_escuela} • 📍 {ent.nombre_sede}
                      </p>
                      <p className="text-xs text-gray-500 font-medium mt-0.5">
                        CI: <strong>{ent.cedula}</strong> • 📞 {ent.telefono} • ✉️ {ent.correo_electronico}
                      </p>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {(ent.categorias_posibles || []).map((c) => (
                          <span
                            key={c}
                            className="bg-slate-100 text-slate-700 text-[10px] font-black uppercase px-2 py-0.5 rounded-md border border-slate-200"
                          >
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Acciones */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setExpandidoId(abierto ? null : ent.id)}
                      className="bg-gray-100 hover:bg-gray-200 text-gray-800 font-black text-xs uppercase px-3.5 py-2 rounded-xl transition-colors"
                    >
                      {abierto ? '▲ Ocultar Detalle' : `▼ Ver Cuerpo Técnico (${ent.cuerpo_tecnico?.length || 0})`}
                    </button>

                    {ent.estado !== 'aprobado' && (
                      <button
                        type="button"
                        disabled={procesandoId === ent.id}
                        onClick={() => cambiarEstado(ent.id, 'aprobado')}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase px-3 py-2 rounded-xl transition-colors"
                      >
                        ✅ Aprobar
                      </button>
                    )}

                    {!ent.auth_user_id && (
                      <button
                        type="button"
                        disabled={procesandoId === ent.id}
                        onClick={() => crearCuentaEntrenador(ent)}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-black text-xs uppercase px-3 py-2 rounded-xl transition-colors"
                      >
                        🔑 Crear Acceso
                      </button>
                    )}

                    {ent.estado !== 'rechazado' && (
                      <button
                        type="button"
                        disabled={procesandoId === ent.id}
                        onClick={() => cambiarEstado(ent.id, 'rechazado')}
                        className="bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-black text-xs uppercase px-3 py-2 rounded-xl transition-colors"
                      >
                        Rechazar
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={procesandoId === ent.id}
                      onClick={() => eliminarRegistro(ent)}
                      title="Eliminar registro"
                      className="bg-white hover:bg-red-50 text-gray-400 hover:text-red-600 border border-gray-200 p-2 rounded-xl transition-colors"
                    >
                      🗑️
                    </button>
                  </div>
                </div>

                {/* Detalle expandido: Logo Escuela + Cuerpo Técnico por Categoría */}
                {abierto && (
                  <div className="bg-gray-50 border-t border-gray-200 p-5 space-y-5">
                    {/* Logo de la Escuela */}
                    <div className="flex items-center gap-4 bg-white border border-gray-200 rounded-2xl p-4">
                      <div className="w-16 h-16 rounded-xl bg-gray-50 border border-gray-200 flex items-center justify-center overflow-hidden p-1 shrink-0">
                        {ent.logo_escuela_url ? (
                          ent.logo_escuela_tipo === 'pdf' ? (
                            <span className="text-2xl">📄</span>
                          ) : (
                            <img src={ent.logo_escuela_url} alt="Logo" className="w-full h-full object-contain" />
                          )
                        ) : (
                          <span className="text-gray-300 text-xl">🛡️</span>
                        )}
                      </div>
                      <div>
                        <div className="text-xs font-black text-gray-900 uppercase">
                          Logotipo de {ent.nombre_escuela}
                        </div>
                        {ent.logo_escuela_url ? (
                          <a
                            href={ent.logo_escuela_url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-block text-xs font-bold text-blue-600 underline mt-1"
                          >
                            Abrir / Descargar {ent.logo_escuela_tipo === 'pdf' ? 'Archivo PDF' : 'Imagen Original'} ↗
                          </a>
                        ) : (
                          <span className="text-xs text-gray-400">Sin logotipo adjunto</span>
                        )}
                      </div>
                    </div>

                    {/* Cuerpo técnico agrupado por categoría */}
                    <div>
                      <h3 className="text-xs font-black text-gray-700 uppercase tracking-wider mb-3">
                        Cuerpo Técnico y Delegados por Categoría
                      </h3>
                      {Object.keys(staffPorCat).length === 0 ? (
                        <p className="text-xs text-gray-500 italic bg-white border border-gray-200 rounded-xl p-4">
                          El entrenador no registró asistentes ni delegados adicionales.
                        </p>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {Object.entries(staffPorCat).map(([cat, miembros]) => (
                            <div key={cat} className="bg-white border border-gray-200 rounded-2xl p-4 shadow-sm">
                              <div className="font-black text-xs uppercase text-blue-700 mb-3 pb-1.5 border-b border-gray-100">
                                🏀 Categoría {cat}
                              </div>
                              <div className="space-y-3">
                                {miembros.map((m) => (
                                  <div key={m.id} className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-gray-100 border border-gray-200 overflow-hidden flex items-center justify-center shrink-0">
                                      {m.foto_url ? (
                                        <img src={m.foto_url} alt={m.nombres} className="w-full h-full object-cover" />
                                      ) : (
                                        <span className="text-sm text-gray-400">👤</span>
                                      )}
                                    </div>
                                    <div className="min-w-0 text-xs">
                                      <div className="flex items-center gap-1.5">
                                        <span className="bg-amber-100 text-amber-900 font-black text-[9px] uppercase px-1.5 py-0.5 rounded">
                                          {ROL_LABELS[m.rol] || m.rol}
                                        </span>
                                        <span className="font-black text-gray-900 uppercase truncate">
                                          {m.nombres} {m.apellidos}
                                        </span>
                                      </div>
                                      <div className="text-[11px] text-gray-500 mt-0.5">
                                        CI: {m.cedula} • {m.telefono} • {m.correo_electronico}
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </main>
  );
}
