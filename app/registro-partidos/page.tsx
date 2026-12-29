'use client';

import { useState, useEffect } from 'react';
import { supabase } from '../supabase';

export default function PanelEmparejamientos() {
  const CATEGORIAS = ["U8", "U10", "U12", "U14", "U16 Femenino", "U16 Masculino", "U18", "U20"];
  
  const [categoriaActiva, setCategoriaActiva] = useState("U10");
  const [equipos, setEquipos] = useState<any[]>([]);
  const [partidosTotales, setPartidosTotales] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);

  // Estados para agendar nuevos partidos
  const [borradores, setDrafts] = useState<any>({});
  
  // Estado: Memoria para saber qué emparejamientos tienen la localía invertida
  const [equiposInvertidos, setEquiposInvertidos] = useState<{ [key: string]: boolean }>({});

  // Estados para REPROGRAMAR/EDITAR
  const [partidoEditando, setPartidoEditando] = useState<string | null>(null);
  const [datosEdicion, setDatosEdicion] = useState<{fecha: string, hora: string, lugar: string}>({fecha: '', hora: '', lugar: ''});

  // Estados para RESOLUCIÓN DISCIPLINARIA / SANCIÓN EN MESA
  const [partidoSancion, setPartidoSancion] = useState<any | null>(null);
  const [tipoSancionSeleccionada, setTipoSancionSeleccionada] = useState<'mesa_local' | 'mesa_visitante' | 'forfeit_local' | 'forfeit_visitante' | 'doble_forfeit' | 'normal'>('mesa_local');
  const [motivoSancionTexto, setMotivoSancionTexto] = useState('');

  // Estados para PARTIDO ESPECIAL (Playoffs / Juego Extra) + Catálogo de Sedes
  const [sedesCatalogo, setSedesCatalogo] = useState<string[]>([]);
  const [modalEspecialAbierto, setModalEspecialAbierto] = useState(false);
  const [espCategoria, setEspCategoria] = useState('U10');
  const [espFase, setEspFase] = useState('Cuartos de Final');
  const [espLocalId, setEspLocalId] = useState('');
  const [espVisId, setEspVisId] = useState('');
  const [espFecha, setEspFecha] = useState('');
  const [espHora, setEspHora] = useState('');
  const [espLugar, setEspLugar] = useState('');
  const [espEstado, setEspEstado] = useState<'borrador' | 'programado'>('borrador');
  const [guardandoEspecial, setGuardandoEspecial] = useState(false);

  const cargarDatos = async () => {
    setCargando(true);
    
    // 1. Traemos los equipos y sedes
    const [{ data: eqs }, { data: sds }] = await Promise.all([
      supabase.from('equipos').select('*').order('nombre'),
      supabase.from('sedes').select('nombre').eq('activa', true).order('nombre'),
    ]);
    if (eqs) setEquipos(eqs);
    if (sds) setSedesCatalogo(sds.map((s: any) => s.nombre));

    // 2. Traemos TODOS los partidos y los ordenamos cronológicamente desde la base de datos
    const { data: pts } = await supabase
      .from('partidos')
      .select('*, local:equipos!equipo_local_id(nombre, logo_url), visitante:equipos!equipo_visitante_id(nombre, logo_url)')
      .order('fecha', { ascending: true })
      .order('hora', { ascending: true });
    
    if (pts) setPartidosTotales(pts);

    setCargando(false);
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  // 🏀 UTILIDADES DE FORMATO Y AGRUPACIÓN
  const formatearFecha = (fechaStr: string) => {
    if (!fechaStr || fechaStr === "Fecha por definir") return "Fecha por definir";
    const [year, month, day] = fechaStr.split('-');
    if (!year || !month || !day) return fechaStr;
    const dateObj = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    const diasSemana = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
    const nombreDia = diasSemana[dateObj.getDay()];
    const meses = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio", "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"];
    const nombreMes = meses[parseInt(month, 10) - 1];
    return `${nombreDia}, ${day} de ${nombreMes} de ${year}`;
  };

  const formatearHora = (horaStr: string) => {
    if (!horaStr || horaStr === "Hora por definir") return "Hora por definir";
    let [h, m] = horaStr.split(':');
    if (!h || !m) return horaStr;
    let horaNum = parseInt(h, 10);
    const ampm = horaNum >= 12 ? 'PM' : 'AM';
    horaNum = horaNum % 12 || 12;
    return `${horaNum}:${m} ${ampm}`;
  };

  const agruparPartidos = (listaPartidos: any[]) => {
    return listaPartidos.reduce((acc: any, partido) => {
      const fecha = partido.fecha || "Fecha por definir";
      const sede = partido.lugar || "Sede por definir";
      if (!acc[fecha]) acc[fecha] = {};
      if (!acc[fecha][sede]) acc[fecha][sede] = [];
      acc[fecha][sede].push(partido);
      return acc;
    }, {});
  };

  // 🏀 MÉTRICAS GLOBALES DE LA LIGA
  const globalJugados = partidosTotales.filter(p => p.estado === 'finalizado').length;
  const globalPorJugar = partidosTotales.filter(p => p.estado !== 'finalizado').length;
  const globalTotal = partidosTotales.length;
  const globalBorradores = partidosTotales.filter(p => p.estado === 'borrador').length;
  
  let globalPorAgendar = 0;
  CATEGORIAS.forEach(cat => {
    const equiposCat = equipos.filter(e => {
      if (Array.isArray(e.categorias)) return e.categorias.includes(cat);
      return e.categoria === cat;
    });
    const isDoble = cat === "U16 Femenino" || cat === "U16 Masculino";
    const maxPermitido = isDoble ? 2 : 1;
    const partidosCat = partidosTotales.filter(p => p.categoria === cat);
    
    for (let i = 0; i < equiposCat.length; i++) {
      for (let j = i + 1; j < equiposCat.length; j++) {
        const idA = equiposCat[i].id;
        const idB = equiposCat[j].id;
        const existentes = partidosCat.filter(p => 
          (p.equipo_local_id === idA && p.equipo_visitante_id === idB) ||
          (p.equipo_local_id === idB && p.equipo_visitante_id === idA)
        ).length;
        
        const faltantes = Math.max(0, maxPermitido - existentes);
        globalPorAgendar += faltantes;
      }
    }
  });

  // 🏀 MOTOR DE GENERACIÓN POR CATEGORÍA ACTIVA
  const equiposCategoria = categoriaActiva === "Todas" ? [] : equipos.filter(e => {
    if (Array.isArray(e.categorias)) return e.categorias.includes(categoriaActiva);
    return e.categoria === categoriaActiva;
  });

  const isDobleRonda = categoriaActiva === "U16 Femenino" || categoriaActiva === "U16 Masculino";
  
  const partidosCategoria = categoriaActiva === "Todas" 
    ? partidosTotales 
    : partidosTotales.filter(p => p.categoria === categoriaActiva);

  const programados = partidosCategoria.filter(p => p.estado !== 'finalizado');
  const jugados = partidosCategoria.filter(p => p.estado === 'finalizado');

  const programadosAgrupados = agruparPartidos(programados);
  const jugadosAgrupados = agruparPartidos(jugados);

  const pendientes: any[] = [];
  if (categoriaActiva !== "Todas") {
    const maxPermitido = isDobleRonda ? 2 : 1;

    for (let i = 0; i < equiposCategoria.length; i++) {
      for (let j = i + 1; j < equiposCategoria.length; j++) {
        const eqA = equiposCategoria[i];
        const eqB = equiposCategoria[j];

        // Partidos existentes entre eqA y eqB en esta categoría (cualquier estado: borrador, programado, finalizado)
        const partidosPar = partidosCategoria.filter(p =>
          (p.equipo_local_id === eqA.id && p.equipo_visitante_id === eqB.id) ||
          (p.equipo_local_id === eqB.id && p.equipo_visitante_id === eqA.id)
        );

        const existentes = partidosPar.length;

        if (isDobleRonda) {
          if (existentes === 0) {
            // Faltan ambos juegos (Ida y Vuelta)
            pendientes.push({
              id: `${eqA.id}-${eqB.id}-j1`,
              local: eqA,
              visitante: eqB,
              etiqueta: "Juego 1 de 2"
            });
            pendientes.push({
              id: `${eqB.id}-${eqA.id}-j2`,
              local: eqB,
              visitante: eqA,
              etiqueta: "Juego 2 de 2"
            });
          } else if (existentes === 1) {
            // Ya se jugó o agendó 1 partido. Falta el 2do juego.
            const partido1 = partidosPar[0];
            // Si en el partido 1 eqA fue local, sugerimos que en el partido 2 eqB sea local
            const eqLocalSugerido = partido1.equipo_local_id === eqA.id ? eqB : eqA;
            const eqVisitaSugerido = partido1.equipo_local_id === eqA.id ? eqA : eqB;

            pendientes.push({
              id: `${eqLocalSugerido.id}-${eqVisitaSugerido.id}-j2`,
              local: eqLocalSugerido,
              visitante: eqVisitaSugerido,
              etiqueta: "Juego 2 de 2 (Vuelta)"
            });
          }
          // Si existentes >= 2, no se genera ningún cruce adicional porque ya se cumplió el límite de 2 encuentros
        } else {
          // Ronda simple: máximo 1 juego
          if (existentes === 0) {
            pendientes.push({
              id: `${eqA.id}-${eqB.id}`,
              local: eqA,
              visitante: eqB,
              etiqueta: "Juego Único"
            });
          }
        }
      }
    }
  }

  // 🏀 FUNCIONES DE ACCIÓN: NUEVOS PARTIDOS
  const actualizarBorrador = (id: string, campo: string, valor: string) => {
    setDrafts((prev: any) => ({
      ...prev,
      [id]: {
        ...prev[id],
        [campo]: valor
      }
    }));
  };

  const invertirLocalia = (id: string) => {
    setEquiposInvertidos(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const agendarPartido = async (emparejamiento: any) => {
    const draft = borradores[emparejamiento.id];
    
    if (!draft || !draft.fecha || !draft.hora || !draft.lugar) {
      alert("⚠️ Falta técnica: Debes asignar Fecha, Hora y Lugar antes de agendar.");
      return;
    }

    const isInvertido = equiposInvertidos[emparejamiento.id];
    const equipoLocalDefinitivo = isInvertido ? emparejamiento.visitante : emparejamiento.local;
    const equipoVisitanteDefinitivo = isInvertido ? emparejamiento.local : emparejamiento.visitante;

    // 🔒 VALIDACIÓN ESTRICTA DE CRUCES
    const isDoble = categoriaActiva === "U16 Femenino" || categoriaActiva === "U16 Masculino";
    const maxPermitido = isDoble ? 2 : 1;

    // 1. Verificación en memoria (partidos ya cargados)
    const partidosExistentes = partidosTotales.filter(p =>
      p.categoria === categoriaActiva &&
      ((p.equipo_local_id === equipoLocalDefinitivo.id && p.equipo_visitante_id === equipoVisitanteDefinitivo.id) ||
       (p.equipo_local_id === equipoVisitanteDefinitivo.id && p.equipo_visitante_id === equipoLocalDefinitivo.id))
    );

    if (partidosExistentes.length >= maxPermitido) {
      alert(`⚠️ Límite de cruces alcanzado: En ${categoriaActiva} solo se permiten ${maxPermitido} juego(s) entre ${equipoLocalDefinitivo.nombre} y ${equipoVisitanteDefinitivo.nombre}. Ya existen ${partidosExistentes.length} juego(s) en el sistema.`);
      return;
    }

    // 2. Verificación en tiempo real contra Supabase (evita condiciones de carrera o desincronización)
    const { data: crucesEnBd, error: errorCheck } = await supabase
      .from('partidos')
      .select('id')
      .eq('categoria', categoriaActiva)
      .or(`and(equipo_local_id.eq.${equipoLocalDefinitivo.id},equipo_visitante_id.eq.${equipoVisitanteDefinitivo.id}),and(equipo_local_id.eq.${equipoVisitanteDefinitivo.id},equipo_visitante_id.eq.${equipoLocalDefinitivo.id})`);

    if (!errorCheck && crucesEnBd && crucesEnBd.length >= maxPermitido) {
      alert(`⚠️ Límite de cruces alcanzado en base de datos: Ya existen ${crucesEnBd.length} juego(s) entre estos equipos en ${categoriaActiva}. El formato solo permite ${maxPermitido}.`);
      cargarDatos();
      return;
    }

    const confirmar = window.confirm(`¿Agendar ${equipoLocalDefinitivo.nombre} (Local) vs ${equipoVisitanteDefinitivo.nombre} (Visita) para el ${draft.fecha}?`);
    if (!confirmar) return;

    const nuevoPartido = {
      equipo_local_id: equipoLocalDefinitivo.id,
      equipo_visitante_id: equipoVisitanteDefinitivo.id,
      categoria: categoriaActiva,
      fecha: draft.fecha,
      hora: draft.hora,
      lugar: draft.lugar,
      estado: 'borrador',
      fase_torneo: 'Temporada Regular',
      puntos_local: 0,
      puntos_visitante: 0
    };

    const { error } = await supabase.from('partidos').insert([nuevoPartido]);

    if (error) {
      alert(`❌ Error técnico: ${error.message}`);
    } else {
      alert("✅ ¡Partido agendado en borrador con éxito!");
      setDrafts((prev: any) => {
        const nuevos = { ...prev };
        delete nuevos[emparejamiento.id];
        return nuevos;
      });
      setEquiposInvertidos((prev: any) => {
        const nuevos = { ...prev };
        delete nuevos[emparejamiento.id];
        return nuevos;
      });
      cargarDatos();
    }
  };

  const publicarCalendario = async () => {
    const confirmar = window.confirm("¿Estás seguro de que deseas PUBLICAR todo el calendario? Los partidos en borrador pasarán a estar programados públicamente y se enviarán correos a los clubes involucrados.");
    if (!confirmar) return;

    // 1. Obtener los borradores ANTES de actualizarlos, para poder enviarles el correo a los clubes correctos
    // Necesitamos hacer JOIN con equipos para traer los correos
    const { data: borradoresData, error: fetchError } = await supabase
      .from('partidos')
      .select(`
        *,
        equipo_local:equipos!equipo_local_id(nombre, correo_electronico, logo_url),
        equipo_visitante:equipos!equipo_visitante_id(nombre, correo_electronico, logo_url)
      `)
      .eq('estado', 'borrador');

    if (fetchError) {
      alert(`❌ Error al recuperar borradores: ${fetchError.message}`);
      return;
    }

    // 2. Actualizar el estado en la base de datos a "programado"
    const { error: updateError } = await supabase
      .from('partidos')
      .update({ estado: 'programado' })
      .eq('estado', 'borrador');

    if (updateError) {
      alert(`❌ Error al publicar: ${updateError.message}`);
      return;
    }

    // 3. Si todo salió bien y había partidos, disparar los correos
    if (borradoresData && borradoresData.length > 0) {
      try {
        const response = await fetch('/api/notificar-partidos', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ partidos: borradoresData }),
        });
        
        const responseData = await response.json();
        
        if (!response.ok) {
          alert(`⚠️ Alerta de Correos: La API respondió con error ${response.status}: ${JSON.stringify(responseData)}`);
        } else {
          alert("✅ ¡Calendario Oficial Publicado con éxito! Se han enviado notificaciones por correo a los clubes.");
        }
      } catch (err: any) {
        alert(`❌ Error técnico crítico al conectar con la API de correos: ${err.message}`);
        console.error("Error técnico al enviar correos:", err);
      }
    } else {
      alert("✅ ¡Calendario Oficial Publicado con éxito! (No había partidos para notificar).");
    }

    cargarDatos();
  };

  const publicarPartidoIndividual = async (partidoId: number) => {
    const confirmar = window.confirm("¿Estás seguro de que deseas PUBLICAR este partido? Pasará a estar programado públicamente y se enviará un correo a los clubes involucrados.");
    if (!confirmar) return;

    // 1. Obtener los datos del partido con los correos de los equipos
    const { data: partidoData, error: fetchError } = await supabase
      .from('partidos')
      .select(`
        *,
        equipo_local:equipos!equipo_local_id(nombre, correo_electronico, logo_url),
        equipo_visitante:equipos!equipo_visitante_id(nombre, correo_electronico, logo_url)
      `)
      .eq('id', partidoId)
      .single();

    if (fetchError) {
      alert(`❌ Error al recuperar el partido: ${fetchError.message}`);
      return;
    }

    // 2. Actualizar el estado en la base de datos a "programado"
    const { error: updateError } = await supabase
      .from('partidos')
      .update({ estado: 'programado' })
      .eq('id', partidoId);

    if (updateError) {
      alert(`❌ Error al publicar: ${updateError.message}`);
      return;
    }

    // 3. Si todo salió bien, disparar el correo individualmente
    if (partidoData) {
      try {
        const response = await fetch('/api/notificar-partidos', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ partidos: [partidoData] }),
        });
        
        const responseData = await response.json();
        
        if (!response.ok) {
          alert(`⚠️ Alerta de Correos: La API respondió con error ${response.status}: ${JSON.stringify(responseData)}`);
        } else {
          alert("✅ ¡Partido Publicado con éxito! Se han enviado notificaciones por correo a los clubes.");
        }
      } catch (err: any) {
        alert(`❌ Error técnico crítico al conectar con la API de correos: ${err.message}`);
        console.error("Error técnico al enviar correos:", err);
      }
    }

    cargarDatos();
  };

  // 🏀 FUNCIONES DE ACCIÓN: EDITAR Y ELIMINAR PARTIDOS EXISTENTES
  const iniciarEdicion = (partido: any) => {
    setPartidoEditando(partido.id);
    setDatosEdicion({
      fecha: partido.fecha || '',
      hora: partido.hora || '',
      lugar: partido.lugar || ''
    });
  };

  const cancelarEdicion = () => {
    setPartidoEditando(null);
    setDatosEdicion({fecha: '', hora: '', lugar: ''});
  };

  const guardarEdicion = async (id: string) => {
    if (!datosEdicion.fecha || !datosEdicion.hora || !datosEdicion.lugar) {
      alert("⚠️ Debes completar la fecha, la hora y la sede.");
      return;
    }

    const { error } = await supabase
      .from('partidos')
      .update({
        fecha: datosEdicion.fecha,
        hora: datosEdicion.hora,
        lugar: datosEdicion.lugar
      })
      .eq('id', id);

    if (error) {
      alert(`❌ Error al reprogramar el partido: ${error.message}`);
    } else {
      alert("✅ Partido actualizado y reprogramado correctamente.");
      setPartidoEditando(null);
      cargarDatos();
    }
  };

  const eliminarPartido = async (id: string) => {
    const confirmar = window.confirm("⚠️ ¿Estás seguro de que deseas ELIMINAR este partido? Volverá a la lista de pendientes por agendar.");
    if (!confirmar) return;

    const { error } = await supabase.from('partidos').delete().eq('id', id);

    if (error) {
      alert(`❌ Error al eliminar el partido: ${error.message}`);
    } else {
      alert("🗑️ Partido eliminado correctamente.");
      cargarDatos();
    }
  };

  const abrirModalSancion = (partido: any) => {
    setPartidoSancion(partido);
    const tipoActual = partido.tipo_cierre || 'mesa_local';
    setTipoSancionSeleccionada(tipoActual === 'normal' ? 'mesa_local' : tipoActual);
    setMotivoSancionTexto(partido.motivo_sancion || '');
  };

  const aplicarSancion = async () => {
    if (!partidoSancion) return;

    let pL = partidoSancion.puntos_local || 0;
    let pV = partidoSancion.puntos_visitante || 0;

    if (tipoSancionSeleccionada === 'mesa_local' || tipoSancionSeleccionada === 'forfeit_local') {
      pL = 0;
      pV = 20;
    } else if (tipoSancionSeleccionada === 'mesa_visitante' || tipoSancionSeleccionada === 'forfeit_visitante') {
      pL = 20;
      pV = 0;
    } else if (tipoSancionSeleccionada === 'doble_forfeit') {
      pL = 0;
      pV = 0;
    }

    const payload: any = {
      puntos_local: pL,
      puntos_visitante: pV,
      score_manual_local: pL,
      score_manual_visitante: pV,
      tipo_cierre: tipoSancionSeleccionada,
      motivo_sancion: motivoSancionTexto.trim()
    };

    let { error } = await supabase.from('partidos').update(payload).eq('id', partidoSancion.id);

    if (error && error.message && error.message.includes('column')) {
      delete payload.tipo_cierre;
      delete payload.motivo_sancion;
      const res = await supabase.from('partidos').update(payload).eq('id', partidoSancion.id);
      error = res.error;
    }

    if (error) {
      alert(`❌ Error al aplicar resolución: ${error.message}`);
    } else {
      alert("✅ ¡Resolución disciplinaria aplicada correctamente!");
      setPartidoSancion(null);
      cargarDatos();
    }
  };

  const crearPartidoEspecial = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuardandoEspecial(true);
    try {
      const res = await fetch('/api/admin/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tipo: 'crear_partido_especial',
          categoria: espCategoria,
          fase_torneo: espFase,
          equipo_local_id: espLocalId,
          equipo_visitante_id: espVisId,
          fecha: espFecha,
          hora: espHora || '00:00:00',
          lugar: espLugar || 'Por definir',
          estado: espEstado,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(`❌ ${data.error}`);
      } else {
        alert(`✅ Partido de ${espFase} creado con éxito.`);
        setModalEspecialAbierto(false);
        setEspLocalId('');
        setEspVisId('');
        cargarDatos();
      }
    } finally {
      setGuardandoEspecial(false);
    }
  };

  const copiarJornadaWhatsApp = () => {
    const pendientes = partidosCategoria.filter((p) => p.estado === 'programado');
    if (pendientes.length === 0) {
      alert('No hay partidos programados en esta categoría para compartir.');
      return;
    }
    const lineas = [
      `🏀 *LIBALNNA — JORNADA ${categoriaActiva.toUpperCase()}*`,
      '',
      ...pendientes.map(
        (p) =>
          `📅 ${p.fecha} • ⏱️ ${formatearHora(p.hora)} • 📍 ${p.lugar || 'Por definir'}\n   *${p.local?.nombre}* vs *${p.visitante?.nombre}*${p.fase_torneo && p.fase_torneo !== 'Temporada Regular' ? ` (${p.fase_torneo})` : ''}`
      ),
    ];
    navigator.clipboard.writeText(lineas.join('\n'));
    alert(`✅ Jornada de ${categoriaActiva} (${pendientes.length} partidos) copiada para WhatsApp.`);
  };

  return (
    <main className="container mx-auto px-4 py-12 max-w-6xl">
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <div className="text-center md:text-left">
          <h1 className="text-3xl md:text-4xl font-black text-gray-900 uppercase tracking-tight">
            Generador de Temporada Regular
          </h1>
          <p className="text-gray-500 font-bold mt-2">
            Programa los cruces automáticos, playoffs y juegos extra de la liga.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={() => {
              setEspCategoria(categoriaActiva === 'Todas' ? 'U10' : categoriaActiva);
              setModalEspecialAbierto(true);
            }}
            className="inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-500 text-slate-950 font-black px-4 py-3 rounded-xl shadow-md text-xs uppercase transition-colors"
          >
            🏆 Crear Playoffs / Extra
          </button>
          <button
            type="button"
            onClick={copiarJornadaWhatsApp}
            className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black px-4 py-3 rounded-xl shadow-md text-xs uppercase transition-colors"
          >
            📲 Copiar WhatsApp
          </button>
          <a 
            href="/registro-partidos/generador" 
            className="inline-flex items-center gap-2 bg-gradient-to-r from-pink-500 to-orange-500 hover:from-pink-600 hover:to-orange-600 text-white font-black px-5 py-3 rounded-xl shadow-lg text-xs uppercase transition-transform hover:scale-105"
          >
            📸 Gráficas IG
          </a>
        </div>
      </div>

      {/* MODAL: CREAR PARTIDO ESPECIAL (PLAYOFFS / JUEGO EXTRA) */}
      {modalEspecialAbierto && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-gray-200">
            <div className="flex justify-between items-center border-b pb-3 mb-4">
              <h2 className="text-lg font-black text-gray-900 uppercase">🏆 Crear Partido de Playoffs / Extra</h2>
              <button type="button" onClick={() => setModalEspecialAbierto(false)} className="text-gray-400 hover:text-gray-700 font-black">✕</button>
            </div>
            <form onSubmit={crearPartidoEspecial} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-black text-gray-700 uppercase mb-1">Categoría</label>
                  <select value={espCategoria} onChange={(e) => setEspCategoria(e.target.value)} className="w-full border border-gray-300 rounded-xl p-2 text-xs font-bold">
                    {CATEGORIAS.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-black text-gray-700 uppercase mb-1">Fase</label>
                  <select value={espFase} onChange={(e) => setEspFase(e.target.value)} className="w-full border border-gray-300 rounded-xl p-2 text-xs font-bold">
                    <option value="Cuartos de Final">Cuartos de Final</option>
                    <option value="Semifinal">Semifinal</option>
                    <option value="Tercer Lugar">Tercer Lugar</option>
                    <option value="Final">Final</option>
                    <option value="Juego Extra">Juego Extra</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-black text-gray-700 uppercase mb-1">Local *</label>
                  <select required value={espLocalId} onChange={(e) => setEspLocalId(e.target.value)} className="w-full border border-gray-300 rounded-xl p-2 text-xs font-bold">
                    <option value="">Seleccionar...</option>
                    {equipos.filter((eq) => Array.isArray(eq.categorias) && eq.categorias.includes(espCategoria)).map((eq) => (
                      <option key={eq.id} value={eq.id}>{eq.nombre}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-black text-gray-700 uppercase mb-1">Visitante *</label>
                  <select required value={espVisId} onChange={(e) => setEspVisId(e.target.value)} className="w-full border border-gray-300 rounded-xl p-2 text-xs font-bold">
                    <option value="">Seleccionar...</option>
                    {equipos.filter((eq) => Array.isArray(eq.categorias) && eq.categorias.includes(espCategoria)).map((eq) => (
                      <option key={eq.id} value={eq.id}>{eq.nombre}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] font-black text-gray-700 uppercase mb-1">Fecha *</label>
                  <input type="date" required value={espFecha} onChange={(e) => setEspFecha(e.target.value)} className="w-full border border-gray-300 rounded-xl p-2 text-xs font-bold" />
                </div>
                <div>
                  <label className="block text-[11px] font-black text-gray-700 uppercase mb-1">Hora</label>
                  <input type="time" value={espHora} onChange={(e) => setEspHora(e.target.value)} className="w-full border border-gray-300 rounded-xl p-2 text-xs font-bold" />
                </div>
                <div>
                  <label className="block text-[11px] font-black text-gray-700 uppercase mb-1">Estado</label>
                  <select value={espEstado} onChange={(e) => setEspEstado(e.target.value as any)} className="w-full border border-gray-300 rounded-xl p-2 text-xs font-bold">
                    <option value="borrador">Borrador</option>
                    <option value="programado">Programado</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[11px] font-black text-gray-700 uppercase mb-1">Sede / Cancha</label>
                <input
                  type="text"
                  list="datalist-sedes-libalnna"
                  value={espLugar}
                  onChange={(e) => setEspLugar(e.target.value)}
                  placeholder="Selecciona o escribe la cancha..."
                  className="w-full border border-gray-300 rounded-xl p-2 text-xs font-bold"
                />
                <datalist id="datalist-sedes-libalnna">
                  {sedesCatalogo.map((s) => <option key={s} value={s} />)}
                </datalist>
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t">
                <button type="button" onClick={() => setModalEspecialAbierto(false)} className="px-4 py-2 rounded-xl bg-gray-100 text-gray-700 font-black text-xs uppercase">Cancelar</button>
                <button type="submit" disabled={guardandoEspecial} className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs uppercase">
                  {guardandoEspecial ? 'Guardando...' : 'Crear Partido'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PANEL GLOBAL DE LA LIGA */}
      <div className="bg-gray-900 rounded-2xl p-6 mb-8 shadow-lg text-white">
        <div className="flex justify-between items-center mb-4 border-b border-gray-700 pb-2">
          <h2 className="text-sm font-bold text-gray-400 uppercase tracking-widest">
            Visión Global de la Liga (Todas las Categorías)
          </h2>
          {globalBorradores > 0 && (
            <button 
              onClick={publicarCalendario}
              className="bg-green-600 hover:bg-green-700 text-white font-black px-4 py-2 rounded-lg text-xs uppercase tracking-wide shadow-md transition-colors animate-pulse"
            >
              Publicar Calendario ({globalBorradores} Borradores)
            </button>
          )}
        </div>
        
        <div className="flex flex-wrap md:flex-nowrap gap-y-6 justify-around items-center">

          
          <div className="flex flex-col items-center w-1/2 md:w-1/4 border-r border-gray-700">
            <span className="text-yellow-400 font-bold text-[9px] md:text-[10px] uppercase tracking-widest mb-1 px-2 text-center">Faltan por Agendar</span>
            <span className="text-3xl md:text-4xl font-black text-yellow-500">{globalPorAgendar}</span>
          </div>

          <div className="flex flex-col items-center w-1/2 md:w-1/4 md:border-r border-gray-700">
            <span className="text-gray-400 font-bold text-[9px] md:text-[10px] uppercase tracking-widest mb-1 px-2 text-center">Partidos Agendados</span>
            <span className="text-3xl md:text-4xl font-black text-white">{globalTotal}</span>
          </div>

          <div className="flex flex-col items-center w-1/2 md:w-1/4 border-r border-gray-700">
            <span className="text-blue-400 font-bold text-[9px] md:text-[10px] uppercase tracking-widest mb-1 px-2 text-center">Faltan por Jugar</span>
            <span className="text-3xl md:text-4xl font-black text-blue-500">{globalPorJugar}</span>
          </div>

          <div className="flex flex-col items-center w-1/2 md:w-1/4">
            <span className="text-green-400 font-bold text-[9px] md:text-[10px] uppercase tracking-widest mb-1 px-2 text-center">Ya Disputados</span>
            <span className="text-3xl md:text-4xl font-black text-green-500">{globalJugados}</span>
          </div>

        </div>
      </div>

      {/* Selector de Categorías */}
      <div className="flex overflow-x-auto gap-2 mb-6 pb-2 justify-center scrollbar-hide">
        {["Todas", ...CATEGORIAS].map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoriaActiva(cat)}
            className={`px-6 py-2 rounded-full font-black text-sm uppercase tracking-wider transition-all whitespace-nowrap ${
              categoriaActiva === cat
                ? "bg-blue-600 text-white shadow-md scale-105"
                : "bg-white text-gray-500 hover:bg-gray-100 hover:text-gray-900 border border-gray-200"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* REPORTE DE FORMATO DE LA CATEGORÍA */}
      {categoriaActiva !== "Todas" && (
        <div className="text-center mb-8">
          <span className={`px-4 py-1.5 rounded-full text-xs font-black tracking-widest uppercase border ${
            isDobleRonda ? 'bg-purple-100 text-purple-800 border-purple-200' : 'bg-gray-100 text-gray-800 border-gray-200'
          }`}>
            {isDobleRonda ? '🔁 Formato: Ida y Vuelta (Doble Ronda)' : '▶️ Formato: Todos contra Todos (Ronda Simple)'}
          </span>
        </div>
      )}

      {cargando ? (
        <div className="text-center py-20 font-bold text-gray-500">Calculando matriz de enfrentamientos...</div>
      ) : categoriaActiva !== "Todas" && equiposCategoria.length < 2 ? (
        <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-xl text-center font-bold">
          ⚠️ No hay suficientes equipos registrados en la categoría {categoriaActiva} para generar una temporada.
        </div>
      ) : (
        <div className="flex flex-col gap-10">
          
          {/* 📊 PANEL DE MÉTRICAS (CATEGORÍA ACTIVA) */}
          <div className={`grid grid-cols-1 ${categoriaActiva === "Todas" ? "md:grid-cols-2" : "md:grid-cols-3"} gap-4`}>
            {categoriaActiva !== "Todas" && (
              <div className="bg-yellow-50 border-2 border-yellow-200 rounded-2xl p-4 flex flex-col items-center justify-center shadow-sm">
                <span className="text-yellow-800 font-black text-[10px] uppercase tracking-widest">Faltan por Agendar</span>
                <span className="text-4xl font-black text-yellow-600">{pendientes.length}</span>
              </div>
            )}
            <div className="bg-blue-50 border-2 border-blue-200 rounded-2xl p-4 flex flex-col items-center justify-center shadow-sm">
              <span className="text-blue-800 font-black text-[10px] uppercase tracking-widest">Ya Programados</span>
              <span className="text-4xl font-black text-blue-600">{programados.length}</span>
            </div>
            <div className="bg-green-50 border-2 border-green-200 rounded-2xl p-4 flex flex-col items-center justify-center shadow-sm">
              <span className="text-green-800 font-black text-[10px] uppercase tracking-widest">Ya Disputados</span>
              <span className="text-4xl font-black text-green-600">{jugados.length}</span>
            </div>
          </div>
          
          {/* SECCIÓN 1: EMPAREJAMIENTOS PENDIENTES */}
          {categoriaActiva !== "Todas" && (
            <div>
              <div className="flex items-center gap-3 mb-6 border-b-2 border-gray-900 pb-2">
              <h2 className="text-xl font-black text-gray-900 uppercase tracking-wide">
                Pendientes por Agendar
              </h2>
            </div>

            {pendientes.length === 0 ? (
              <div className="bg-green-50 border border-green-200 text-green-700 p-6 rounded-xl text-center font-bold">
                ✅ ¡Todo listo! Todos los cruces ideales de la Temporada Regular en {categoriaActiva} ya existen en el sistema.
              </div>
            ) : (
              <div className="grid gap-4">
                {pendientes.map((emp) => {
                  const isInvertido = equiposInvertidos[emp.id] || false;
                  const localMostrar = isInvertido ? emp.visitante : emp.local;
                  const visitanteMostrar = isInvertido ? emp.local : emp.visitante;

                  return (
                    <div key={emp.id} className="bg-white border-2 border-gray-200 rounded-xl p-4 md:p-6 flex flex-col xl:flex-row items-center gap-6 shadow-sm hover:shadow-md transition-shadow relative">
                      
                      {/* Badge de Ronda si aplica */}
                      {isDobleRonda && emp.etiqueta && (
                        <div className="absolute top-2 left-4 md:top-2.5 md:left-5">
                          <span className="bg-purple-100 text-purple-800 text-[9px] font-black uppercase px-2.5 py-0.5 rounded-full border border-purple-200 tracking-wider">
                            {emp.etiqueta}
                          </span>
                        </div>
                      )}

                      {/* Visual del Partido */}
                      <div className={`flex items-center justify-between w-full xl:w-[45%] bg-gray-50 p-4 rounded-xl border border-gray-100 ${isDobleRonda ? 'mt-4 xl:mt-0' : ''}`}>
                        <div className="flex flex-col items-center gap-1.5 w-[42%]">
                          <span className="text-[8px] text-gray-400 font-black uppercase">Local</span>
                          <div className="w-10 h-10 md:w-12 md:h-12 bg-white rounded-full flex items-center justify-center overflow-hidden border border-gray-200 shadow-sm">
                            {localMostrar.logo_url ? (
                              <img src={localMostrar.logo_url} alt={localMostrar.nombre} className="w-full h-full object-contain p-0.5" />
                            ) : (
                              <span className="font-black text-gray-400 text-lg">{localMostrar.nombre?.charAt(0)}</span>
                            )}
                          </div>
                          <span className="font-black text-gray-900 text-[10px] md:text-xs text-center uppercase leading-tight">{localMostrar.nombre}</span>
                        </div>
                        
                        <button 
                          onClick={() => invertirLocalia(emp.id)}
                          className="text-gray-400 hover:text-blue-600 font-black text-xl w-[16%] text-center transition-transform hover:scale-110 active:scale-95"
                          title="Intercambiar Local y Visitante"
                        >
                          🔄
                        </button>
                        
                        <div className="flex flex-col items-center gap-1.5 w-[42%]">
                          <span className="text-[8px] text-gray-400 font-black uppercase">Visita</span>
                          <div className="w-10 h-10 md:w-12 md:h-12 bg-white rounded-full flex items-center justify-center overflow-hidden border border-gray-200 shadow-sm">
                            {visitanteMostrar.logo_url ? (
                              <img src={visitanteMostrar.logo_url} alt={visitanteMostrar.nombre} className="w-full h-full object-contain p-0.5" />
                            ) : (
                              <span className="font-black text-gray-400 text-lg">{visitanteMostrar.nombre?.charAt(0)}</span>
                            )}
                          </div>
                          <span className="font-black text-gray-900 text-[10px] md:text-xs text-center uppercase leading-tight">{visitanteMostrar.nombre}</span>
                        </div>
                      </div>

                      {/* Controles de Agendamiento */}
                      <div className="w-full xl:w-[55%] flex flex-col sm:flex-row flex-wrap items-stretch gap-2">
                        <input 
                          type="date" 
                          className="flex-1 min-w-[130px] border border-gray-300 rounded-lg p-2.5 text-sm font-bold text-gray-700 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                          value={borradores[emp.id]?.fecha || ''}
                          onChange={(e) => actualizarBorrador(emp.id, 'fecha', e.target.value)}
                        />
                        <input 
                          type="time" 
                          className="flex-1 min-w-[100px] border border-gray-300 rounded-lg p-2.5 text-sm font-bold text-gray-700 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                          value={borradores[emp.id]?.hora || ''}
                          onChange={(e) => actualizarBorrador(emp.id, 'hora', e.target.value)}
                        />
                        <input 
                          type="text" 
                          placeholder="Cancha / Sede"
                          className="flex-1 min-w-[130px] border border-gray-300 rounded-lg p-2.5 text-sm font-bold text-gray-700 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                          value={borradores[emp.id]?.lugar || ''}
                          onChange={(e) => actualizarBorrador(emp.id, 'lugar', e.target.value)}
                        />
                        <button 
                          onClick={() => agendarPartido(emp)}
                          className="w-full sm:w-auto bg-gray-900 hover:bg-black text-white font-black px-6 py-2.5 rounded-lg uppercase tracking-wide text-xs transition-colors shadow-sm shrink-0"
                        >
                          Agendar
                        </button>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}
          </div>
          )}

          {/* SECCIÓN 2: EMPAREJAMIENTOS YA PROGRAMADOS */}
          {programados.length > 0 && (
            <div>
              <div className="flex items-center gap-3 mb-6 border-b-2 border-gray-200 pb-2 mt-8">
                <h2 className="text-xl font-black text-gray-600 uppercase tracking-wide">
                  Juegos Programados / En Curso
                </h2>
              </div>

              <div className="flex flex-col gap-8 opacity-95">
                {Object.entries(programadosAgrupados).map(([fecha, sedes]: [string, any]) => (
                  <div key={fecha} className="flex flex-col gap-4 border-b border-gray-100 pb-6 last:border-0">
                    <h3 className="text-lg font-black text-gray-900 uppercase flex items-center gap-2">
                      📅 <span>{formatearFecha(fecha)}</span>
                    </h3>
                    
                    <div className="flex flex-col gap-6 pl-2 md:pl-4">
                      {Object.entries(sedes).map(([sede, partidosSede]: [string, any]) => (
                        <div key={sede}>
                          <h4 className="font-bold text-gray-700 uppercase mb-3 flex items-center flex-wrap gap-2 text-sm">
                            📍 Sede: <span className="text-blue-600">{sede}</span>
                            <span className="text-gray-300 text-xs hidden md:inline-block">|</span>
                            <span className="text-gray-500 text-xs bg-gray-100 px-2 py-1 rounded-md tracking-normal">📅 {formatearFecha(fecha)}</span>
                          </h4>
                          
                          <div className="flex flex-col gap-3 md:gap-6 mt-1">
                            {partidosSede.map((partido: any) => (
                              <div key={partido.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow relative">

                                {/* MODO EDICIÓN */}
                                {partidoEditando === partido.id ? (
                                  <div className="flex flex-col gap-3 p-4">
                                    <div className="flex justify-between items-center px-2 bg-gray-50 p-2 rounded-lg border border-gray-200 mb-2">
                                      <span className="font-black text-gray-900 text-[10px] uppercase truncate text-left w-[40%]">{partido.local?.nombre}</span>
                                      <span className="text-gray-400 font-black text-[10px] text-center w-[20%]">VS</span>
                                      <span className="font-black text-gray-900 text-[10px] uppercase text-right truncate w-[40%]">{partido.visitante?.nombre}</span>
                                    </div>
                                    <input type="date" className="border border-gray-300 rounded-md p-1.5 text-xs font-bold focus:ring-2 focus:ring-blue-500" value={datosEdicion.fecha} onChange={(e) => setDatosEdicion({...datosEdicion, fecha: e.target.value})} />
                                    <div className="flex gap-2">
                                      <input type="time" className="w-1/2 border border-gray-300 rounded-md p-1.5 text-xs font-bold focus:ring-2 focus:ring-blue-500" value={datosEdicion.hora} onChange={(e) => setDatosEdicion({...datosEdicion, hora: e.target.value})} />
                                      <input type="text" placeholder="Sede" className="w-1/2 border border-gray-300 rounded-md p-1.5 text-xs font-bold focus:ring-2 focus:ring-blue-500" value={datosEdicion.lugar} onChange={(e) => setDatosEdicion({...datosEdicion, lugar: e.target.value})} />
                                    </div>
                                    <div className="flex gap-2 mt-2">
                                      <button onClick={cancelarEdicion} className="w-1/2 bg-gray-200 hover:bg-gray-300 text-gray-800 font-black text-[10px] py-2 rounded-md uppercase">Cancelar</button>
                                      <button onClick={() => guardarEdicion(partido.id)} className="w-1/2 bg-blue-600 hover:bg-blue-700 text-white font-black text-[10px] py-2 rounded-md uppercase">Guardar</button>
                                    </div>
                                  </div>
                                ) : (
                                  /* MODO VISTA NORMAL */
                                  <>
                                    <div className={`px-3 py-2 md:px-6 md:py-3 border-b flex justify-between items-center text-center sm:text-left ${
                                      ['Cuartos de Final', 'Semifinal', 'Semifinales', 'Final'].includes(partido.fase_torneo)
                                        ? 'bg-amber-50 border-amber-200'
                                        : 'bg-gray-50 border-gray-200'
                                    }`}>
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <span className="font-black text-blue-600 text-[11px] md:text-sm tracking-wide shrink-0">
                                          ⏱️ {formatearHora(partido.hora)}
                                        </span>
                                        {partido.fase_torneo && partido.fase_torneo !== 'Temporada Regular' && (
                                          <span className={`font-black text-[9px] md:text-[11px] px-2.5 py-0.5 rounded-full uppercase tracking-wide shadow-sm border ${
                                            ['Cuartos de Final', 'Semifinal', 'Semifinales', 'Final'].includes(partido.fase_torneo)
                                              ? 'bg-amber-400 text-amber-950 border-amber-500'
                                              : 'bg-indigo-100 text-indigo-800 border-indigo-200'
                                          }`}>
                                            {['Cuartos de Final', 'Semifinal', 'Semifinales', 'Final'].includes(partido.fase_torneo) ? `🏆 ${partido.fase_torneo}` : `⭐ ${partido.fase_torneo}`}
                                          </span>
                                        )}
                                      </div>
                                      
                                      <div className="flex gap-2 items-center justify-end flex-wrap">
                                        {partido.estado === 'suspendido' ? (
                                          <span className="font-black text-[9px] md:text-xs bg-yellow-200 text-yellow-800 px-2 py-0.5 md:px-3 md:py-1 rounded-full uppercase shadow-sm">Suspendido</span>
                                        ) : partido.estado === 'en curso' ? (
                                          <span className="font-black text-[9px] md:text-xs bg-red-200 text-red-800 px-2 py-0.5 md:px-3 md:py-1 rounded-full uppercase animate-pulse shadow-sm flex items-center gap-1"><span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span> En Curso</span>
                                        ) : partido.estado === 'borrador' ? (
                                          <span className="font-black text-[9px] md:text-xs bg-gray-200 text-gray-800 px-2 py-0.5 md:px-3 md:py-1 rounded-full uppercase shadow-sm">Borrador</span>
                                        ) : (
                                          <span className="font-black text-[9px] md:text-xs bg-blue-50 text-blue-600 px-2 py-0.5 md:px-3 md:py-1 rounded-full uppercase border border-blue-200">Programado</span>
                                        )}
                                        
                                        {(partido.estado === 'programado' || partido.estado === 'suspendido' || partido.estado === 'borrador') && (
                                          <div className="flex gap-1 ml-1 sm:ml-2 border-l border-gray-300 pl-1 sm:pl-2">
                                            <button 
                                              onClick={() => iniciarEdicion(partido)}
                                              className="text-gray-400 hover:text-blue-600 bg-white hover:bg-blue-50 p-1 md:p-1.5 rounded-md transition-colors border border-gray-200 shadow-sm"
                                              title="Modificar partido"
                                            >
                                              ✏️
                                            </button>
                                            {partido.estado === 'borrador' && (
                                              <button 
                                                onClick={() => publicarPartidoIndividual(partido.id)}
                                                className="text-gray-400 hover:text-green-600 bg-white hover:bg-green-50 p-1 md:p-1.5 rounded-md transition-colors border border-gray-200 shadow-sm"
                                                title="Publicar partido individualmente"
                                              >
                                                🚀
                                              </button>
                                            )}
                                            <button 
                                              onClick={() => eliminarPartido(partido.id)}
                                              className="text-gray-400 hover:text-red-600 bg-white hover:bg-red-50 p-1 md:p-1.5 rounded-md transition-colors border border-gray-200 shadow-sm"
                                              title="Eliminar partido"
                                            >
                                              🗑️
                                            </button>
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                    
                                    <div className="px-2 pt-3 pb-6 md:px-6 md:pt-6 md:pb-10 grid grid-cols-3 items-start w-full gap-1 md:gap-2">
                                      <div className="flex flex-col items-center gap-1 md:gap-3">
                                        <div className="w-10 h-10 sm:w-16 sm:h-16 md:w-20 md:h-20 bg-gray-50 rounded-full flex items-center justify-center border-2 border-gray-100 shrink-0 overflow-hidden shadow-sm">
                                          {partido.local?.logo_url ? <img src={partido.local.logo_url} alt={partido.local?.nombre} className="w-full h-full object-contain p-1" /> : <span className="text-gray-300 font-black text-lg md:text-2xl">{partido.local?.nombre?.charAt(0) || 'L'}</span>}
                                        </div>
                                        <span className="font-bold text-gray-900 text-[9px] sm:text-sm md:text-base text-center uppercase leading-snug px-0.5">{partido.local?.nombre}</span>
                                      </div>
                                      
                                      <div className="flex flex-col items-center justify-start pt-2 md:pt-6">
                                        <span className="text-xl sm:text-3xl md:text-5xl font-black text-gray-200">VS</span>
                                      </div>
                                      
                                      <div className="flex flex-col items-center gap-1 md:gap-3">
                                        <div className="w-10 h-10 sm:w-16 sm:h-16 md:w-20 md:h-20 bg-gray-50 rounded-full flex items-center justify-center border-2 border-gray-100 shrink-0 overflow-hidden shadow-sm">
                                          {partido.visitante?.logo_url ? <img src={partido.visitante.logo_url} alt={partido.visitante?.nombre} className="w-full h-full object-contain p-1" /> : <span className="text-gray-300 font-black text-lg md:text-2xl">{partido.visitante?.nombre?.charAt(0) || 'V'}</span>}
                                        </div>
                                        <span className="font-bold text-gray-900 text-[9px] sm:text-sm md:text-base text-center uppercase leading-snug px-0.5">{partido.visitante?.nombre}</span>
                                      </div>
                                    </div>
                                  </>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SECCIÓN 3: JUEGOS YA DISPUTADOS */}
          {jugados.length > 0 && (
            <div>
              <div className="flex items-center gap-3 mb-6 border-b-2 border-gray-200 pb-2 mt-8">
                <h2 className="text-xl font-black text-gray-600 uppercase tracking-wide">
                  Juegos Ya Disputados
                </h2>
              </div>

              <div className="flex flex-col gap-8 opacity-80">
                {Object.entries(jugadosAgrupados).map(([fecha, sedes]: [string, any]) => (
                  <div key={fecha} className="flex flex-col gap-4 border-b border-gray-200 pb-6 last:border-0">
                    <h3 className="text-lg font-black text-gray-900 uppercase flex items-center gap-2">
                      📅 <span>{formatearFecha(fecha)}</span>
                    </h3>
                    
                    <div className="flex flex-col gap-6 pl-2 md:pl-4">
                      {Object.entries(sedes).map(([sede, partidosSede]: [string, any]) => (
                        <div key={sede}>
                          <h4 className="font-bold text-gray-700 uppercase mb-3 flex items-center flex-wrap gap-2 text-sm">
                            📍 Sede: <span className="text-blue-600">{sede}</span>
                            <span className="text-gray-300 text-xs hidden md:inline-block">|</span>
                            <span className="text-gray-500 text-xs bg-gray-100 px-2 py-1 rounded-md tracking-normal">📅 {formatearFecha(fecha)}</span>
                          </h4>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                            {partidosSede.map((partido: any) => (
                              <div key={partido.id} className="bg-gray-100 border border-gray-300 rounded-xl p-4 flex flex-col gap-3">
                                <div className="flex justify-between items-center border-b border-gray-300 pb-2 gap-1 flex-wrap">
                                  <div className="flex items-center gap-1.5">
                                    <span className="font-bold text-[10px] bg-gray-200 text-gray-700 px-2 py-0.5 rounded">{formatearHora(partido.hora)}</span>
                                    {partido.fase_torneo && partido.fase_torneo !== 'Temporada Regular' && (
                                      <span className={`font-black text-[9px] px-2 py-0.5 rounded uppercase ${
                                        ['Cuartos de Final', 'Semifinal', 'Semifinales', 'Final'].includes(partido.fase_torneo)
                                          ? 'bg-amber-400 text-amber-950'
                                          : 'bg-indigo-100 text-indigo-800'
                                      }`}>
                                        {partido.fase_torneo === 'Cuartos de Final' ? '🏆 4tos Final' : ['Semifinal', 'Semifinales', 'Final'].includes(partido.fase_torneo) ? `🏆 ${partido.fase_torneo}` : partido.fase_torneo}
                                      </span>
                                    )}
                                  </div>
                                  {partido.tipo_cierre === 'forfeit_local' || partido.tipo_cierre === 'forfeit_visitante' ? (
                                    <span className="font-black text-[9px] bg-red-200 text-red-900 px-2 py-0.5 rounded uppercase">W.O. / Forfeit</span>
                                  ) : partido.tipo_cierre === 'doble_forfeit' ? (
                                    <span className="font-black text-[9px] bg-red-300 text-red-950 px-2 py-0.5 rounded uppercase">Doble Forfeit</span>
                                  ) : partido.tipo_cierre === 'default_local' || partido.tipo_cierre === 'default_visitante' ? (
                                    <span className="font-black text-[9px] bg-amber-200 text-amber-900 px-2 py-0.5 rounded uppercase">Default</span>
                                  ) : partido.tipo_cierre === 'mesa_local' || partido.tipo_cierre === 'mesa_visitante' ? (
                                    <span className="font-black text-[9px] bg-purple-200 text-purple-900 px-2 py-0.5 rounded uppercase">Mesa ⚖️</span>
                                  ) : (
                                    <span className="font-black text-[9px] bg-green-200 text-green-900 px-2 py-0.5 rounded uppercase">Finalizado</span>
                                  )}
                                </div>
                                
                                <div className="flex justify-between items-center px-1 mt-2">
                                  <div className="flex flex-col items-center w-[40%] gap-1">
                                    <div className="w-8 h-8 md:w-10 md:h-10 bg-white rounded-full flex items-center justify-center overflow-hidden border border-gray-300 shadow-sm">
                                      {partido.local?.logo_url ? <img src={partido.local.logo_url} alt={partido.local?.nombre} className="w-full h-full object-contain p-0.5" /> : <span className="font-black text-gray-400 text-xs">{partido.local?.nombre?.charAt(0)}</span>}
                                    </div>
                                    <span className="font-black text-gray-900 text-[9px] md:text-[10px] text-center uppercase leading-tight">{partido.local?.nombre}</span>
                                    <span className="text-xl font-black text-gray-900 mt-1 bg-white px-3 py-0.5 rounded-md border border-gray-200">{partido.puntos_local}</span>
                                  </div>
                                  
                                  <span className="text-gray-400 font-black text-[10px] w-[20%] text-center">-</span>
                                  
                                  <div className="flex flex-col items-center w-[40%] gap-1">
                                    <div className="w-8 h-8 md:w-10 md:h-10 bg-white rounded-full flex items-center justify-center overflow-hidden border border-gray-300 shadow-sm">
                                      {partido.visitante?.logo_url ? <img src={partido.visitante.logo_url} alt={partido.visitante?.nombre} className="w-full h-full object-contain p-0.5" /> : <span className="font-black text-gray-400 text-xs">{partido.visitante?.nombre?.charAt(0)}</span>}
                                    </div>
                                    <span className="font-black text-gray-900 text-[9px] md:text-[10px] text-center uppercase leading-tight">{partido.visitante?.nombre}</span>
                                    <span className="text-xl font-black text-gray-900 mt-1 bg-white px-3 py-0.5 rounded-md border border-gray-200">{partido.puntos_visitante}</span>
                                  </div>
                                </div>

                                <div className="mt-2 pt-2 border-t border-gray-300 flex justify-between items-center">
                                  {partido.motivo_sancion ? (
                                    <span className="text-[8px] text-gray-600 truncate max-w-[65%]" title={partido.motivo_sancion}>
                                      ⚖️ {partido.motivo_sancion}
                                    </span>
                                  ) : (
                                    <span className="text-[8px] text-gray-400">Regular</span>
                                  )}
                                  <button 
                                    onClick={() => abrirModalSancion(partido)}
                                    className="bg-purple-600 hover:bg-purple-700 text-white font-black text-[9px] px-2 py-1 rounded shadow-sm transition-colors uppercase flex items-center gap-1"
                                    title="Aplicar resolución disciplinaria o sanción"
                                  >
                                    ⚖️ Sanción
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      )}

      {/* ⚖️ MODAL DE RESOLUCIÓN DISCIPLINARIA / SANCIÓN EN MESA */}
      {partidoSancion && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 max-w-lg w-full shadow-2xl border-4 border-purple-200 flex flex-col max-h-[90vh] overflow-y-auto">
            
            <div className="flex justify-between items-center border-b pb-3 mb-4">
              <div className="flex items-center gap-2">
                <span className="text-2xl">⚖️</span>
                <h3 className="font-black text-lg uppercase text-gray-900 tracking-tight">Resolución Disciplinaria / Mesa</h3>
              </div>
              <button onClick={() => setPartidoSancion(null)} className="w-8 h-8 bg-gray-100 hover:bg-gray-200 rounded-full flex items-center justify-center font-black text-gray-700">✕</button>
            </div>

            <div className="bg-gray-50 border border-gray-200 p-3 rounded-xl mb-4 text-center">
              <div className="text-xs font-bold text-gray-500 uppercase">{partidoSancion.categoria} - {partidoSancion.fase_torneo}</div>
              <div className="font-black text-sm uppercase text-gray-900 mt-1">
                {partidoSancion.local?.nombre} <span className="text-blue-600 font-bold">({partidoSancion.puntos_local})</span>
                <span className="text-gray-400 mx-2">vs</span>
                <span className="text-blue-600 font-bold">({partidoSancion.puntos_visitante})</span> {partidoSancion.visitante?.nombre}
              </div>
            </div>

            <p className="text-xs text-gray-700 font-bold mb-3 uppercase tracking-wide">
              Selecciona la medida reglamentaria:
            </p>

            <div className="flex flex-col gap-2.5 mb-4">
              
              {/* Mesa Local sancionado */}
              <label className={`p-3 rounded-xl border-2 flex items-start gap-3 cursor-pointer transition-all ${tipoSancionSeleccionada === 'mesa_local' ? 'border-purple-600 bg-purple-50 shadow-sm' : 'border-gray-200 hover:border-gray-300'}`}>
                <input 
                  type="radio" 
                  name="tipoSancion" 
                  value="mesa_local" 
                  checked={tipoSancionSeleccionada === 'mesa_local'} 
                  onChange={() => setTipoSancionSeleccionada('mesa_local')} 
                  className="mt-1"
                />
                <div>
                  <div className="font-black text-xs uppercase text-gray-900">
                    Pérdida en mesa: {partidoSancion.local?.nombre} sancionado
                  </div>
                  <div className="text-[11px] text-gray-500 font-medium">
                    Marcador ajustado a <strong>0 - 20</strong> a favor de {partidoSancion.visitante?.nombre}. El local recibe <strong>0 puntos</strong> en la tabla.
                  </div>
                </div>
              </label>

              {/* Mesa Visitante sancionado */}
              <label className={`p-3 rounded-xl border-2 flex items-start gap-3 cursor-pointer transition-all ${tipoSancionSeleccionada === 'mesa_visitante' ? 'border-purple-600 bg-purple-50 shadow-sm' : 'border-gray-200 hover:border-gray-300'}`}>
                <input 
                  type="radio" 
                  name="tipoSancion" 
                  value="mesa_visitante" 
                  checked={tipoSancionSeleccionada === 'mesa_visitante'} 
                  onChange={() => setTipoSancionSeleccionada('mesa_visitante')} 
                  className="mt-1"
                />
                <div>
                  <div className="font-black text-xs uppercase text-gray-900">
                    Pérdida en mesa: {partidoSancion.visitante?.nombre} sancionado
                  </div>
                  <div className="text-[11px] text-gray-500 font-medium">
                    Marcador ajustado a <strong>20 - 0</strong> a favor de {partidoSancion.local?.nombre}. El visitante recibe <strong>0 puntos</strong> en la tabla.
                  </div>
                </div>
              </label>

              {/* Forfeit Extemporáneo Visitante */}
              <label className={`p-3 rounded-xl border-2 flex items-start gap-3 cursor-pointer transition-all ${tipoSancionSeleccionada === 'forfeit_visitante' ? 'border-red-600 bg-red-50 shadow-sm' : 'border-gray-200 hover:border-gray-300'}`}>
                <input 
                  type="radio" 
                  name="tipoSancion" 
                  value="forfeit_visitante" 
                  checked={tipoSancionSeleccionada === 'forfeit_visitante'} 
                  onChange={() => setTipoSancionSeleccionada('forfeit_visitante')} 
                  className="mt-1"
                />
                <div>
                  <div className="font-black text-xs uppercase text-gray-900">
                    Forfeit: {partidoSancion.visitante?.nombre} (20 - 0)
                  </div>
                  <div className="text-[11px] text-gray-500 font-medium">
                    Incomparecencia. Visitante recibe 0 pts en la tabla.
                  </div>
                </div>
              </label>

              {/* Forfeit Extemporáneo Local */}
              <label className={`p-3 rounded-xl border-2 flex items-start gap-3 cursor-pointer transition-all ${tipoSancionSeleccionada === 'forfeit_local' ? 'border-red-600 bg-red-50 shadow-sm' : 'border-gray-200 hover:border-gray-300'}`}>
                <input 
                  type="radio" 
                  name="tipoSancion" 
                  value="forfeit_local" 
                  checked={tipoSancionSeleccionada === 'forfeit_local'} 
                  onChange={() => setTipoSancionSeleccionada('forfeit_local')} 
                  className="mt-1"
                />
                <div>
                  <div className="font-black text-xs uppercase text-gray-900">
                    Forfeit: {partidoSancion.local?.nombre} (0 - 20)
                  </div>
                  <div className="text-[11px] text-gray-500 font-medium">
                    Incomparecencia. Local recibe 0 pts en la tabla.
                  </div>
                </div>
              </label>

              {/* Doble Forfeit */}
              <label className={`p-3 rounded-xl border-2 flex items-start gap-3 cursor-pointer transition-all ${tipoSancionSeleccionada === 'doble_forfeit' ? 'border-red-800 bg-red-50 shadow-sm' : 'border-gray-200 hover:border-gray-300'}`}>
                <input 
                  type="radio" 
                  name="tipoSancion" 
                  value="doble_forfeit" 
                  checked={tipoSancionSeleccionada === 'doble_forfeit'} 
                  onChange={() => setTipoSancionSeleccionada('doble_forfeit')} 
                  className="mt-1"
                />
                <div>
                  <div className="font-black text-xs uppercase text-gray-900">
                    Doble Forfeit (0 - 0)
                  </div>
                  <div className="text-[11px] text-gray-500 font-medium">
                    Incomparecencia mutua. Ambos reciben 0 pts en la tabla.
                  </div>
                </div>
              </label>

              {/* Restaurar Partido Normal */}
              <label className={`p-3 rounded-xl border-2 flex items-start gap-3 cursor-pointer transition-all ${tipoSancionSeleccionada === 'normal' ? 'border-green-600 bg-green-50 shadow-sm' : 'border-gray-200 hover:border-gray-300'}`}>
                <input 
                  type="radio" 
                  name="tipoSancion" 
                  value="normal" 
                  checked={tipoSancionSeleccionada === 'normal'} 
                  onChange={() => setTipoSancionSeleccionada('normal')} 
                  className="mt-1"
                />
                <div>
                  <div className="font-black text-xs uppercase text-green-900">
                    Restaurar / Quitar Sanción (Resultado Deportivo)
                  </div>
                  <div className="text-[11px] text-gray-500 font-medium">
                    Elimina la sanción y computa los puntos habituales de victoria/derrota.
                  </div>
                </div>
              </label>

            </div>

            <div className="mb-4">
              <label className="block text-xs font-bold text-gray-700 uppercase mb-1">
                Motivo / Justificación de la Resolución:
              </label>
              <textarea 
                value={motivoSancionTexto}
                onChange={(e) => setMotivoSancionTexto(e.target.value)}
                placeholder="Ej: Alineación indebida de jugador sin ficha #10. Decisión emitida por la Comisión Técnica."
                className="w-full border-2 border-gray-200 rounded-xl p-2.5 text-xs font-medium focus:border-purple-500 outline-none resize-none h-20"
              />
            </div>

            <div className="flex gap-2">
              <button 
                onClick={() => setPartidoSancion(null)}
                className="w-1/3 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-black py-3 rounded-xl uppercase transition-colors"
              >
                Cancelar
              </button>
              <button 
                onClick={aplicarSancion}
                className="w-2/3 bg-purple-700 hover:bg-purple-800 text-white text-xs font-black py-3 rounded-xl uppercase tracking-wider transition-colors shadow-lg"
              >
                Aplicar Resolución ⚖️
              </button>
            </div>

          </div>
        </div>
      )}
    </main>
  );
}