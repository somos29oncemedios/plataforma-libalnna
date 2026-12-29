'use client';

import { useState } from 'react';
import Link from 'next/link';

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

export default function RegistroEntrenadoresPage() {
  // 1. Entrenador Principal
  const [nombres, setNombres] = useState('');
  const [apellidos, setApellidos] = useState('');
  const [cedula, setCedula] = useState('');
  const [telefono, setTelefono] = useState('');
  const [correo, setCorreo] = useState('');
  const [fotoEntrenador, setFotoEntrenador] = useState('');

  // 2. Escuela y Sede
  const [nombreEscuela, setNombreEscuela] = useState('');
  const [nombreSede, setNombreSede] = useState('');
  const [logoEscuelaUrl, setLogoEscuelaUrl] = useState('');
  const [logoEscuelaTipo, setLogoEscuelaTipo] = useState<'imagen' | 'pdf'>('imagen');

  // 3. Posibles Categorías + Cuerpo Técnico
  const [categoriasSeleccionadas, setCategoriasSeleccionadas] = useState<string[]>([]);
  const [categoriaActivaTab, setCategoriaActivaTab] = useState<string>('');
  const [staffPorCat, setStaffPorCat] = useState<StaffPorCategoria>({});

  // Estados de UI
  const [subiendoCampo, setSubiendoCampo] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [registroExitoso, setRegistroExitoso] = useState<any | null>(null);

  const toggleCategoria = (cat: string) => {
    setCategoriasSeleccionadas((prev) => {
      if (prev.includes(cat)) {
        const next = prev.filter((c) => c !== cat);
        if (categoriaActivaTab === cat) {
          setCategoriaActivaTab(next[0] || '');
        }
        return next;
      } else {
        const next = [...prev, cat];
        setStaffPorCat((curr) => (curr[cat] ? curr : { ...curr, [cat]: bloqueCategoriaVacio() }));
        if (!categoriaActivaTab) setCategoriaActivaTab(cat);
        return next;
      }
    });
  };

  const subirArchivo = async (
    file: File,
    carpeta: string,
    campoKey: string,
    permitirPdf = false
  ): Promise<{ url: string; tipo: 'imagen' | 'pdf' } | null> => {
    if (!permitirPdf && file.type === 'application/pdf') {
      alert('Para fotografías de personas solo se permiten imágenes (JPG, PNG o WEBP).');
      return null;
    }
    setSubiendoCampo(campoKey);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('carpeta', carpeta);
      const res = await fetch('/api/entrenadores/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) {
        alert(`Error al subir archivo: ${data.error || 'Intenta nuevamente'}`);
        return null;
      }
      return { url: data.url, tipo: data.tipo };
    } catch (e: any) {
      alert(`Error de conexión al subir archivo: ${e.message}`);
      return null;
    } finally {
      setSubiendoCampo(null);
    }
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

  // Copiar cuerpo técnico desde otra categoría ya llena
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

  // Aplicar el cuerpo técnico de la categoría actual a TODAS las demás seleccionadas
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
    alert(`✅ Cuerpo técnico de ${origenCat} copiado a todas las categorías seleccionadas.`);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (categoriasSeleccionadas.length === 0) {
      setErrorMsg('Debes seleccionar al menos una posible categoría a participar.');
      return;
    }

    // Validar que todo miembro activado tenga los campos obligatorios
    const cuerpoTecnicoPlano: any[] = [];
    for (const cat of categoriasSeleccionadas) {
      const bloque = staffPorCat[cat];
      if (!bloque) continue;
      for (const { key, titulo } of ROLES_INFO) {
        const m = bloque[key];
        if (m && m.activo) {
          if (!m.nombres.trim() || !m.apellidos.trim() || !m.cedula.trim() || !m.telefono.trim() || !m.correo_electronico.trim()) {
            setCategoriaActivaTab(cat);
            setErrorMsg(`Completa todos los datos obligatorios de "${titulo}" en la categoría ${cat} (o desactívalo si no aplica).`);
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

    setEnviando(true);
    try {
      const res = await fetch('/api/entrenadores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          temporada: '2027-1',
          nombres,
          apellidos,
          cedula,
          telefono,
          correo_electronico: correo,
          foto_url: fotoEntrenador || null,
          nombre_escuela: nombreEscuela,
          logo_escuela_url: logoEscuelaUrl || null,
          logo_escuela_tipo: logoEscuelaTipo,
          nombre_sede: nombreSede,
          categorias_posibles: categoriasSeleccionadas,
          cuerpo_tecnico: cuerpoTecnicoPlano,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'No se pudo completar el registro.');
      } else {
        setRegistroExitoso(data);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (err: any) {
      setErrorMsg(`Error de conexión: ${err.message}`);
    } finally {
      setEnviando(false);
    }
  };

  if (registroExitoso) {
    return (
      <main className="container mx-auto py-12 px-4 max-w-2xl">
        <div className="bg-white rounded-3xl border-2 border-emerald-300 shadow-xl p-8 text-center">
          <div className="w-20 h-20 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center text-4xl mx-auto mb-4">
            ✅
          </div>
          <span className="inline-block bg-emerald-100 text-emerald-800 text-xs font-black uppercase px-3 py-1 rounded-full mb-2">
            Registro # {registroExitoso.entrenador?.id} • Temporada 2027-1
          </span>
          <h1 className="text-2xl md:text-3xl font-black text-gray-900 uppercase">
            ¡Planilla Recibida con Éxito!
          </h1>
          <p className="text-gray-600 font-medium text-sm mt-2">
            Gracias, <strong>{nombres} {apellidos}</strong>. El registro de <strong>{nombreEscuela}</strong> y su cuerpo técnico ({registroExitoso.totalCuerpoTecnico} integrantes registrados) ha quedado guardado para revisión administrativa de LIBALNNA.
          </p>
          <div className="mt-6 bg-gray-50 border border-gray-200 rounded-2xl p-4 text-left text-xs space-y-1.5">
            <div><strong>Escuela:</strong> {nombreEscuela}</div>
            <div><strong>Sede:</strong> {nombreSede}</div>
            <div><strong>Posibles categorías:</strong> {categoriasSeleccionadas.join(', ')}</div>
            <div><strong>Correo de contacto:</strong> {correo}</div>
          </div>
          <p className="text-xs text-gray-500 mt-4">
            Una vez aprobada tu solicitud, la directiva de LIBALNNA te hará llegar tu usuario y contraseña de acceso al portal de entrenadores.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/"
              className="bg-gray-900 hover:bg-black text-white font-black text-xs uppercase px-6 py-3 rounded-xl transition-colors"
            >
              Volver al Inicio
            </Link>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="bg-blue-600 hover:bg-blue-700 text-white font-black text-xs uppercase px-6 py-3 rounded-xl transition-colors"
            >
              Registrar Otra Escuela
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="container mx-auto py-8 px-4 max-w-4xl">
      {/* Cabecera */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 rounded-3xl p-6 md:p-8 text-white shadow-xl mb-8">
        <span className="inline-block bg-amber-400 text-slate-950 text-[11px] font-black uppercase tracking-widest px-3 py-1 rounded-full mb-3">
          🏀 Temporada 2027-1 • Censo Oficial
        </span>
        <h1 className="text-2xl md:text-4xl font-black uppercase tracking-tight">
          Registro de Entrenadores y Cuerpo Técnico
        </h1>
        <p className="text-slate-300 text-sm font-medium mt-2 max-w-2xl">
          Completa los datos del entrenador principal, tu escuela, sede y las posibles categorías a participar. Podrás asignar hasta <strong>2 asistentes y 1 delegado</strong> por categoría (o reutilizar el mismo cuerpo técnico con un clic).
        </p>
      </div>

      {errorMsg && (
        <div className="mb-6 bg-red-50 border-2 border-red-300 text-red-900 rounded-2xl p-4 text-sm font-bold flex items-start gap-2">
          <span>⚠️</span>
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* ==================================================== */}
        {/* SECCIÓN 1: DATOS DEL ENTRENADOR PRINCIPAL            */}
        {/* ==================================================== */}
        <section className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 md:p-8">
          <div className="flex items-center gap-3 mb-5 pb-3 border-b border-gray-100">
            <span className="w-8 h-8 rounded-xl bg-blue-600 text-white font-black flex items-center justify-center text-sm">1</span>
            <div>
              <h2 className="text-lg font-black text-gray-900 uppercase">Datos del Entrenador Principal</h2>
              <p className="text-xs text-gray-500 font-medium">Información personal y fotografía oficial.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-black text-gray-700 uppercase mb-1">Nombres *</label>
              <input
                type="text"
                required
                value={nombres}
                onChange={(e) => setNombres(e.target.value)}
                placeholder="Ej: Carlos Eduardo"
                className="w-full border-2 border-gray-200 focus:border-blue-500 rounded-xl p-2.5 text-sm font-semibold outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-black text-gray-700 uppercase mb-1">Apellidos *</label>
              <input
                type="text"
                required
                value={apellidos}
                onChange={(e) => setApellidos(e.target.value)}
                placeholder="Ej: Pérez Rodríguez"
                className="w-full border-2 border-gray-200 focus:border-blue-500 rounded-xl p-2.5 text-sm font-semibold outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-black text-gray-700 uppercase mb-1">Cédula de Identidad *</label>
              <input
                type="text"
                required
                value={cedula}
                onChange={(e) => setCedula(e.target.value)}
                placeholder="Ej: V-18456789"
                className="w-full border-2 border-gray-200 focus:border-blue-500 rounded-xl p-2.5 text-sm font-semibold outline-none uppercase"
              />
            </div>
            <div>
              <label className="block text-xs font-black text-gray-700 uppercase mb-1">Teléfono / WhatsApp *</label>
              <input
                type="tel"
                required
                value={telefono}
                onChange={(e) => setTelefono(e.target.value)}
                placeholder="Ej: 0414-1234567"
                className="w-full border-2 border-gray-200 focus:border-blue-500 rounded-xl p-2.5 text-sm font-semibold outline-none"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-black text-gray-700 uppercase mb-1">Correo Electrónico *</label>
              <input
                type="email"
                required
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                placeholder="Ej: entrenador@correo.com (se usará luego para tu usuario de acceso)"
                className="w-full border-2 border-gray-200 focus:border-blue-500 rounded-xl p-2.5 text-sm font-semibold outline-none"
              />
            </div>

            {/* Fotografía del Entrenador */}
            <div className="md:col-span-2 flex flex-col sm:flex-row items-center gap-4 bg-gray-50 border border-gray-200 rounded-2xl p-4">
              <div className="w-20 h-20 rounded-full bg-white border-2 border-gray-300 flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
                {fotoEntrenador ? (
                  <img src={fotoEntrenador} alt="Foto entrenador" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-2xl text-gray-300">👤</span>
                )}
              </div>
              <div className="flex-1 text-center sm:text-left">
                <label className="block text-xs font-black text-gray-800 uppercase mb-1">
                  Fotografía del Entrenador (JPG, PNG, WEBP)
                </label>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  disabled={subiendoCampo === 'foto_entrenador'}
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    const res = await subirArchivo(f, 'entrenadores', 'foto_entrenador', false);
                    if (res) setFotoEntrenador(res.url);
                  }}
                  className="text-xs font-semibold text-gray-600 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-black file:bg-blue-600 file:text-white hover:file:bg-blue-700 cursor-pointer"
                />
                {subiendoCampo === 'foto_entrenador' && (
                  <p className="text-xs text-blue-600 font-bold mt-1 animate-pulse">Subiendo fotografía...</p>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================== */}
        {/* SECCIÓN 2: DATOS DE LA ESCUELA Y SEDE                */}
        {/* ==================================================== */}
        <section className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 md:p-8">
          <div className="flex items-center gap-3 mb-5 pb-3 border-b border-gray-100">
            <span className="w-8 h-8 rounded-xl bg-blue-600 text-white font-black flex items-center justify-center text-sm">2</span>
            <div>
              <h2 className="text-lg font-black text-gray-900 uppercase">Datos de la Escuela / Club</h2>
              <p className="text-xs text-gray-500 font-medium">Nombre oficial, sede y logotipo (imagen o archivo PDF).</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-black text-gray-700 uppercase mb-1">Nombre de la Escuela *</label>
              <input
                type="text"
                required
                value={nombreEscuela}
                onChange={(e) => setNombreEscuela(e.target.value)}
                placeholder="Ej: E.B. Ruiz Pineda"
                className="w-full border-2 border-gray-200 focus:border-blue-500 rounded-xl p-2.5 text-sm font-semibold outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-black text-gray-700 uppercase mb-1">Nombre de la Sede / Cancha *</label>
              <input
                type="text"
                required
                value={nombreSede}
                onChange={(e) => setNombreSede(e.target.value)}
                placeholder="Ej: Cancha Techada Ruiz Pineda"
                className="w-full border-2 border-gray-200 focus:border-blue-500 rounded-xl p-2.5 text-sm font-semibold outline-none"
              />
            </div>

            {/* Logo de la Escuela (Imagen o PDF) */}
            <div className="md:col-span-2 flex flex-col sm:flex-row items-center gap-4 bg-gray-50 border border-gray-200 rounded-2xl p-4">
              <div className="w-20 h-20 rounded-2xl bg-white border-2 border-gray-300 flex items-center justify-center overflow-hidden shrink-0 shadow-sm p-1">
                {logoEscuelaUrl ? (
                  logoEscuelaTipo === 'pdf' ? (
                    <div className="text-center">
                      <span className="text-2xl block">📄</span>
                      <span className="text-[10px] font-black text-red-600 uppercase">PDF OK</span>
                    </div>
                  ) : (
                    <img src={logoEscuelaUrl} alt="Logo escuela" className="w-full h-full object-contain" />
                  )
                ) : (
                  <span className="text-2xl text-gray-300">🛡️</span>
                )}
              </div>
              <div className="flex-1 text-center sm:text-left">
                <label className="block text-xs font-black text-gray-800 uppercase mb-1">
                  Logotipo de la Escuela (Imagen JPG/PNG/WEBP o Archivo PDF)
                </label>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,application/pdf"
                  disabled={subiendoCampo === 'logo_escuela'}
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    const res = await subirArchivo(f, 'logos-escuelas', 'logo_escuela', true);
                    if (res) {
                      setLogoEscuelaUrl(res.url);
                      setLogoEscuelaTipo(res.tipo);
                    }
                  }}
                  className="text-xs font-semibold text-gray-600 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-black file:bg-slate-900 file:text-white hover:file:bg-black cursor-pointer"
                />
                {subiendoCampo === 'logo_escuela' && (
                  <p className="text-xs text-blue-600 font-bold mt-1 animate-pulse">Subiendo logotipo...</p>
                )}
                {logoEscuelaUrl && logoEscuelaTipo === 'pdf' && (
                  <a href={logoEscuelaUrl} target="_blank" rel="noreferrer" className="inline-block text-xs text-blue-600 font-bold underline mt-1">
                    Ver PDF cargado ↗
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* ==================================================== */}
        {/* SECCIÓN 3: POSIBLES CATEGORÍAS A PARTICIPAR          */}
        {/* ==================================================== */}
        <section className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 md:p-8">
          <div className="flex items-center gap-3 mb-4 pb-3 border-b border-gray-100">
            <span className="w-8 h-8 rounded-xl bg-blue-600 text-white font-black flex items-center justify-center text-sm">3</span>
            <div>
              <h2 className="text-lg font-black text-gray-900 uppercase">Posibles Categorías a Participar</h2>
              <p className="text-xs text-gray-500 font-medium">
                Selecciona las categorías tentativas (no son confirmadas aún, sirven para planificar la temporada y asignar cuerpo técnico).
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {CATEGORIAS_2027.map((cat) => {
              const activa = categoriasSeleccionadas.includes(cat);
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => toggleCategoria(cat)}
                  className={`py-3 px-3 rounded-xl font-black text-xs uppercase border-2 transition-all flex items-center justify-center gap-1.5 ${
                    activa
                      ? 'bg-blue-600 text-white border-blue-600 shadow-md'
                      : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-blue-300'
                  }`}
                >
                  <span>{activa ? '✓' : '+'}</span>
                  <span>{cat}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* ==================================================== */}
        {/* SECCIÓN 4: CUERPO TÉCNICO Y DELEGADO POR CATEGORÍA   */}
        {/* ==================================================== */}
        {categoriasSeleccionadas.length > 0 && (
          <section className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 md:p-8">
            <div className="flex items-center gap-3 mb-5 pb-3 border-b border-gray-100">
              <span className="w-8 h-8 rounded-xl bg-amber-500 text-slate-950 font-black flex items-center justify-center text-sm">4</span>
              <div>
                <h2 className="text-lg font-black text-gray-900 uppercase">
                  Cuerpo Técnico y Delegado por Categoría
                </h2>
                <p className="text-xs text-gray-500 font-medium">
                  Puedes registrar hasta <strong>2 Asistentes y 1 Delegado</strong> por cada categoría. Si es el mismo cuerpo técnico, usa los botones rápidos de copia.
                </p>
              </div>
            </div>

            {/* Pestañas de categorías seleccionadas */}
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
                      <span className="bg-emerald-500 text-white text-[10px] px-1.5 py-0.2 rounded-full">
                        {countActivos}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Herramientas rápidas de reutilización de cuerpo técnico */}
            {categoriaActivaTab && categoriasSeleccionadas.length > 1 && (
              <div className="mb-6 bg-amber-50 border border-amber-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="text-xs text-amber-950 font-semibold">
                  <span className="font-black uppercase block text-amber-800">⚡ ¿Mismo cuerpo técnico?</span>
                  Ahorra tiempo copiando los datos ya cargados en otra categoría.
                </div>
                <div className="flex flex-wrap gap-2">
                  {categoriasConStaff
                    .filter((c) => c !== categoriaActivaTab)
                    .map((origen) => (
                      <button
                        key={origen}
                        type="button"
                        onClick={() => copiarDesdeCategoria(origen, categoriaActivaTab)}
                        className="bg-white hover:bg-amber-100 border border-amber-300 text-amber-950 font-black text-[11px] px-3 py-2 rounded-xl transition-colors"
                      >
                        📋 Cargar de {origen}
                      </button>
                    ))}
                  {categoriasConStaff.includes(categoriaActivaTab) && (
                    <button
                      type="button"
                      onClick={() => aplicarATodasLasCategorias(categoriaActivaTab)}
                      className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-[11px] px-3.5 py-2 rounded-xl shadow-sm transition-colors"
                    >
                      📋 Aplicar {categoriaActivaTab} a TODAS
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Tarjetas de Asistente 1, Asistente 2 y Delegado para la categoría activa */}
            {categoriaActivaTab && (
              <div className="space-y-4">
                {ROLES_INFO.map(({ key, titulo, badge }) => {
                  const miembro = staffPorCat[categoriaActivaTab]?.[key] || miembroVacio();
                  const fieldId = `${categoriaActivaTab}_${key}`;

                  return (
                    <div
                      key={key}
                      className={`rounded-2xl border-2 transition-all overflow-hidden ${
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
                              placeholder={`Nombres del ${badge}`}
                              className="w-full border border-gray-300 focus:border-blue-500 rounded-xl p-2 text-sm font-semibold bg-white outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-black text-gray-700 uppercase mb-1">Apellidos *</label>
                            <input
                              type="text"
                              value={miembro.apellidos}
                              onChange={(e) => actualizarStaff(categoriaActivaTab, key, 'apellidos', e.target.value)}
                              placeholder={`Apellidos del ${badge}`}
                              className="w-full border border-gray-300 focus:border-blue-500 rounded-xl p-2 text-sm font-semibold bg-white outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-black text-gray-700 uppercase mb-1">Cédula de Identidad *</label>
                            <input
                              type="text"
                              value={miembro.cedula}
                              onChange={(e) => actualizarStaff(categoriaActivaTab, key, 'cedula', e.target.value)}
                              placeholder="Ej: V-20123456"
                              className="w-full border border-gray-300 focus:border-blue-500 rounded-xl p-2 text-sm font-semibold bg-white uppercase outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-black text-gray-700 uppercase mb-1">Teléfono *</label>
                            <input
                              type="tel"
                              value={miembro.telefono}
                              onChange={(e) => actualizarStaff(categoriaActivaTab, key, 'telefono', e.target.value)}
                              placeholder="Ej: 0412-9876543"
                              className="w-full border border-gray-300 focus:border-blue-500 rounded-xl p-2 text-sm font-semibold bg-white outline-none"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-[11px] font-black text-gray-700 uppercase mb-1">Correo Electrónico *</label>
                            <input
                              type="email"
                              value={miembro.correo_electronico}
                              onChange={(e) => actualizarStaff(categoriaActivaTab, key, 'correo_electronico', e.target.value)}
                              placeholder="correo@ejemplo.com"
                              className="w-full border border-gray-300 focus:border-blue-500 rounded-xl p-2 text-sm font-semibold bg-white outline-none"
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
                                  if (!f) return;
                                  const res = await subirArchivo(f, 'cuerpo-tecnico', fieldId, false);
                                  if (res) actualizarStaff(categoriaActivaTab, key, 'foto_url', res.url);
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
          </section>
        )}

        {/* Botón de envío */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
          <p className="text-xs text-gray-500 font-medium">
            Al enviar esta planilla confirmas que los datos suministrados son verídicos para la Temporada 2027-1 de LIBALNNA.
          </p>
          <button
            type="submit"
            disabled={enviando || Boolean(subiendoCampo)}
            className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white font-black uppercase tracking-wider text-sm px-8 py-4 rounded-2xl shadow-lg transition-all shrink-0"
          >
            {enviando ? 'Enviando Registro...' : '✅ Enviar Registro Oficial'}
          </button>
        </div>
      </form>
    </main>
  );
}
