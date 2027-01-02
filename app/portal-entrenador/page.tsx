'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/app/supabase';

const CATEGORIAS_2027 = [
  'U9',
  'U11',
  'U13',
  'U15 Masculino',
  'U15 Femenino',
  'U17 Masculino',
  'U17 Femenino',
  'U19 Masculino',
];

type RolStaff = 'asistente_1' | 'asistente_2' | 'delegado';

interface MiembroStaff {
  activo: boolean;
  nombres: string;
  apellidos: string;
  cedula: string;
  telefono: string;
  correo_electronico: string;
  foto_url: string;
}

type StaffPorCategoria = Record<string, Record<RolStaff, MiembroStaff>>;

const miembroVacio = (): MiembroStaff => ({
  activo: false,
  nombres: '',
  apellidos: '',
  cedula: '',
  telefono: '',
  correo_electronico: '',
  foto_url: '',
});

const bloqueCategoriaVacio = (): Record<RolStaff, MiembroStaff> => ({
  asistente_1: miembroVacio(),
  asistente_2: miembroVacio(),
  delegado: miembroVacio(),
});

const ROLES_INFO: { key: RolStaff; titulo: string; badge: string }[] = [
  { key: 'asistente_1', titulo: 'Asistente Técnico 1', badge: 'Asistente 1' },
  { key: 'asistente_2', titulo: 'Asistente Técnico 2', badge: 'Asistente 2' },
  { key: 'delegado', titulo: 'Delegado de Categoría', badge: 'Delegado' },
];

