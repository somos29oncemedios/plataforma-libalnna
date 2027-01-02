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

  // 3. Posibles Categorías a Participar
  const [categoriasSeleccionadas, setCategoriasSeleccionadas] = useState<string[]>([]);

  // Estados de UI
  const [subiendoCampo, setSubiendoCampo] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [registroExitoso, setRegistroExitoso] = useState<any | null>(null);

  const toggleCategoria = (cat: string) => {
    setCategoriasSeleccionadas((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (categoriasSeleccionadas.length === 0) {
      setErrorMsg('Debes seleccionar al menos una posible categoría a participar.');
      return;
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
          cuerpo_tecnico: [],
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
            Etapa 1 Completada • Registro #{registroExitoso.entrenador?.id}
          </span>
          <h1 className="text-2xl md:text-3xl font-black text-gray-900 uppercase">
            ¡Pre-Registro Recibido!
          </h1>
          <p className="text-gray-600 font-medium text-sm mt-2">
            Gracias, <strong>{nombres} {apellidos}</strong>. Los datos de <strong>{nombreEscuela}</strong> ya fueron enviados a la directiva de LIBALNNA para su validación.
          </p>
          <div className="mt-6 bg-gray-50 border border-gray-200 rounded-2xl p-4 text-left text-xs space-y-1.5">
            <div><strong>Escuela:</strong> {nombreEscuela}</div>
            <div><strong>Sede:</strong> {nombreSede}</div>
            <div><strong>Posibles categorías:</strong> {categoriasSeleccionadas.join(', ')}</div>
            <div><strong>Correo registrado:</strong> {correo}</div>
          </div>
          <div className="mt-5 bg-blue-50 border border-blue-200 rounded-2xl p-4 text-left text-xs text-blue-900 font-medium">
            <strong className="uppercase block text-blue-800 mb-1">📋 ¿Qué sigue ahora? (Etapa 2)</strong>
            Una vez que el administrador apruebe tu registro, recibirás tu <strong>usuario y contraseña</strong> para ingresar al <strong>Portal del Entrenador</strong>, donde podrás registrar tu <strong>cuerpo técnico (hasta 2 asistentes y 1 delegado por categoría)</strong>.
          </div>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/"
              className="bg-gray-900 hover:bg-black text-white font-black text-xs uppercase px-6 py-3 rounded-xl transition-colors"
            >
              Volver al Inicio
            </Link>
            <Link
              href="/login"
              className="bg-blue-600 hover:bg-blue-700 text-white font-black text-xs uppercase px-6 py-3 rounded-xl transition-colors"
            >
              Ir a Iniciar Sesión
            </Link>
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
          🏀 Temporada 2027-1 • Etapa 1: Pre-Registro
        </span>
        <h1 className="text-2xl md:text-4xl font-black uppercase tracking-tight">
          Registro Oficial de Entrenadores
        </h1>
        <p className="text-slate-300 text-sm font-medium mt-2 max-w-2xl">
          Registra tus datos como entrenador principal, tu escuela, sede y posibles categorías. Una vez aprobado por la directiva, recibirás tu usuario y contraseña para cargar tu <strong>cuerpo técnico y delegados</strong> desde el Portal del Entrenador.
        </p>
      </div>

      {errorMsg && (
        <div className="mb-6 bg-red-50 border-2 border-red-300 text-red-900 rounded-2xl p-4 text-sm font-bold flex items-start gap-2">
          <span>⚠️</span>
          <span>{errorMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* SECCIÓN 1: DATOS DEL ENTRENADOR PRINCIPAL */}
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
                placeholder="Ej: entrenador@correo.com (será tu usuario de acceso al ser aprobado)"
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

        {/* SECCIÓN 2: DATOS DE LA ESCUELA Y SEDE */}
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

        {/* SECCIÓN 3: POSIBLES CATEGORÍAS A PARTICIPAR */}
        <section className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 md:p-8">
          <div className="flex items-center gap-3 mb-4 pb-3 border-b border-gray-100">
            <span className="w-8 h-8 rounded-xl bg-blue-600 text-white font-black flex items-center justify-center text-sm">3</span>
            <div>
              <h2 className="text-lg font-black text-gray-900 uppercase">Posibles Categorías a Participar</h2>
              <p className="text-xs text-gray-500 font-medium">
                Selecciona las categorías tentativas (sujetas a confirmación oficial). Al aprobarse tu cuenta podrás asignar tu cuerpo técnico en cada una.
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

        {/* Botón de envío */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white border border-gray-200 rounded-3xl p-6 shadow-sm">
          <p className="text-xs text-gray-500 font-medium">
            Paso 1 de 2: Una vez aprobado por la directiva, te enviaremos acceso para registrar tu cuerpo técnico.
          </p>
          <button
            type="submit"
            disabled={enviando || Boolean(subiendoCampo)}
            className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white font-black uppercase tracking-wider text-sm px-8 py-4 rounded-2xl shadow-lg transition-all shrink-0"
          >
            {enviando ? 'Enviando Pre-Registro...' : '✅ Enviar Pre-Registro'}
          </button>
        </div>
      </form>
    </main>
  );
}