export default function PortalEntrenadorPage() {
  const router = useRouter();
  const [cargando, setCargando] = useState(true);
  const [errorAcceso, setErrorAcceso] = useState<string | null>(null);
  const [token, setToken] = useState<string>('');
  const [entrenador, setEntrenador] = useState<any | null>(null);

  const [categoriasSeleccionadas, setCategoriasSeleccionadas] = useState<string[]>([]);
  const [categoriaActivaTab, setCategoriaActivaTab] = useState<string>('');
  const [staffPorCat, setStaffPorCat] = useState<StaffPorCategoria>({});

  const [subiendoCampo, setSubiendoCampo] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [mensajeOk, setMensajeOk] = useState<string | null>(null);
  const [errorGuardar, setErrorGuardar] = useState<string | null>(null);

  useEffect(() => {
    const iniciar = async () => {
      setCargando(true);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.replace('/login');
        return;
      }
      if (session.user?.user_metadata?.debe_cambiar_password) {
        router.replace('/cambiar-password');
        return;
      }
      setToken(session.access_token);

      const res = await fetch('/api/portal-entrenador', {
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorAcceso(data.error || 'No se pudo cargar tu perfil de entrenador.');
        setCargando(false);
        return;
      }

      const ent = data.entrenador;
      setEntrenador(ent);
      const cats: string[] = Array.isArray(ent.categorias_posibles) ? ent.categorias_posibles : [];
      setCategoriasSeleccionadas(cats);
      setCategoriaActivaTab(cats[0] || '');

      const mapa: StaffPorCategoria = {};
      cats.forEach((c) => {
        mapa[c] = bloqueCategoriaVacio();
      });
      (ent.cuerpo_tecnico || []).forEach((m: any) => {
        if (!mapa[m.categoria]) mapa[m.categoria] = bloqueCategoriaVacio();
        if (['asistente_1', 'asistente_2', 'delegado'].includes(m.rol)) {
          mapa[m.categoria][m.rol as RolStaff] = {
            activo: true,
            nombres: m.nombres || '',
            apellidos: m.apellidos || '',
            cedula: m.cedula || '',
            telefono: m.telefono || '',
            correo_electronico: m.correo_electronico || '',
            foto_url: m.foto_url || '',
          };
        }
      });
      setStaffPorCat(mapa);
      setCargando(false);
    };
    iniciar();
  }, [router]);

  const cerrarSesion = async () => {
    await supabase.auth.signOut();
    document.cookie = 'libalnna_admin=; path=/; max-age=0';
    document.cookie = 'sb-access-token=; path=/; max-age=0';
    window.location.href = '/login';
  };

  const toggleCategoria = (cat: string) => {
    setCategoriasSeleccionadas((prev) => {
      if (prev.includes(cat)) {
        const next = prev.filter((c) => c !== cat);
        if (categoriaActivaTab === cat) setCategoriaActivaTab(next[0] || '');
        return next;
      } else {
        const next = [...prev, cat];
        setStaffPorCat((curr) => (curr[cat] ? curr : { ...curr, [cat]: bloqueCategoriaVacio() }));
        if (!categoriaActivaTab) setCategoriaActivaTab(cat);
        return next;
      }
    });
  };

  const actualizarStaff = (cat: string, rol: RolStaff, campo: keyof MiembroStaff, valor: any) => {
    setStaffPorCat((prev) => ({
      ...prev,
      [cat]: {
        ...(prev[cat] || bloqueCategoriaVacio()),
        [rol]: {
          ...(prev[cat]?.[rol] || miembroVacio()),
          [campo]: valor,
        },
      },
    }));
  };

  const subirFotoStaff = async (file: File, cat: string, rol: RolStaff) => {
    const fieldId = `${cat}_${rol}`;
    setSubiendoCampo(fieldId);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('carpeta', 'cuerpo-tecnico');
      const res = await fetch('/api/entrenadores/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        alert(`Error al subir foto: ${data.error}`);
      } else {
        actualizarStaff(cat, rol, 'foto_url', data.url);
      }
    } finally {
      setSubiendoCampo(null);
    }
  };

  const copiarDesdeCategoria = (origenCat: string, destinoCat: string) => {
    const origen = staffPorCat[origenCat];
    if (!origen) return;
    setStaffPorCat((prev) => ({
      ...prev,
      [destinoCat]: {
        asistente_1: { ...origen.asistente_1 },
        asistente_2: { ...origen.asistente_2 },
        delegado: { ...origen.delegado },
      },
    }));
  };

  const aplicarATodasLasCategorias = (origenCat: string) => {
    const origen = staffPorCat[origenCat];
    if (!origen) return;
    setStaffPorCat((prev) => {
      const next = { ...prev };
      categoriasSeleccionadas.forEach((cat) => {
        next[cat] = {
          asistente_1: { ...origen.asistente_1 },
          asistente_2: { ...origen.asistente_2 },
          delegado: { ...origen.delegado },
        };
      });
      return next;
    });
    alert(`✅ Cuerpo técnico de ${origenCat} aplicado a todas tus categorías.`);
  };

  const categoriasConStaff = categoriasSeleccionadas.filter((cat) => {
    const b = staffPorCat[cat];
    if (!b) return false;
    return (
      (b.asistente_1.activo && b.asistente_1.nombres.trim()) ||
      (b.asistente_2.activo && b.asistente_2.nombres.trim()) ||
      (b.delegado.activo && b.delegado.nombres.trim())
    );
  });

  const guardarCambios = async () => {
    setErrorGuardar(null);
    setMensajeOk(null);

    if (categoriasSeleccionadas.length === 0) {
      setErrorGuardar('Debes seleccionar al menos una categoría.');
      return;
    }

    const cuerpoTecnicoPlano: any[] = [];
    for (const cat of categoriasSeleccionadas) {
      const bloque = staffPorCat[cat];
      if (!bloque) continue;
      for (const { key, titulo } of ROLES_INFO) {
        const m = bloque[key];
        if (m && m.activo) {
          if (!m.nombres.trim() || !m.apellidos.trim() || !m.cedula.trim() || !m.telefono.trim() || !m.correo_electronico.trim()) {
            setCategoriaActivaTab(cat);
            setErrorGuardar(`Completa todos los campos obligatorios de "${titulo}" en ${cat} (o desactívalo).`);
            return;
          }
          cuerpoTecnicoPlano.push({
            categoria: cat,
            rol: key,
            nombres: m.nombres,
            apellidos: m.apellidos,
            cedula: m.cedula,
            telefono: m.telefono,
            correo_electronico: m.correo_electronico,
            foto_url: m.foto_url || null,
          });
        }
      }
    }

    setGuardando(true);
    try {
      const res = await fetch('/api/portal-entrenador', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          categorias_posibles: categoriasSeleccionadas,
          cuerpo_tecnico: cuerpoTecnicoPlano,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorGuardar(data.error || 'No se pudieron guardar los cambios.');
      } else {
        setMensajeOk(`✅ ¡Cuerpo técnico guardado correctamente! (${data.totalGuardados} integrantes registrados).`);
      }
    } catch (err: any) {
      setErrorGuardar(`Error de conexión: ${err.message}`);
    } finally {
      setGuardando(false);
    }
  };

  if (cargando) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <p className="text-lg font-black text-gray-500 uppercase animate-pulse">Cargando Portal del Entrenador...</p>
      </div>
    );
  }

  if (errorAcceso || !entrenador) {
    return (
      <main className="container mx-auto py-16 px-4 max-w-xl text-center">
        <div className="bg-white rounded-3xl border border-red-200 p-8 shadow-sm">
          <div className="text-4xl mb-3">⚠️</div>
          <h1 className="text-xl font-black text-gray-900 uppercase">Acceso Restringido</h1>
          <p className="text-sm text-gray-600 mt-2">{errorAcceso}</p>
          <button
            onClick={cerrarSesion}
            className="mt-6 bg-gray-900 text-white font-black text-xs uppercase px-6 py-3 rounded-xl"
          >
            Cerrar Sesión
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="container mx-auto py-8 px-4 max-w-5xl space-y-6">
      {/* Cabecera del Entrenador */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 rounded-3xl p-6 md:p-8 text-white shadow-xl flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-4">
          <div className="w-20 h-20 rounded-full bg-white/10 border-2 border-amber-400 overflow-hidden flex items-center justify-center shrink-0">
            {entrenador.foto_url ? (
              <img src={entrenador.foto_url} alt={entrenador.nombres} className="w-full h-full object-cover" />
            ) : (
              <span className="text-3xl">👤</span>
            )}
          </div>
          <div>
            <span className="inline-block bg-emerald-500 text-white text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full mb-1">
              ✓ Entrenador Aprobado • Temporada {entrenador.temporada}
            </span>
            <h1 className="text-2xl font-black uppercase leading-tight">
              {entrenador.nombres} {entrenador.apellidos}
            </h1>
            <p className="text-amber-300 text-xs font-black uppercase mt-0.5">
              🏫 {entrenador.nombre_escuela} • 📍 {entrenador.nombre_sede}
            </p>
          </div>
        </div>
        <button
          onClick={cerrarSesion}
          className="bg-red-600 hover:bg-red-700 text-white font-black text-xs uppercase px-5 py-2.5 rounded-xl shadow transition-colors shrink-0"
        >
          Cerrar Sesión
        </button>
      </div>

      {entrenador.estado !== 'aprobado' ? (
        <div className="bg-amber-50 border-2 border-amber-300 rounded-3xl p-8 text-center text-amber-950">
          <h2 className="text-xl font-black uppercase">⏳ Cuenta en Revisión</h2>
          <p className="text-sm font-medium mt-2">
            Tu registro está en estado <strong>{entrenador.estado}</strong>. Podrás registrar tu cuerpo técnico en cuanto la directiva de LIBALNNA apruebe tu perfil.
          </p>
        </div>
      ) : (
        <>
          {mensajeOk && (
            <div className="bg-emerald-50 border-2 border-emerald-300 text-emerald-900 rounded-2xl p-4 text-sm font-bold">
              {mensajeOk}
            </div>
          )}
          {errorGuardar && (
            <div className="bg-red-50 border-2 border-red-300 text-red-900 rounded-2xl p-4 text-sm font-bold">
              ⚠️ {errorGuardar}
            </div>
          )}

          {/* Selector de Posibles Categorías */}
          <section className="bg-white rounded-3xl border border-gray-200 p-6 shadow-sm">
            <h2 className="text-base font-black text-gray-900 uppercase mb-1">
              1. Posibles Categorías de tu Escuela (2027-1)
            </h2>
            <p className="text-xs text-gray-500 font-medium mb-4">
              Marca las categorías donde estimas participar para habilitar su cuerpo técnico.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {CATEGORIAS_2027.map((cat) => {
                const activa = categoriasSeleccionadas.includes(cat);
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleCategoria(cat)}
                    className={`py-2.5 px-3 rounded-xl font-black text-xs uppercase border-2 transition-all ${
                      activa
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                        : 'bg-gray-50 text-gray-600 border-gray-200 hover:border-blue-300'
                    }`}
                  >
                    {activa ? '✓ ' : '+ '}
                    {cat}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Cuerpo Técnico por Categoría */}
          {categoriasSeleccionadas.length > 0 && (
            <section className="bg-white rounded-3xl border border-gray-200 p-6 shadow-sm">
              <h2 className="text-base font-black text-gray-900 uppercase mb-1">
                2. Registro de Cuerpo Técnico y Delegado (Etapa 2)
              </h2>
              <p className="text-xs text-gray-500 font-medium mb-4">
                Registra hasta <strong>2 Asistentes y 1 Delegado</strong> por cada categoría. Si repites personal en varias categorías, usa los botones rápidos de copia.
              </p>

              {/* Tabs por Categoría */}
              <div className="flex flex-wrap gap-2 mb-5">
                {categoriasSeleccionadas.map((cat) => {
                  const countActivos = ROLES_INFO.filter((r) => staffPorCat[cat]?.[r.key]?.activo).length;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategoriaActivaTab(cat)}
                      className={`px-4 py-2 rounded-xl text-xs font-black uppercase border-2 transition-all flex items-center gap-2 ${
                        categoriaActivaTab === cat
                          ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                          : 'bg-white text-gray-700 border-gray-200 hover:border-gray-400'
                      }`}
                    >
                      <span>{cat}</span>
                      {countActivos > 0 && (
                        <span className="bg-emerald-500 text-white text-[10px] px-1.5 rounded-full">
                          {countActivos}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Botones rápidos de copia */}
              {categoriaActivaTab && categoriasSeleccionadas.length > 1 && (
                <div className="mb-5 bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-xs text-amber-950 font-semibold">
                    <span className="font-black uppercase block text-amber-800">⚡ ¿Mismo cuerpo técnico?</span>
                    Copia los datos ya ingresados sin escribirlos de nuevo.
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {categoriasConStaff
                      .filter((c) => c !== categoriaActivaTab)
                      .map((origen) => (
                        <button
                          key={origen}
                          type="button"
                          onClick={() => copiarDesdeCategoria(origen, categoriaActivaTab)}
                          className="bg-white hover:bg-amber-100 border border-amber-300 text-amber-950 font-black text-[11px] px-3 py-2 rounded-xl"
                        >
                          📋 Cargar de {origen}
                        </button>
                      ))}
                    {categoriasConStaff.includes(categoriaActivaTab) && (
                      <button
                        type="button"
                        onClick={() => aplicarATodasLasCategorias(categoriaActivaTab)}
                        className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-[11px] px-3.5 py-2 rounded-xl shadow-sm"
                      >
                        📋 Aplicar {categoriaActivaTab} a TODAS
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Tarjetas de Asistente 1, Asistente 2 y Delegado */}
              {categoriaActivaTab && (
                <div className="space-y-4">
                  {ROLES_INFO.map(({ key, titulo, badge }) => {
                    const miembro = staffPorCat[categoriaActivaTab]?.[key] || miembroVacio();
                    const fieldId = `${categoriaActivaTab}_${key}`;

                    return (
                      <div
                        key={key}
                        className={`rounded-2xl border-2 overflow-hidden ${
                          miembro.activo ? 'border-blue-300 bg-blue-50/20' : 'border-gray-200 bg-gray-50/50'
                        }`}
                      >
                        <div className="px-4 py-3 flex items-center justify-between gap-3 bg-white border-b border-gray-100">
                          <label className="flex items-center gap-3 cursor-pointer flex-1">
                            <input
                              type="checkbox"
                              checked={miembro.activo}
                              onChange={(e) => actualizarStaff(categoriaActivaTab, key, 'activo', e.target.checked)}
                              className="w-4 h-4 accent-blue-600"
                            />
                            <span className="font-black text-sm text-gray-900 uppercase">
                              {titulo} <span className="text-blue-600">({categoriaActivaTab})</span>
                            </span>
                          </label>
                          <span className={`text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full ${
                            miembro.activo ? 'bg-blue-100 text-blue-800' : 'bg-gray-200 text-gray-500'
                          }`}>
                            {miembro.activo ? 'Activo' : 'Opcional'}
                          </span>
                        </div>

                        {miembro.activo && (
                          <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-3.5">
                            <div>
                              <label className="block text-[11px] font-black text-gray-700 uppercase mb-1">Nombres *</label>
                              <input
                                type="text"
                                value={miembro.nombres}
                                onChange={(e) => actualizarStaff(categoriaActivaTab, key, 'nombres', e.target.value)}
                                className="w-full border border-gray-300 rounded-xl p-2 text-sm font-semibold bg-white outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-black text-gray-700 uppercase mb-1">Apellidos *</label>
                              <input
                                type="text"
                                value={miembro.apellidos}
                                onChange={(e) => actualizarStaff(categoriaActivaTab, key, 'apellidos', e.target.value)}
                                className="w-full border border-gray-300 rounded-xl p-2 text-sm font-semibold bg-white outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-black text-gray-700 uppercase mb-1">Cédula de Identidad *</label>
                              <input
                                type="text"
                                value={miembro.cedula}
                                onChange={(e) => actualizarStaff(categoriaActivaTab, key, 'cedula', e.target.value)}
                                className="w-full border border-gray-300 rounded-xl p-2 text-sm font-semibold bg-white uppercase outline-none"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-black text-gray-700 uppercase mb-1">Teléfono *</label>
                              <input
                                type="tel"
                                value={miembro.telefono}
                                onChange={(e) => actualizarStaff(categoriaActivaTab, key, 'telefono', e.target.value)}
                                className="w-full border border-gray-300 rounded-xl p-2 text-sm font-semibold bg-white outline-none"
                              />
                            </div>
                            <div className="md:col-span-2">
                              <label className="block text-[11px] font-black text-gray-700 uppercase mb-1">Correo Electrónico *</label>
                              <input
                                type="email"
                                value={miembro.correo_electronico}
                                onChange={(e) => actualizarStaff(categoriaActivaTab, key, 'correo_electronico', e.target.value)}
                                className="w-full border border-gray-300 rounded-xl p-2 text-sm font-semibold bg-white outline-none"
                              />
                            </div>
                            <div className="md:col-span-2 flex items-center gap-3 bg-white border border-gray-200 rounded-xl p-3">
                              <div className="w-12 h-12 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center overflow-hidden shrink-0">
                                {miembro.foto_url ? (
                                  <img src={miembro.foto_url} alt={badge} className="w-full h-full object-cover" />
                                ) : (
                                  <span className="text-lg text-gray-300">👤</span>
                                )}
                              </div>
                              <div className="flex-1">
                                <label className="block text-[11px] font-black text-gray-700 uppercase mb-1">
                                  Fotografía ({badge})
                                </label>
                                <input
                                  type="file"
                                  accept="image/png,image/jpeg,image/webp"
                                  disabled={subiendoCampo === fieldId}
                                  onChange={async (e) => {
                                    const f = e.target.files?.[0];
                                    if (f) await subirFotoStaff(f, categoriaActivaTab, key);
                                  }}
                                  className="text-xs text-gray-600 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-[11px] file:font-black file:bg-blue-600 file:text-white cursor-pointer"
                                />
                                {subiendoCampo === fieldId && (
                                  <span className="text-[11px] text-blue-600 font-bold ml-2 animate-pulse">Subiendo...</span>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="mt-6 pt-4 border-t border-gray-100 flex justify-end">
                <button
                  type="button"
                  disabled={guardando || Boolean(subiendoCampo)}
                  onClick={guardarCambios}
                  className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white font-black uppercase text-sm px-8 py-4 rounded-2xl shadow-lg transition-all"
                >
                  {guardando ? 'Guardando...' : '💾 Guardar Cuerpo Técnico'}
                </button>
              </div>
            </section>
          )}
        </>
      )}
    </main>
  );
}
