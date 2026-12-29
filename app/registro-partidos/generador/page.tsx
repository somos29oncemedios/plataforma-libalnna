'use client';

import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/app/supabase';
import { toPng } from 'html-to-image';
import { obtenerLimiteClasificados, aplicarAjustesPosiciones, esPartidoRondaRegular } from '@/lib/categorias';
import { cargarLlavePlayoffs, LlavePlayoffs } from '@/lib/playoffs';
import GraficaLlavePlayoffs from '@/components/GraficaLlavePlayoffs';
import GraficaCampeon, { EquipoCampeonInfo } from '@/components/GraficaCampeon';
import GraficaResultados from '@/components/GraficaResultados';

export default function GeneradorGraficas() {
  // Pestaña activa: 'calendario', 'resultados', 'posiciones', 'playoffs' o 'campeon'
  const [modo, setModo] = useState<'calendario' | 'resultados' | 'posiciones' | 'playoffs' | 'campeon'>('posiciones');

  // ==========================================
  // ESTADOS DEL MODO CALENDARIO DE PARTIDOS
  // ==========================================
  const [partidos, setPartidos] = useState<any[]>([]);
  const [fechas, setFechas] = useState<string[]>([]);
  const [fechaSeleccionada, setFechaSeleccionada] = useState('');
  const [sedeSeleccionada, setSedeSeleccionada] = useState('');
  const [cargando, setCargando] = useState(true);
  const [generando, setGenerando] = useState(false);
  const [fondoUrl, setFondoUrl] = useState('/fondo-amarillo.png');
  const [parteCalendario, setParteCalendario] = useState<1 | 2>(1);
  const [modoDivisionCalendario, setModoDivisionCalendario] = useState<'auto' | 'forzar_2' | 'forzar_1'>('auto');
  const graficaRef = useRef<HTMLDivElement>(null);

  // ==========================================
  // ESTADOS DEL MODO TABLA DE POSICIONES
  // ==========================================
  const CATEGORIAS = ["U8", "U10", "U12", "U14", "U16 Femenino", "U16 Masculino", "U18", "U20"];
  const [categoriaPosiciones, setCategoriaPosiciones] = useState(CATEGORIAS[1]); // Default U10
  const [formatoPosiciones, setFormatoPosiciones] = useState<'1080x1920' | '1080x1440'>('1080x1920');
  const [fondoPosiciones, setFondoPosiciones] = useState<string>('dark_premium');
  const [tituloFase, setTituloFase] = useState('TEMPORADA REGULAR 2026-2');
  const [limiteClasificados, setLimiteClasificados] = useState<number>(obtenerLimiteClasificados(CATEGORIAS[1]));
  const [soloClasificados, setSoloClasificados] = useState(true);
  const [tablaPosiciones, setTablaPosiciones] = useState<any[]>([]);
  const [cargandoPosiciones, setCargandoPosiciones] = useState(false);
  const [partePosiciones, setPartePosiciones] = useState<1 | 2>(1);
  const [modoDivision, setModoDivision] = useState<'auto' | 'forzar_2' | 'forzar_1'>('auto');
  const [cortePersonalizado, setCortePersonalizado] = useState<number | null>(null);
  const graficaPosicionesRef = useRef<HTMLDivElement>(null);

  // ==========================================
  // ESTADOS DEL MODO LLAVE DE PLAYOFFS
  // ==========================================
  const CATEGORIAS_PLAYOFF = ['U10', 'U12', 'U14', 'U16 Femenino', 'U16 Masculino'];
  const [categoriaPlayoffs, setCategoriaPlayoffs] = useState('U10');
  const [formatoPlayoffs, setFormatoPlayoffs] = useState<'1080x1920' | '1080x1440'>('1080x1920');
  const [fondoPlayoffs, setFondoPlayoffs] = useState<string>('dark_premium');
  const [tituloPlayoffs, setTituloPlayoffs] = useState('PLAYOFFS 2026-2');
  const [llavePlayoffs, setLlavePlayoffs] = useState<LlavePlayoffs | null>(null);
  const [cargandoPlayoffs, setCargandoPlayoffs] = useState(false);
  const graficaPlayoffsRef = useRef<HTMLDivElement>(null);

  // ==========================================
  // ESTADOS DEL MODO GRÁFICA DE CAMPEÓN / SUBCAMPEÓN
  // ==========================================
  const [tipoReconocimiento, setTipoReconocimiento] = useState<'campeon' | 'subcampeon'>('campeon');
  const [categoriaCampeon, setCategoriaCampeon] = useState('U10');
  const [formatoCampeon, setFormatoCampeon] = useState<'1080x1920' | '1080x1440'>('1080x1920');
  const [fondoCampeon, setFondoCampeon] = useState<string>('nba_pro');
  const [tituloCampeon, setTituloCampeon] = useState('CAMPEÓN');
  const [subtituloCampeon, setSubtituloCampeon] = useState('LIBALNNA FINALS • 2026-2');
  const [equiposCategoriaCampeon, setEquiposCategoriaCampeon] = useState<EquipoCampeonInfo[]>([]);
  const [campeonId, setCampeonId] = useState<string>('');
  const [subcampeonId, setSubcampeonId] = useState<string>('');
  const [puntosCampeon, setPuntosCampeon] = useState<string>('');
  const [puntosSubcampeon, setPuntosSubcampeon] = useState<string>('');
  const [mostrarMarcadorFinal, setMostrarMarcadorFinal] = useState<boolean>(true);
  const [sedeFechaFinal, setSedeFechaFinal] = useState<string>('NAPOLEÓN RODRÍGUEZ • 20 DIC 2026');
  const [estadoFinalInfo, setEstadoFinalInfo] = useState<string>('');
  const graficaCampeonRef = useRef<HTMLDivElement>(null);

  // ==========================================
  // ESTADOS DEL MODO RESULTADOS DE JORNADA
  // ==========================================
  const [partidosFinalizadosRes, setPartidosFinalizadosRes] = useState<any[]>([]);
  const [fechasResultados, setFechasResultados] = useState<string[]>([]);
  const [fechaResultadosSel, setFechaResultadosSel] = useState('');
  const [sedeResultadosSel, setSedeResultadosSel] = useState('');
  const [formatoResultados, setFormatoResultados] = useState<'1080x1920' | '1080x1440'>('1080x1920');
  const [fondoResultados, setFondoResultados] = useState('dark_premium');
  const graficaResultadosRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    cargarPartidos();
  }, []);

  useEffect(() => {
    if (modo === 'resultados' && partidosFinalizadosRes.length === 0) {
      supabase
        .from('partidos')
        .select('*, local:equipos!equipo_local_id(nombre, nombre_corto, logo_url), visitante:equipos!equipo_visitante_id(nombre, nombre_corto, logo_url)')
        .eq('estado', 'finalizado')
        .order('fecha', { ascending: false })
        .order('hora', { ascending: true })
        .then(({ data }) => {
          if (!data) return;
          setPartidosFinalizadosRes(data);
          const fUnicas = Array.from(new Set(data.map((p: any) => p.fecha).filter(Boolean))) as string[];
          setFechasResultados(fUnicas);
          if (fUnicas.length > 0) {
            setFechaResultadosSel(fUnicas[0]);
            const sedesF = Array.from(new Set(data.filter((p: any) => p.fecha === fUnicas[0]).map((p: any) => p.lugar).filter(Boolean))) as string[];
            setSedeResultadosSel(sedesF[0] || '');
          }
        });
    }
  }, [modo, partidosFinalizadosRes.length]);

  useEffect(() => {
    if (modo === 'campeon') {
      const esFem = categoriaCampeon === 'U16 Femenino';
      setTituloCampeon(
        tipoReconocimiento === 'campeon'
          ? (esFem ? 'CAMPEONAS' : 'CAMPEÓN')
          : (esFem ? 'SUBCAMPEONAS' : 'SUBCAMPEÓN')
      );
      const cargarDatosFinal = async () => {
        const [{ data: eqs }, { data: finales }] = await Promise.all([
          supabase.from('equipos').select('id, nombre, logo_url, categorias').order('nombre'),
          supabase
            .from('partidos')
            .select('*')
            .eq('categoria', categoriaCampeon)
            .eq('fase_torneo', 'Final')
            .order('id', { ascending: false })
            .limit(1),
        ]);

        const eqCat = (eqs || [])
          .filter((e: any) => Array.isArray(e.categorias) && e.categorias.includes(categoriaCampeon))
          .map((e: any) => ({ id: e.id, nombre: e.nombre, logo_url: e.logo_url }));
        setEquiposCategoriaCampeon(eqCat);

        const finalMatch = finales && finales[0];
        if (finalMatch) {
          const pl = finalMatch.puntos_local ?? 0;
          const pv = finalMatch.puntos_visitante ?? 0;
          if (finalMatch.lugar) {
            setSedeFechaFinal(`${finalMatch.lugar.toUpperCase()} • ${finalMatch.fecha || ''}`);
          }
          if (finalMatch.estado === 'finalizado') {
            const ganoLocal = pl >= pv;
            setCampeonId(String(ganoLocal ? finalMatch.equipo_local_id : finalMatch.equipo_visitante_id));
            setSubcampeonId(String(ganoLocal ? finalMatch.equipo_visitante_id : finalMatch.equipo_local_id));
            setPuntosCampeon(String(ganoLocal ? pl : pv));
            setPuntosSubcampeon(String(ganoLocal ? pv : pl));
            setMostrarMarcadorFinal(true);
            setEstadoFinalInfo('Final finalizada • Campeón y marcador cargados automáticamente.');
          } else {
            setCampeonId(String(finalMatch.equipo_local_id));
            setSubcampeonId(String(finalMatch.equipo_visitante_id));
            setPuntosCampeon('');
            setPuntosSubcampeon('');
            setMostrarMarcadorFinal(false);
            setEstadoFinalInfo('Final programada • Selecciona el equipo campeón para previsualizar o espera a finalizar el juego.');
          }
        } else {
          setCampeonId(eqCat[0] ? String(eqCat[0].id) : '');
          setSubcampeonId(eqCat[1] ? String(eqCat[1].id) : '');
          setPuntosCampeon('');
          setPuntosSubcampeon('');
          setMostrarMarcadorFinal(false);
          setEstadoFinalInfo('Sin partido de Final registrado aún • Selección manual activa.');
        }
      };
      cargarDatosFinal();
    }
  }, [modo, categoriaCampeon, tipoReconocimiento]);

  useEffect(() => {
    if (modo === 'playoffs') {
      setCargandoPlayoffs(true);
      cargarLlavePlayoffs(categoriaPlayoffs).then((data) => {
        setLlavePlayoffs(data);
        setCargandoPlayoffs(false);
      });
    }
  }, [modo, categoriaPlayoffs]);

  useEffect(() => {
    if (modo === 'posiciones') {
      cargarPosiciones(categoriaPosiciones);
      const limite = obtenerLimiteClasificados(categoriaPosiciones);
      setLimiteClasificados(limite);
      if (categoriaPosiciones === 'U10' || limite > 0) {
        setSoloClasificados(true);
      }
    }
  }, [modo, categoriaPosiciones]);

  // Carga para Calendario
  const cargarPartidos = async () => {
    setCargando(true);
    const { data } = await supabase
      .from('partidos')
      .select(`
        *,
        local:equipos!equipo_local_id(nombre, logo_url),
        visitante:equipos!equipo_visitante_id(nombre, logo_url)
      `)
      .neq('estado', 'finalizado')
      .neq('estado', 'suspendido')
      .order('hora', { ascending: true });

    if (data) {
      setPartidos(data);
      const fechasUnicas = Array.from(new Set(data.map(p => p.fecha).filter(Boolean))) as string[];
      fechasUnicas.sort();
      setFechas(fechasUnicas);
      
      if (fechasUnicas.length > 0) {
        const primeraFecha = fechasUnicas[0];
        setFechaSeleccionada(primeraFecha);
        const sedesDePrimeraFecha = Array.from(new Set(data.filter(p => p.fecha === primeraFecha).map(p => p.lugar).filter(Boolean))) as string[];
        if (sedesDePrimeraFecha.length > 0) {
          setSedeSeleccionada(sedesDePrimeraFecha[0]);
        }
      }
    }
    setCargando(false);
  };

  // Carga para Tabla de Posiciones
  const cargarPosiciones = async (categoria: string) => {
    setCargandoPosiciones(true);
    
    // 1. Obtener equipos
    const { data: equiposData } = await supabase.from('equipos').select('*');
    const equiposFiltrados = equiposData?.filter(eq => 
      eq.categorias && eq.categorias.includes(categoria)
    ) || [];

    // 2. Obtener partidos finalizados de esta categoría
    const { data: partidosData } = await supabase
      .from('partidos')
      .select('*')
      .eq('categoria', categoria)
      .eq('estado', 'finalizado');

    let stats: any = {};
    equiposFiltrados.forEach(eq => {
      stats[eq.id] = {
        id: eq.id,
        nombre: eq.nombre_corto || eq.nombre,
        logo_url: eq.logo_url,
        pj: 0,
        jg: 0,
        jp: 0,
        pf: 0,
        pc: 0,
        pts: 0
      };
    });

    if (partidosData) {
      partidosData
        .filter(partido => esPartidoRondaRegular(partido.fase_torneo))
        .forEach(partido => {
        const localId = partido.equipo_local_id;
        const visitanteId = partido.equipo_visitante_id;
        const ptsLocal = partido.puntos_local || 0;
        const ptsVisitante = partido.puntos_visitante || 0;

        const local = stats[localId];
        const visitante = stats[visitanteId];

        if (local && visitante) {
          local.pj += 1;
          visitante.pj += 1;
          local.pf += ptsLocal;
          local.pc += ptsVisitante;
          visitante.pf += ptsVisitante;
          visitante.pc += ptsLocal;

          const tipo = partido.tipo_cierre || 'normal';

          if (tipo === 'forfeit_local') {
            visitante.jg += 1;
            visitante.pts += 2;
            local.jp += 1;
            local.pts += 0;
          } else if (tipo === 'forfeit_visitante') {
            local.jg += 1;
            local.pts += 2;
            visitante.jp += 1;
            visitante.pts += 0;
          } else if (tipo === 'doble_forfeit') {
            local.jp += 1;
            local.pts += 0;
            visitante.jp += 1;
            visitante.pts += 0;
          } else if (tipo === 'mesa_local') {
            visitante.jg += 1;
            visitante.pts += 2;
            local.jp += 1;
            local.pts += 0;
          } else if (tipo === 'mesa_visitante') {
            local.jg += 1;
            local.pts += 2;
            visitante.jp += 1;
            visitante.pts += 0;
          } else if (tipo === 'default_local') {
            visitante.jg += 1;
            visitante.pts += 2;
            local.jp += 1;
            local.pts += 1;
          } else if (tipo === 'default_visitante') {
            local.jg += 1;
            local.pts += 2;
            visitante.jp += 1;
            visitante.pts += 1;
          } else {
            if (ptsLocal > ptsVisitante) {
              local.jg += 1;
              local.pts += 2;
              visitante.jp += 1;
              visitante.pts += 1;
            } else if (ptsVisitante > ptsLocal) {
              visitante.jg += 1;
              visitante.pts += 2;
              local.jp += 1;
              local.pts += 1;
            } else {
              local.pts += 1;
              visitante.pts += 1;
            }
          }
        }
      });
    }

    const tabla = Object.values(stats).sort((a: any, b: any) => {
      if (b.pts !== a.pts) return b.pts - a.pts;
      const difA = a.pf - a.pc;
      const difB = b.pf - b.pc;
      if (difB !== difA) return difB - difA;
      return b.pf - a.pf;
    });

    setTablaPosiciones(aplicarAjustesPosiciones(categoria, tabla));
    setCargandoPosiciones(false);
  };

  const manejarCambioFecha = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const nuevaFecha = e.target.value;
    setFechaSeleccionada(nuevaFecha);
    setParteCalendario(1);
    const sedesDeNuevaFecha = Array.from(new Set(partidos.filter(p => p.fecha === nuevaFecha).map(p => p.lugar).filter(Boolean))) as string[];
    if (sedesDeNuevaFecha.length > 0) {
      setSedeSeleccionada(sedesDeNuevaFecha[0]);
    } else {
      setSedeSeleccionada('');
    }
  };

  const formatearFechaParaSelect = (fechaStr: string) => {
    if (!fechaStr) return "";
    const [year, month, day] = fechaStr.split('-');
    return `${day}/${month}/${year}`;
  };

  const formatearFechaCabecera = (fechaStr: string) => {
    if (!fechaStr) return "";
    const [year, month, day] = fechaStr.split('-');
    const dateObj = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
    const diasSemana = ["DOMINGO", "LUNES", "MARTES", "MIÉRCOLES", "JUEVES", "VIERNES", "SÁBADO"];
    const nombreDia = diasSemana[dateObj.getDay()];
    const yearCorto = year.substring(2);
    return `${nombreDia} ${day}/${month}/${yearCorto}`;
  };

  const formatearHora = (horaStr: string) => {
    if (!horaStr) return "";
    let [h, m] = horaStr.split(':');
    let horaNum = parseInt(h, 10);
    const ampm = horaNum >= 12 ? 'PM' : 'AM';
    horaNum = horaNum % 12 || 12;
    return `${horaNum}:${m} ${ampm}`;
  };

  const convertirUrlADataUrl = async (url: string): Promise<string | null> => {
    try {
      const res = await fetch(url, { mode: 'cors' });
      if (!res.ok) return null;
      const blob = await res.blob();
      return await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });
    } catch {
      return null;
    }
  };

  const exportarElementoAPng = async (el: HTMLElement): Promise<string> => {
    const imgs = Array.from(el.querySelectorAll('img'));
    const originales: Array<{ img: HTMLImageElement; src: string }> = [];

    await Promise.all(
      imgs.map(async (img) => {
        const srcActual = img.getAttribute('src') || '';
        if (!srcActual || srcActual.startsWith('data:')) {
          if (!img.complete) {
            await new Promise((r) => {
              img.onload = r;
              img.onerror = r;
            });
          }
          return;
        }
        const dataUrl = await convertirUrlADataUrl(srcActual);
        if (dataUrl) {
          originales.push({ img, src: srcActual });
          img.src = dataUrl;
          try {
            await img.decode();
          } catch {
            // Ignorar si el navegador no soporta decode en dataUrl
          }
        } else if (!img.complete) {
          await new Promise((r) => {
            img.onload = r;
            img.onerror = r;
          });
        }
      })
    );

    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

    try {
      return await toPng(el, {
        cacheBust: false,
        quality: 1,
        pixelRatio: 1,
      });
    } finally {
      originales.forEach(({ img, src }) => {
        img.src = src;
      });
    }
  };

  const descargarImagenCalendario = async () => {
    if (graficaRef.current === null) return;
    setGenerando(true);
    try {
      const dataUrl = await exportarElementoAPng(graficaRef.current);
      const link = document.createElement('a');
      const sufijo = esCalendarioDosPartes ? `_Parte_${parteCalendario}_de_2` : '';
      link.download = `Juegos_${sedeSeleccionada}_${fechaSeleccionada}${sufijo}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Error al generar la imagen', err);
      alert('Hubo un error al generar la gráfica.');
    } finally {
      setGenerando(false);
    }
  };

  const descargarAmbasPartesCalendario = async () => {
    if (!graficaRef.current || !esCalendarioDosPartes) return;
    setGenerando(true);
    try {
      setParteCalendario(1);
      await new Promise(r => setTimeout(r, 450));
      const dataUrl1 = await exportarElementoAPng(graficaRef.current);
      const link1 = document.createElement('a');
      link1.download = `Juegos_${sedeSeleccionada}_${fechaSeleccionada}_Parte_1_de_2.png`;
      link1.href = dataUrl1;
      link1.click();

      setParteCalendario(2);
      await new Promise(r => setTimeout(r, 550));
      const dataUrl2 = await exportarElementoAPng(graficaRef.current);
      const link2 = document.createElement('a');
      link2.download = `Juegos_${sedeSeleccionada}_${fechaSeleccionada}_Parte_2_de_2.png`;
      link2.href = dataUrl2;
      link2.click();
    } catch (err) {
      console.error('Error al descargar ambas partes del calendario', err);
      alert('Hubo un error al generar una de las imágenes del calendario.');
    } finally {
      setGenerando(false);
    }
  };

  // Lógica de detección y particionado de Tabla de Posiciones
  const esStory = formatoPosiciones === '1080x1920';
  const limiteEquiposPorImagen = esStory ? 10 : 8;

  // Si soloClasificados está activo y la categoría tiene zona definida, se filtran estrictamente los clasificados
  const equiposBase = (soloClasificados && limiteClasificados > 0)
    ? tablaPosiciones.slice(0, limiteClasificados)
    : tablaPosiciones;

  const detectaExcesoEquipos = equiposBase.length > limiteEquiposPorImagen;
  const esModoDosPartes = modoDivision === 'forzar_2' 
    ? true 
    : modoDivision === 'forzar_1' 
      ? false 
      : detectaExcesoEquipos;

  const calcularCorteOptimo = () => {
    if (cortePersonalizado !== null && cortePersonalizado > 0 && cortePersonalizado < equiposBase.length) {
      return cortePersonalizado;
    }
    const total = equiposBase.length;
    // Si la categoría tiene zona de clasificados definida (ej: 8 en U10/U12/U14, 4 en U16/U18)
    // El corte de la Parte 1 debe ser EXACTAMENTE el límite de clasificados.
    if (limiteClasificados > 0 && limiteClasificados < total) {
      return limiteClasificados;
    }
    return Math.ceil(total / 2);
  };

  const corteParte1 = calcularCorteOptimo();

  const equiposAMostrar = esModoDosPartes
    ? (partePosiciones === 1 ? equiposBase.slice(0, corteParte1) : equiposBase.slice(corteParte1))
    : equiposBase.slice(0, limiteEquiposPorImagen);

  const offsetPosicion = (esModoDosPartes && partePosiciones === 2) ? corteParte1 : 0;

  const numEquiposMostrados = equiposAMostrar.length;
  const rowHeightClass = esStory 
    ? (numEquiposMostrados >= 10 ? 'h-[88px]' : numEquiposMostrados >= 7 ? 'h-[96px]' : 'h-[102px]')
    : (numEquiposMostrados >= 8 ? 'h-[78px]' : numEquiposMostrados >= 6 ? 'h-[86px]' : 'h-[90px]');
  const rowGapClass = esStory
    ? (numEquiposMostrados >= 10 ? 'gap-2.5' : numEquiposMostrados >= 7 ? 'gap-3.5' : 'gap-4')
    : (numEquiposMostrados >= 8 ? 'gap-2' : numEquiposMostrados >= 6 ? 'gap-2.5' : 'gap-3');

  const descargarImagenPosiciones = async (parteForzada?: number) => {
    if (graficaPosicionesRef.current === null) return;
    setGenerando(true);
    try {
      const parteNum = parteForzada !== undefined ? parteForzada : (esModoDosPartes ? partePosiciones : undefined);
      const dataUrl = await exportarElementoAPng(graficaPosicionesRef.current);
      const link = document.createElement('a');
      const nombreCat = categoriaPosiciones.replace(/\s+/g, '_');
      const sufijoParte = parteNum !== undefined ? `_Parte_${parteNum}_de_2` : '';
      link.download = `Tabla_Posiciones_${nombreCat}${sufijoParte}_${formatoPosiciones}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Error al generar la imagen de posiciones', err);
      alert('Hubo un error al generar la gráfica de la tabla.');
    } finally {
      setGenerando(false);
    }
  };

  const descargarAmbasPartes = async () => {
    if (!graficaPosicionesRef.current || !esModoDosPartes) return;
    setGenerando(true);
    try {
      // 1. Renderizar y descargar Parte 1
      setPartePosiciones(1);
      await new Promise(r => setTimeout(r, 450));
      
      const dataUrl1 = await exportarElementoAPng(graficaPosicionesRef.current);
      const link1 = document.createElement('a');
      const nombreCat = categoriaPosiciones.replace(/\s+/g, '_');
      link1.download = `Tabla_Posiciones_${nombreCat}_Parte_1_de_2_${formatoPosiciones}.png`;
      link1.href = dataUrl1;
      link1.click();

      // 2. Renderizar y descargar Parte 2
      setPartePosiciones(2);
      await new Promise(r => setTimeout(r, 550));

      const dataUrl2 = await exportarElementoAPng(graficaPosicionesRef.current);
      const link2 = document.createElement('a');
      link2.download = `Tabla_Posiciones_${nombreCat}_Parte_2_de_2_${formatoPosiciones}.png`;
      link2.href = dataUrl2;
      link2.click();

    } catch (err) {
      console.error('Error al descargar ambas partes', err);
      alert('Hubo un error al generar una de las imágenes.');
    } finally {
      setGenerando(false);
    }
  };

  const descargarImagenPlayoffs = async () => {
    if (graficaPlayoffsRef.current === null) return;
    setGenerando(true);
    try {
      const dataUrl = await exportarElementoAPng(graficaPlayoffsRef.current);
      const link = document.createElement('a');
      link.download = `Llave_Playoffs_${categoriaPlayoffs}_${formatoPlayoffs}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Error al generar la gráfica de playoffs', err);
      alert('Hubo un error al generar la gráfica de playoffs.');
    } finally {
      setGenerando(false);
    }
  };

  const descargarImagenCampeon = async () => {
    if (graficaCampeonRef.current === null) return;
    setGenerando(true);
    try {
      const dataUrl = await exportarElementoAPng(graficaCampeonRef.current);
      const link = document.createElement('a');
      const nombreCat = categoriaCampeon.replace(/\s+/g, '_');
      const prefijo = tipoReconocimiento === 'campeon' ? 'Campeon' : 'Subcampeon';
      link.download = `${prefijo}_${nombreCat}_${formatoCampeon}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Error al generar la gráfica de campeón', err);
      alert('Hubo un error al generar la gráfica de campeón.');
    } finally {
      setGenerando(false);
    }
  };

  const campeonSeleccionado = equiposCategoriaCampeon.find((e) => String(e.id) === campeonId) || null;
  const subcampeonSeleccionado = equiposCategoriaCampeon.find((e) => String(e.id) === subcampeonId) || null;

  const sedesResultadosDisponibles = Array.from(
    new Set(partidosFinalizadosRes.filter((p) => p.fecha === fechaResultadosSel).map((p) => p.lugar).filter(Boolean))
  ) as string[];
  const resultadosAMostrar = partidosFinalizadosRes.filter(
    (p) => p.fecha === fechaResultadosSel && (!sedeResultadosSel || p.lugar === sedeResultadosSel)
  );

  const descargarImagenResultados = async () => {
    if (graficaResultadosRef.current === null) return;
    setGenerando(true);
    try {
      const dataUrl = await exportarElementoAPng(graficaResultadosRef.current);
      const link = document.createElement('a');
      link.download = `Resultados_${sedeResultadosSel || 'Jornada'}_${fechaResultadosSel}_${formatoResultados}.png`;
      link.href = dataUrl;
      link.click();
    } catch (err) {
      console.error('Error al generar gráfica de resultados', err);
      alert('Hubo un error al generar la gráfica de resultados.');
    } finally {
      setGenerando(false);
    }
  };

  const sedesDisponibles = Array.from(new Set(partidos.filter(p => p.fecha === fechaSeleccionada).map(p => p.lugar).filter(Boolean))) as string[];
  const partidosDelDiaSede = partidos.filter(p => p.fecha === fechaSeleccionada && p.lugar === sedeSeleccionada);
  const limitePartidosPorImagen = 4;
  const detectaExcesoPartidos = partidosDelDiaSede.length > limitePartidosPorImagen;
  const esCalendarioDosPartes = modoDivisionCalendario === 'forzar_2'
    ? partidosDelDiaSede.length >= 2
    : modoDivisionCalendario === 'forzar_1'
      ? false
      : detectaExcesoPartidos;
  const corteCalendario = Math.ceil(partidosDelDiaSede.length / 2);
  const partidosAMostrar = esCalendarioDosPartes
    ? (parteCalendario === 1 ? partidosDelDiaSede.slice(0, corteCalendario) : partidosDelDiaSede.slice(corteCalendario))
    : partidosDelDiaSede;

  return (
    <div className="min-h-screen bg-gray-100 p-4 md:p-8">
      <link href="https://fonts.googleapis.com/css2?family=Anton&family=Oswald:wght@700&family=Montserrat:wght@800;900&display=swap" rel="stylesheet" />

      {/* ENCABEZADO Y SELECTOR DE PESTAÑAS */}
      <div className="max-w-6xl mx-auto mb-6">
        <div className="flex flex-col sm:flex-row justify-between items-center mb-4 gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-black text-gray-900 uppercase tracking-tight">
              Generador de Gráficas para Instagram
            </h1>
            <p className="text-gray-500 font-bold text-sm">
              Crea imágenes oficiales listas para publicar en historias y feed.
            </p>
          </div>
          <a href="/registro-partidos" className="text-sm bg-gray-200 hover:bg-gray-300 text-gray-800 font-black px-4 py-2 rounded-xl transition-colors">
            ← Volver al Panel
          </a>
        </div>

        {/* SELECTOR DE PESTAÑAS */}
        <div className="flex bg-white p-1.5 rounded-2xl shadow-sm border border-gray-200">
          <button
            onClick={() => setModo('calendario')}
            className={`flex-1 py-3 px-3 rounded-xl font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 ${
              modo === 'calendario'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            <span>📅</span> Calendario
          </button>
          <button
            onClick={() => setModo('resultados')}
            className={`flex-1 py-3 px-3 rounded-xl font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 ${
              modo === 'resultados'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            <span>📊</span> Resultados
          </button>
          <button
            onClick={() => setModo('posiciones')}
            className={`flex-1 py-3 px-4 rounded-xl font-black text-xs md:text-sm uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
              modo === 'posiciones'
                ? 'bg-blue-600 text-white shadow-md'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            <span>🏆</span> Tabla de Posiciones
          </button>
          <button
            onClick={() => setModo('playoffs')}
            className={`flex-1 py-3 px-4 rounded-xl font-black text-xs md:text-sm uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
              modo === 'playoffs'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            <span>🔥</span> Llave de Playoffs
          </button>
          <button
            onClick={() => setModo('campeon')}
            className={`flex-1 py-3 px-4 rounded-xl font-black text-xs md:text-sm uppercase tracking-wider transition-all flex items-center justify-center gap-2 ${
              modo === 'campeon'
                ? 'bg-gradient-to-r from-yellow-400 to-amber-500 text-slate-950 shadow-md'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
            }`}
          >
            <span>👑</span> Campeón
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto flex flex-col lg:flex-row gap-8">
        
        {/* ==================================================== */}
        {/* PANEL DE CONTROLES (IZQUIERDA)                      */}
        {/* ==================================================== */}
        <div className="w-full lg:w-1/3 bg-white p-6 rounded-2xl shadow-sm border border-gray-200 flex flex-col h-fit">
          
          {modo === 'calendario' ? (
            /* CONTROLES PARA CALENDARIO */
            <>
              <h2 className="text-lg font-black text-gray-900 mb-4 uppercase border-b pb-2">
                Ajustes de Partidos
              </h2>
              {cargando ? (
                <p className="text-gray-500 font-bold animate-pulse">Cargando fechas y partidos...</p>
              ) : (
                <div className="flex flex-col gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Fecha</label>
                    <select 
                      className="w-full border border-gray-300 rounded-lg p-2.5 font-bold text-sm"
                      value={fechaSeleccionada}
                      onChange={manejarCambioFecha}
                    >
                      {fechas.map(f => <option key={f} value={f}>{formatearFechaParaSelect(f)}</option>)}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Sede (Cancha)</label>
                    <select 
                      className="w-full border border-gray-300 rounded-lg p-2.5 font-bold text-sm"
                      value={sedeSeleccionada}
                      onChange={(e) => {
                        setSedeSeleccionada(e.target.value);
                        setParteCalendario(1);
                      }}
                    >
                      {sedesDisponibles.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Color del Fondo</label>
                    <select 
                      className="w-full border border-gray-300 rounded-lg p-2.5 font-bold text-sm"
                      value={fondoUrl}
                      onChange={(e) => setFondoUrl(e.target.value)}
                    >
                      <option value="/fondo-amarillo.png">🟡 Fondo Amarillo Oficial</option>
                      <option value="/fondo-azul.png">🔵 Fondo Azul Oficial</option>
                      <option value="/fondo-verde.png">🟢 Fondo Verde Oficial</option>
                    </select>
                  </div>

                  <div className="mt-1 p-3.5 bg-blue-50 border border-blue-200 rounded-xl">
                    <p className="text-xs text-blue-900 font-bold">
                      🏀 <strong>{partidosDelDiaSede.length}</strong> partidos programados para esta sede y día.
                    </p>
                  </div>

                  {/* DETECCIÓN Y CONTROL DE DIVISIÓN EN 2 IMÁGENES PARA CALENDARIO */}
                  {partidosDelDiaSede.length > 0 && (
                    <div className="flex flex-col gap-3 border-t border-gray-200 pt-3">
                      {detectaExcesoPartidos ? (
                        <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-3.5 text-amber-950 shadow-sm">
                          <div className="flex items-center gap-2 font-black text-xs uppercase tracking-wide text-amber-800">
                            <span className="text-base">⚡</span>
                            <span>División Automática: 2 Imágenes</span>
                          </div>
                          <p className="text-[11px] text-amber-800 mt-1 font-semibold leading-relaxed">
                            Hay <span className="font-black text-amber-950">{partidosDelDiaSede.length} partidos</span> (máximo ideal: {limitePartidosPorImagen} por imagen). Se dividió en <strong>2 imágenes</strong> ({corteCalendario} y {partidosDelDiaSede.length - corteCalendario} juegos) para que no se vean amontonados.
                          </p>
                        </div>
                      ) : (
                        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 text-emerald-800 text-[11px] font-bold">
                          ✅ Cabe cómodamente en 1 sola imagen ({partidosDelDiaSede.length} de máx. {limitePartidosPorImagen} partidos).
                        </div>
                      )}

                      {esCalendarioDosPartes && (
                        <div className="bg-gray-50 border border-gray-200 rounded-2xl p-3">
                          <div className="flex justify-between items-center mb-2">
                            <label className="text-xs font-black text-gray-800 uppercase tracking-tight">
                              Imagen a Visualizar / Descargar
                            </label>
                            <span className="text-[10px] font-black uppercase text-purple-700 bg-purple-100 px-2.5 py-0.5 rounded-full border border-purple-200">
                              Parte {parteCalendario} de 2
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => setParteCalendario(1)}
                              className={`py-2.5 px-3 rounded-xl font-black text-xs uppercase border-2 transition-all flex flex-col items-center gap-1 text-center ${
                                parteCalendario === 1
                                  ? 'border-purple-600 bg-purple-50 text-purple-900 shadow-sm'
                                  : 'border-gray-200 text-gray-600 hover:border-gray-300 bg-white'
                              }`}
                            >
                              <span>📄 Parte 1</span>
                              <span className="text-[10px] font-bold text-gray-500">
                                Juegos 1 al {corteCalendario}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setParteCalendario(2)}
                              className={`py-2.5 px-3 rounded-xl font-black text-xs uppercase border-2 transition-all flex flex-col items-center gap-1 text-center ${
                                parteCalendario === 2
                                  ? 'border-purple-600 bg-purple-50 text-purple-900 shadow-sm'
                                  : 'border-gray-200 text-gray-600 hover:border-gray-300 bg-white'
                              }`}
                            >
                              <span>📄 Parte 2</span>
                              <span className="text-[10px] font-bold text-gray-500">
                                Juegos {corteCalendario + 1} al {partidosDelDiaSede.length}
                              </span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {esCalendarioDosPartes ? (
                    <div className="flex flex-col gap-2 mt-2">
                      <button 
                        onClick={descargarImagenCalendario}
                        disabled={generando || partidosAMostrar.length === 0}
                        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white font-black py-3.5 rounded-xl shadow-md uppercase transition-all flex justify-center items-center gap-2 text-xs"
                      >
                        {generando ? 'Generando PNG...' : `📥 Descargar Parte ${parteCalendario} de 2`}
                      </button>
                      <button 
                        onClick={descargarAmbasPartesCalendario}
                        disabled={generando || partidosDelDiaSede.length === 0}
                        className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 disabled:bg-gray-300 text-white font-black py-3 rounded-xl shadow-md uppercase transition-all flex justify-center items-center gap-2 text-xs"
                      >
                        {generando ? 'Procesando ambas...' : '📦 Descargar Ambas Imágenes (Parte 1 y 2)'}
                      </button>
                    </div>
                  ) : (
                    <button 
                      onClick={descargarImagenCalendario}
                      disabled={generando || partidosAMostrar.length === 0}
                      className="mt-4 w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white font-black py-4 rounded-xl shadow-md uppercase transition-all flex justify-center items-center gap-2 text-sm"
                    >
                      {generando ? 'Generando PNG...' : '📥 Descargar Gráfica (PNG)'}
                    </button>
                  )}
                </div>
              )}
            </>
          ) : modo === 'resultados' ? (
            /* CONTROLES PARA RESULTADOS DE JORNADA */
            <>
              <h2 className="text-xl font-black text-gray-900 uppercase mb-4 flex items-center gap-2">
                <span>📊</span> Resultados de Jornada
              </h2>
              <div className="flex flex-col gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">1. Fecha</label>
                  <select
                    className="w-full border-2 border-gray-300 rounded-xl p-2.5 font-bold text-sm"
                    value={fechaResultadosSel}
                    onChange={(e) => {
                      const f = e.target.value;
                      setFechaResultadosSel(f);
                      const sedesF = Array.from(new Set(partidosFinalizadosRes.filter((p) => p.fecha === f).map((p) => p.lugar).filter(Boolean))) as string[];
                      setSedeResultadosSel(sedesF[0] || '');
                    }}
                  >
                    {fechasResultados.map((f) => <option key={f} value={f}>{formatearFechaParaSelect(f)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">2. Sede / Cancha</label>
                  <select
                    className="w-full border-2 border-gray-300 rounded-xl p-2.5 font-bold text-sm"
                    value={sedeResultadosSel}
                    onChange={(e) => setSedeResultadosSel(e.target.value)}
                  >
                    {sedesResultadosDisponibles.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" onClick={() => setFormatoResultados('1080x1920')} className={`py-2 rounded-xl font-black text-xs uppercase border-2 ${formatoResultados === '1080x1920' ? 'border-emerald-600 bg-emerald-50 text-emerald-800' : 'border-gray-200 text-gray-600'}`}>
                    📱 Historia
                  </button>
                  <button type="button" onClick={() => setFormatoResultados('1080x1440')} className={`py-2 rounded-xl font-black text-xs uppercase border-2 ${formatoResultados === '1080x1440' ? 'border-emerald-600 bg-emerald-50 text-emerald-800' : 'border-gray-200 text-gray-600'}`}>
                    🖼️ Feed
                  </button>
                </div>
                <select className="w-full border-2 border-gray-300 rounded-xl p-2.5 font-bold text-sm" value={fondoResultados} onChange={(e) => setFondoResultados(e.target.value)}>
                  <option value="dark_premium">🏀 Dark Mode Premium</option>
                  <option value="/fondo-amarillo.png">🟡 Fondo Amarillo Oficial</option>
                  <option value="/fondo-azul.png">🔵 Fondo Azul Oficial</option>
                  <option value="/fondo-verde.png">🟢 Fondo Verde Oficial</option>
                </select>
                <button
                  onClick={descargarImagenResultados}
                  disabled={generando || resultadosAMostrar.length === 0}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-300 text-white font-black py-4 rounded-xl shadow-lg uppercase text-sm"
                >
                  {generando ? 'Generando PNG...' : `📥 Descargar Resultados (${formatoResultados})`}
                </button>
              </div>
            </>
          ) : modo === 'posiciones' ? (
            /* CONTROLES PARA TABLA DE POSICIONES */
            <>
              <h2 className="text-lg font-black text-gray-900 mb-4 uppercase border-b pb-2 flex items-center justify-between">
                <span>Ajustes de Tabla</span>
                <span className="text-xs text-blue-600 font-bold">Resumida</span>
              </h2>

              <div className="flex flex-col gap-4">
                
                {/* Categoría */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Categoría</label>
                  <select 
                    className="w-full border-2 border-gray-300 focus:border-blue-500 rounded-xl p-2.5 font-bold text-sm outline-none"
                    value={categoriaPosiciones}
                    onChange={(e) => {
                      const nuevaCat = e.target.value;
                      setCategoriaPosiciones(nuevaCat);
                      setLimiteClasificados(obtenerLimiteClasificados(nuevaCat));
                      setPartePosiciones(1);
                      setCortePersonalizado(null);
                    }}
                  >
                    {CATEGORIAS.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>

                {/* Formato de Imagen */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Formato para Instagram</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setFormatoPosiciones('1080x1920');
                        setPartePosiciones(1);
                      }}
                      className={`py-2.5 px-2 rounded-xl font-black text-xs uppercase border-2 transition-all flex flex-col items-center gap-1 ${
                        formatoPosiciones === '1080x1920'
                          ? 'border-blue-600 bg-blue-50 text-blue-800 shadow-sm'
                          : 'border-gray-200 text-gray-600 hover:border-gray-300'
                      }`}
                    >
                      <span className="text-base">📱</span>
                      <span>Historia / Reel</span>
                      <span className="text-[10px] text-gray-400 font-semibold">1080 x 1920</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setFormatoPosiciones('1080x1440');
                        setPartePosiciones(1);
                      }}
                      className={`py-2.5 px-2 rounded-xl font-black text-xs uppercase border-2 transition-all flex flex-col items-center gap-1 ${
                        formatoPosiciones === '1080x1440'
                          ? 'border-blue-600 bg-blue-50 text-blue-800 shadow-sm'
                          : 'border-gray-200 text-gray-600 hover:border-gray-300'
                      }`}
                    >
                      <span className="text-base">🖼️</span>
                      <span>Feed Retrato</span>
                      <span className="text-[10px] text-gray-400 font-semibold">1080 x 1440</span>
                    </button>
                  </div>
                </div>

                {/* Fondo Visual */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Estilo / Fondo</label>
                  <select 
                    className="w-full border-2 border-gray-300 focus:border-blue-500 rounded-xl p-2.5 font-bold text-sm outline-none"
                    value={fondoPosiciones}
                    onChange={(e) => setFondoPosiciones(e.target.value)}
                  >
                    <option value="dark_premium">🏀 Dark Mode Premium (Duela Azul Noche)</option>
                    <option value="/fondo-amarillo.png">🟡 Fondo Amarillo Oficial</option>
                    <option value="/fondo-azul.png">🔵 Fondo Azul Oficial</option>
                    <option value="/fondo-verde.png">🟢 Fondo Verde Oficial</option>
                  </select>
                </div>

                {/* Fase / Temporada */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Título de la Fase</label>
                  <input 
                    type="text"
                    className="w-full border-2 border-gray-300 focus:border-blue-500 rounded-xl p-2.5 font-bold text-sm outline-none uppercase"
                    value={tituloFase}
                    onChange={(e) => setTituloFase(e.target.value)}
                    placeholder="Ej: TEMPORADA REGULAR 2026-2"
                  />
                </div>

                {/* Línea de Clasificación a Playoffs */}
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Zona de Clasificación</label>
                  <select 
                    className="w-full border-2 border-gray-300 focus:border-blue-500 rounded-xl p-2.5 font-bold text-sm outline-none"
                    value={limiteClasificados}
                    onChange={(e) => setLimiteClasificados(parseInt(e.target.value, 10))}
                  >
                    <option value={8}>Top 8 (Clasifican a Cuartos de Final)</option>
                    <option value={6}>Top 6 (Clasifican a Playoffs)</option>
                    <option value={4}>Top 4 (Clasifican a Semifinales)</option>
                    <option value={0}>Sin línea divisoria</option>
                  </select>
                </div>

                {/* Filtro: Mostrar Solo Clasificados vs Todos los Equipos */}
                {limiteClasificados > 0 && (
                  <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-3">
                    <label className="flex items-center gap-2.5 cursor-pointer font-black text-xs text-blue-900 uppercase">
                      <input 
                        type="checkbox" 
                        checked={soloClasificados}
                        onChange={(e) => setSoloClasificados(e.target.checked)}
                        className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 accent-blue-600"
                      />
                      <span>Mostrar solo los {limiteClasificados} clasificados</span>
                    </label>
                    <p className="text-[11px] text-blue-700 mt-1 font-semibold leading-tight">
                      {soloClasificados 
                        ? `Activo: Muestra únicamente los ${limiteClasificados} clasificados en 1 sola imagen.`
                        : `Inactivo: Muestra todos los ${tablaPosiciones.length} equipos divididos en partes.`}
                    </p>
                  </div>
                )}

                {/* DETECCIÓN Y CONTROL DE DIVISIÓN EN 2 IMÁGENES */}
                {equiposBase.length > 0 && (
                  <div className="flex flex-col gap-3 mt-1 border-t border-gray-200 pt-3">
                    {detectaExcesoEquipos ? (
                      <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-3.5 text-amber-950 shadow-sm">
                        <div className="flex items-center gap-2 font-black text-xs uppercase tracking-wide text-amber-800">
                          <span className="text-base">⚡</span>
                          <span>Detección Automática: 2 Imágenes</span>
                        </div>
                        <p className="text-[11px] text-amber-800 mt-1 font-semibold leading-relaxed">
                          Esta lista cuenta con <span className="font-black text-amber-950">{equiposBase.length} equipos</span> (el límite ideal en {esStory ? 'Historia' : 'Feed'} es {limiteEquiposPorImagen}). 
                          Se divide automáticamente en <strong>2 imágenes</strong> para que todos los clubes, logos y estadísticas se vean con máxima nitidez.
                        </p>
                      </div>
                    ) : (
                      <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-2.5 text-emerald-800 text-[11px] font-bold flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <span>✅</span>
                          <span>{soloClasificados ? `Mostrando solo los ${limiteClasificados} clasificados en 1 imagen.` : `Cabe en 1 sola imagen (${equiposBase.length} de máx. ${limiteEquiposPorImagen} equipos).`}</span>
                        </span>
                      </div>
                    )}

                    {/* Selector de Parte 1 / Parte 2 */}
                    {esModoDosPartes && (
                      <div className="bg-gray-50 border border-gray-200 rounded-2xl p-3">
                        <div className="flex justify-between items-center mb-2">
                          <label className="text-xs font-black text-gray-800 uppercase tracking-tight">
                            Imagen a Visualizar / Descargar
                          </label>
                          <span className="text-[10px] font-black uppercase text-purple-700 bg-purple-100 px-2.5 py-0.5 rounded-full border border-purple-200">
                            Parte {partePosiciones} de 2
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setPartePosiciones(1)}
                            className={`py-2.5 px-3 rounded-xl font-black text-xs uppercase border-2 transition-all flex flex-col items-center gap-1 text-center ${
                              partePosiciones === 1
                                ? 'border-purple-600 bg-purple-50 text-purple-900 shadow-sm'
                                : 'border-gray-200 text-gray-600 hover:border-gray-300 bg-white'
                            }`}
                          >
                            <span className="flex items-center gap-1">
                              <span>📄</span>
                              <span>Parte 1</span>
                            </span>
                            <span className="text-[10px] font-bold text-gray-500">
                              Puestos 1 al {corteParte1} ({corteParte1} equipos)
                            </span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setPartePosiciones(2)}
                            className={`py-2.5 px-3 rounded-xl font-black text-xs uppercase border-2 transition-all flex flex-col items-center gap-1 text-center ${
                              partePosiciones === 2
                                ? 'border-purple-600 bg-purple-50 text-purple-900 shadow-sm'
                                : 'border-gray-200 text-gray-600 hover:border-gray-300 bg-white'
                            }`}
                          >
                            <span className="flex items-center gap-1">
                              <span>📄</span>
                              <span>Parte 2</span>
                            </span>
                            <span className="text-[10px] font-bold text-gray-500">
                              Puestos {corteParte1 + 1} al {tablaPosiciones.length} ({tablaPosiciones.length - corteParte1} equipos)
                            </span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                <div className="mt-1 p-3 bg-gray-50 border border-gray-200 rounded-xl text-xs text-gray-600 font-bold flex justify-between items-center">
                  <span>Equipos cargados:</span>
                  <span className="text-blue-600 font-black text-sm">
                    {tablaPosiciones.length} {soloClasificados ? `(Mostrando solo ${equiposAMostrar.length} clasificados)` : esModoDosPartes ? `(Mostrando ${equiposAMostrar.length} en Parte ${partePosiciones})` : ''}
                  </span>
                </div>

                {/* Botones de Descarga */}
                {esModoDosPartes ? (
                  <div className="flex flex-col gap-2 mt-2">
                    <button 
                      onClick={() => descargarImagenPosiciones()}
                      disabled={generando || tablaPosiciones.length === 0}
                      className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white font-black py-3.5 rounded-xl shadow-lg uppercase transition-all flex justify-center items-center gap-2 text-xs tracking-wide"
                    >
                      {generando ? 'Generando PNG...' : `📥 Descargar Parte ${partePosiciones} de 2 (${formatoPosiciones})`}
                    </button>

                    <button 
                      onClick={descargarAmbasPartes}
                      disabled={generando || tablaPosiciones.length === 0}
                      className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 disabled:bg-gray-300 text-white font-black py-3 rounded-xl shadow-md uppercase transition-all flex justify-center items-center gap-2 text-xs tracking-wide"
                      title="Genera y descarga consecutivamente la Parte 1 y la Parte 2"
                    >
                      {generando ? 'Procesando ambas...' : `📦 Descargar Ambas Imágenes (Parte 1 y 2)`}
                    </button>
                  </div>
                ) : (
                  <button 
                    onClick={() => descargarImagenPosiciones()}
                    disabled={generando || tablaPosiciones.length === 0}
                    className="mt-3 w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white font-black py-4 rounded-xl shadow-lg uppercase transition-all flex justify-center items-center gap-2 text-sm tracking-wide"
                  >
                    {generando ? 'Generando PNG...' : `📥 Descargar Tabla (${formatoPosiciones})`}
                  </button>
                )}

              </div>
            </>
          ) : modo === 'playoffs' ? (
            /* CONTROLES PARA LLAVE DE PLAYOFFS */
            <>
              <h2 className="text-xl font-black text-gray-900 uppercase mb-4 flex items-center gap-2">
                <span>🔥</span> Llave de Playoffs
              </h2>
              <div className="flex flex-col gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">1. Categoría</label>
                  <div className="grid grid-cols-2 gap-2">
                    {CATEGORIAS_PLAYOFF.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategoriaPlayoffs(cat)}
                        className={`py-2.5 px-2 rounded-xl font-black text-xs uppercase border-2 transition-all ${
                          categoriaPlayoffs === cat
                            ? 'border-amber-500 bg-amber-50 text-amber-950 shadow-sm'
                            : 'border-gray-200 text-gray-600 hover:border-gray-300'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">2. Formato de Instagram</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setFormatoPlayoffs('1080x1920')}
                      className={`py-2.5 px-3 rounded-xl font-black text-xs uppercase border-2 transition-all flex flex-col items-center gap-1 ${
                        formatoPlayoffs === '1080x1920'
                          ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-sm'
                          : 'border-gray-200 text-gray-600 hover:border-gray-300'
                      }`}
                    >
                      <span>📱 Historia</span>
                      <span className="text-[10px] font-bold text-gray-400">1080 x 1920</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormatoPlayoffs('1080x1440')}
                      className={`py-2.5 px-3 rounded-xl font-black text-xs uppercase border-2 transition-all flex flex-col items-center gap-1 ${
                        formatoPlayoffs === '1080x1440'
                          ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-sm'
                          : 'border-gray-200 text-gray-600 hover:border-gray-300'
                      }`}
                    >
                      <span>🖼️ Post Feed</span>
                      <span className="text-[10px] font-bold text-gray-400">1080 x 1440</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">3. Estilo / Fondo</label>
                  <select
                    className="w-full border-2 border-gray-300 focus:border-blue-500 rounded-xl p-2.5 font-bold text-sm outline-none"
                    value={fondoPlayoffs}
                    onChange={(e) => setFondoPlayoffs(e.target.value)}
                  >
                    <option value="dark_premium">🏀 Dark Mode Premium (Duela Azul Noche)</option>
                    <option value="/fondo-amarillo.png">🟡 Fondo Amarillo Oficial</option>
                    <option value="/fondo-azul.png">🔵 Fondo Azul Oficial</option>
                    <option value="/fondo-verde.png">🟢 Fondo Verde Oficial</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">4. Subtítulo / Fase</label>
                  <input
                    type="text"
                    className="w-full border-2 border-gray-300 focus:border-blue-500 rounded-xl p-2.5 font-bold text-sm outline-none uppercase"
                    value={tituloPlayoffs}
                    onChange={(e) => setTituloPlayoffs(e.target.value)}
                    placeholder="Ej: PLAYOFFS 2026-2"
                  />
                </div>

                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-[11px] text-amber-900 font-semibold leading-relaxed">
                  {categoriaPlayoffs.includes('U16') ? (
                    <>
                      <strong>Cruces de Semifinal (Top 4):</strong><br />
                      • <strong>Semifinal 1:</strong> 1° vs 4°<br />
                      • <strong>Semifinal 2:</strong> 2° vs 3°
                    </>
                  ) : (
                    <>
                      <strong>Cruces Oficiales (Top 8):</strong><br />
                      • <strong>Llave A:</strong> Ganador (1° vs 8°) vs Ganador (4° vs 5°)<br />
                      • <strong>Llave B:</strong> Ganador (2° vs 7°) vs Ganador (3° vs 6°)
                    </>
                  )}
                </div>

                <button
                  onClick={descargarImagenPlayoffs}
                  disabled={generando || !llavePlayoffs}
                  className="mt-2 w-full bg-amber-500 hover:bg-amber-600 disabled:bg-gray-300 text-slate-950 font-black py-4 rounded-xl shadow-lg uppercase transition-all flex justify-center items-center gap-2 text-sm tracking-wide"
                >
                  {generando ? 'Generando PNG...' : `📥 Descargar Llave ${categoriaPlayoffs} (${formatoPlayoffs})`}
                </button>
              </div>
            </>
          ) : (
            /* CONTROLES PARA GRÁFICA DE CAMPEÓN */
            <>
              <h2 className="text-xl font-black text-gray-900 uppercase mb-4 flex items-center gap-2">
                <span>👑</span> Flyer Campeón / Subcampeón
              </h2>
              <div className="flex flex-col gap-4">
                {/* Selector Campeón vs Subcampeón */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setTipoReconocimiento('campeon')}
                    className={`py-2.5 px-3 rounded-xl font-black text-xs uppercase border-2 transition-all ${
                      tipoReconocimiento === 'campeon'
                        ? 'border-amber-500 bg-amber-50 text-amber-950 shadow-sm'
                        : 'border-gray-200 text-gray-600 hover:border-gray-300'
                    }`}
                  >
                    🥇 Campeón (Oro)
                  </button>
                  <button
                    type="button"
                    onClick={() => setTipoReconocimiento('subcampeon')}
                    className={`py-2.5 px-3 rounded-xl font-black text-xs uppercase border-2 transition-all ${
                      tipoReconocimiento === 'subcampeon'
                        ? 'border-slate-600 bg-slate-100 text-slate-900 shadow-sm'
                        : 'border-gray-200 text-gray-600 hover:border-gray-300'
                    }`}
                  >
                    🥈 Subcampeón (Plata)
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">1. Categoría</label>
                  <div className="grid grid-cols-2 gap-2">
                    {CATEGORIAS_PLAYOFF.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategoriaCampeon(cat)}
                        className={`py-2.5 px-2 rounded-xl font-black text-xs uppercase border-2 transition-all ${
                          categoriaCampeon === cat
                            ? 'border-amber-500 bg-amber-50 text-amber-950 shadow-sm'
                            : 'border-gray-200 text-gray-600 hover:border-gray-300'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {estadoFinalInfo && (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-2.5 text-[11px] text-amber-900 font-semibold">
                    🏆 {estadoFinalInfo}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">2. Equipo Campeón</label>
                  <select
                    className="w-full border-2 border-amber-400 focus:border-amber-500 rounded-xl p-2.5 font-bold text-sm outline-none bg-amber-50/40"
                    value={campeonId}
                    onChange={(e) => setCampeonId(e.target.value)}
                  >
                    {equiposCategoriaCampeon.map((eq) => (
                      <option key={eq.id} value={eq.id}>{eq.nombre}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">3. Formato para Instagram</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setFormatoCampeon('1080x1920')}
                      className={`py-2.5 px-3 rounded-xl font-black text-xs uppercase border-2 transition-all flex flex-col items-center gap-1 ${
                        formatoCampeon === '1080x1920'
                          ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-sm'
                          : 'border-gray-200 text-gray-600 hover:border-gray-300'
                      }`}
                    >
                      <span>📱 Historia</span>
                      <span className="text-[10px] font-bold text-gray-400">1080 x 1920</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormatoCampeon('1080x1440')}
                      className={`py-2.5 px-3 rounded-xl font-black text-xs uppercase border-2 transition-all flex flex-col items-center gap-1 ${
                        formatoCampeon === '1080x1440'
                          ? 'border-blue-600 bg-blue-50 text-blue-700 shadow-sm'
                          : 'border-gray-200 text-gray-600 hover:border-gray-300'
                      }`}
                    >
                      <span>🖼️ Post Feed</span>
                      <span className="text-[10px] font-bold text-gray-400">1080 x 1440</span>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 uppercase mb-1">4. Estilo / Fondo</label>
                  <select
                    className="w-full border-2 border-gray-300 focus:border-blue-500 rounded-xl p-2.5 font-bold text-sm outline-none"
                    value={fondoCampeon}
                    onChange={(e) => setFondoCampeon(e.target.value)}
                  >
                    <option value="nba_pro">🏟️ NBA Finals Pro (Arena + Reflectores)</option>
                    <option value="dark_premium">🏀 Dark Mode Premium</option>
                    <option value="/fondo-amarillo.png">🟡 Fondo Amarillo Oficial</option>
                    <option value="/fondo-azul.png">🔵 Fondo Azul Oficial</option>
                    <option value="/fondo-verde.png">🟢 Fondo Verde Oficial</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Título</label>
                    <input
                      type="text"
                      className="w-full border-2 border-gray-300 rounded-xl p-2 font-bold text-xs uppercase outline-none"
                      value={tituloCampeon}
                      onChange={(e) => setTituloCampeon(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Subtítulo</label>
                    <input
                      type="text"
                      className="w-full border-2 border-gray-300 rounded-xl p-2 font-bold text-xs uppercase outline-none"
                      value={subtituloCampeon}
                      onChange={(e) => setSubtituloCampeon(e.target.value)}
                    />
                  </div>
                </div>

                {/* Marcador opcional de la Final */}
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-3 flex flex-col gap-2">
                  <label className="flex items-center gap-2 cursor-pointer font-black text-xs text-gray-800 uppercase">
                    <input
                      type="checkbox"
                      checked={mostrarMarcadorFinal}
                      onChange={(e) => setMostrarMarcadorFinal(e.target.checked)}
                      className="w-4 h-4 accent-amber-500"
                    />
                    <span>Mostrar marcador de la Final</span>
                  </label>
                  {mostrarMarcadorFinal && (
                    <>
                      <div>
                        <label className="block text-[10px] font-bold text-gray-500 uppercase mb-0.5">Subcampeón</label>
                        <select
                          className="w-full border border-gray-300 rounded-lg p-1.5 font-bold text-xs"
                          value={subcampeonId}
                          onChange={(e) => setSubcampeonId(e.target.value)}
                        >
                          {equiposCategoriaCampeon.map((eq) => (
                            <option key={eq.id} value={eq.id}>{eq.nombre}</option>
                          ))}
                        </select>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-bold text-gray-500 uppercase mb-0.5">Pts Campeón</label>
                          <input
                            type="number"
                            className="w-full border border-gray-300 rounded-lg p-1.5 font-bold text-xs"
                            value={puntosCampeon}
                            onChange={(e) => setPuntosCampeon(e.target.value)}
                            placeholder="Ej: 48"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-gray-500 uppercase mb-0.5">Pts Subcampeón</label>
                          <input
                            type="number"
                            className="w-full border border-gray-300 rounded-lg p-1.5 font-bold text-xs"
                            value={puntosSubcampeon}
                            onChange={(e) => setPuntosSubcampeon(e.target.value)}
                            placeholder="Ej: 42"
                          />
                        </div>
                      </div>
                    </>
                  )}
                </div>

                <button
                  onClick={descargarImagenCampeon}
                  disabled={generando || !campeonSeleccionado}
                  className="mt-1 w-full bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-500 hover:to-amber-600 disabled:bg-gray-300 text-slate-950 font-black py-4 rounded-xl shadow-lg uppercase transition-all flex justify-center items-center gap-2 text-sm tracking-wide"
                >
                  {generando
                    ? 'Generando PNG...'
                    : `📥 Descargar ${tipoReconocimiento === 'campeon' ? 'Campeón' : 'Subcampeón'} ${categoriaCampeon} (${formatoCampeon})`}
                </button>
              </div>
            </>
          )}

        </div>

        {/* ==================================================== */}
        {/* PREVIEW DEL LIENZO (DERECHA)                        */}
        {/* ==================================================== */}
        <div className="w-full lg:w-2/3 bg-gray-900/10 rounded-2xl overflow-hidden flex flex-col justify-center items-center relative border-4 border-dashed border-gray-300 min-h-[850px] p-4">
          
          <div className="absolute top-4 left-4 bg-gray-900/80 backdrop-blur-md text-white px-3.5 py-1.5 rounded-full text-xs font-black z-20 shadow-md flex items-center gap-1.5">
            <span>👁️ Vista Previa</span>
            <span className="text-blue-400">
              ({modo === 'calendario' ? '1080 x 1440 px' : modo === 'playoffs' ? `${formatoPlayoffs} px` : modo === 'campeon' ? `${formatoCampeon} px` : `${formatoPosiciones} px`})
            </span>
          </div>

          {modo === 'calendario' ? (
            /* LIENZO DE CALENDARIO */
            <div style={{ transform: 'scale(0.5)', transformOrigin: 'center center' }} className="flex justify-center items-center my-auto">
              <div 
                ref={graficaRef}
                className="relative overflow-hidden shadow-2xl bg-gray-900 shrink-0"
                style={{ width: '1080px', height: '1440px', backgroundImage: `url(${fondoUrl})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
              >
                {/* Cinta rosa de fecha */}
                <div className="absolute top-[295px] left-[585px] -translate-x-1/2 z-20 w-full text-center">
                  <h2 className="text-[37px] text-white font-black uppercase tracking-widest leading-none" style={{ fontFamily: '"Oswald", sans-serif' }}>
                    {formatearFechaCabecera(fechaSeleccionada)}
                  </h2>
                </div>
                
                {/* Cancha */}
                <div className="absolute top-[357px] left-[585px] -translate-x-1/2 z-20 w-full text-center flex flex-col items-center">
                  <span className="font-bold text-black text-[42px] tracking-tight leading-tight">
                    {sedeSeleccionada ? (
                      sedeSeleccionada.toLowerCase().startsWith('cancha:')
                        ? sedeSeleccionada
                        : sedeSeleccionada.toLowerCase().startsWith('cancha ')
                          ? `Cancha: ${sedeSeleccionada.slice(7)}`
                          : `Cancha: ${sedeSeleccionada}`
                    ) : ''}
                  </span>
                  {esCalendarioDosPartes && (
                    <span className="mt-1 bg-slate-900 text-yellow-400 font-black text-[18px] px-5 py-0.5 rounded-full uppercase tracking-widest shadow">
                      PARTE {parteCalendario} DE 2
                    </span>
                  )}
                </div>

                {/* LISTA DE PARTIDOS */}
                <div className={`absolute ${esCalendarioDosPartes ? 'top-[475px]' : 'top-[460px]'} left-[110px] w-[970px] px-[60px] flex flex-col ${partidosAMostrar.length <= 3 ? 'gap-14' : 'gap-10'} z-10`}>
                  {partidosAMostrar.map((p, index) => {
                    let catCorta = p.categoria;
                    if (catCorta.includes("Femenino")) catCorta = catCorta.replace("Femenino", "FEM");
                    if (catCorta.includes("Masculino")) catCorta = catCorta.replace("Masculino", "MASC");
                    const isLongCat = catCorta.length > 3;
                    const tieneBadgeFase =
                      p.fase_torneo === 'Cuartos de Final' ||
                      p.fase_torneo === 'Semifinal' ||
                      p.fase_torneo === 'Semifinales' ||
                      p.fase_torneo === 'Final';

                    return (
                      <div key={p.id || index} className="bg-white rounded-full shadow-md w-full h-[116px] flex items-center justify-between relative mt-4">
                        <div className="absolute -top-7 left-1/2 -translate-x-1/2 bg-white px-6 py-0.5 rounded-t-xl z-20">
                          <span className="text-[#0E6CA8] font-black text-[26px] tracking-wide">{formatearHora(p.hora)}</span>
                        </div>

                        <div className="flex items-center gap-4 w-[39%] h-full">
                          <div className="w-[145px] h-[145px] -ml-[30px] shrink-0 bg-white rounded-full p-2 shadow-sm flex items-center justify-center">
                            {p.local?.logo_url ? (
                              <img 
                                src={p.local.logo_url} 
                                crossOrigin="anonymous" 
                                alt={p.local.nombre} 
                                className="w-full h-full object-contain"
                              />
                            ) : (
                              <div className="w-full h-full bg-gray-100 rounded-full flex items-center justify-center text-gray-400 font-black text-4xl">L</div>
                            )}
                          </div>
                          <span className="text-[#0E6CA8] font-black text-[25px] leading-tight uppercase line-clamp-2 pr-2">{p.local?.nombre || 'Local'}</span>
                        </div>
                        
                        <div className={`flex flex-col items-center justify-center shrink-0 w-[22%] ${tieneBadgeFase ? 'pt-3' : 'pt-2'}`}>
                          <span
                            className={`text-black font-black whitespace-nowrap leading-none tracking-wide ${
                              tieneBadgeFase
                                ? (isLongCat ? 'text-[28px]' : 'text-[46px]')
                                : (isLongCat ? 'text-[34px]' : 'text-[58px]')
                            }`}
                            style={{ fontFamily: '"Impact", sans-serif' }}
                          >
                            <span className="text-[#E91B58]">{catCorta.charAt(0)}</span>{catCorta.slice(1)}
                          </span>
                          {p.fase_torneo === 'Cuartos de Final' && (
                            <span className="mt-1 bg-amber-400 text-slate-950 font-black text-[12px] px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-sm whitespace-nowrap border border-amber-500">
                              🏆 4TOS FINAL
                            </span>
                          )}
                          {(p.fase_torneo === 'Semifinal' || p.fase_torneo === 'Semifinales') && (
                            <span className="mt-1 bg-amber-400 text-slate-950 font-black text-[12px] px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-sm whitespace-nowrap border border-amber-500">
                              🏆 SEMIFINAL
                            </span>
                          )}
                          {p.fase_torneo === 'Final' && (
                            <span className="mt-1 bg-amber-400 text-slate-950 font-black text-[12px] px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow-sm whitespace-nowrap border border-amber-500">
                              🏆 GRAN FINAL
                            </span>
                          )}
                        </div>
                        
                        <div className="flex items-center justify-end gap-4 w-[39%] h-full text-right">
                          <span className="text-[#0E6CA8] font-black text-[25px] leading-tight uppercase line-clamp-2 pl-2">{p.visitante?.nombre || 'Visitante'}</span>
                          <div className="w-[145px] h-[145px] -mr-[30px] shrink-0 bg-white rounded-full p-2 shadow-sm flex items-center justify-center">
                            {p.visitante?.logo_url ? (
                              <img 
                                src={p.visitante.logo_url} 
                                crossOrigin="anonymous" 
                                alt={p.visitante.nombre} 
                                className="w-full h-full object-contain"
                              />
                            ) : (
                              <div className="w-full h-full bg-gray-100 rounded-full flex items-center justify-center text-gray-400 font-black text-4xl">V</div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : modo === 'resultados' ? (
            /* LIENZO DE RESULTADOS DE JORNADA */
            <div
              style={{
                transform: formatoResultados === '1080x1920' ? 'scale(0.38)' : 'scale(0.48)',
                transformOrigin: 'center center',
              }}
              className="flex justify-center items-center my-auto"
            >
              <div ref={graficaResultadosRef}>
                <GraficaResultados
                  fechaTexto={formatearFechaCabecera(fechaResultadosSel)}
                  sede={sedeResultadosSel}
                  partidos={resultadosAMostrar}
                  esStory={formatoResultados === '1080x1920'}
                  fondo={fondoResultados}
                  tituloFase={tituloFase}
                />
              </div>
            </div>
          ) : modo === 'posiciones' ? (
            /* ==================================================== */
            /* LIENZO DE TABLA DE POSICIONES (EXPORTABLE)           */
            /* ==================================================== */
            <div 
              style={{ 
                transform: esStory ? 'scale(0.38)' : 'scale(0.48)', 
                transformOrigin: 'center center' 
              }} 
              className="flex justify-center items-center my-auto"
            >
              <div 
                ref={graficaPosicionesRef}
                className="relative overflow-hidden shadow-2xl shrink-0 flex flex-col justify-between"
                style={{ 
                  width: '1080px', 
                  height: esStory ? '1920px' : '1440px',
                  background: fondoPosiciones === 'dark_premium'
                    ? 'radial-gradient(circle at 50% 15%, #1e293b 0%, #0f172a 50%, #020617 100%)'
                    : `url(${fondoPosiciones}) center/cover no-repeat`
                }}
              >
                {/* Elementos visuales de fondo para Dark Mode */}
                {fondoPosiciones === 'dark_premium' && (
                  <>
                    <div className="absolute -top-32 -right-32 w-96 h-96 bg-blue-600/15 rounded-full blur-3xl pointer-events-none"></div>
                    <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-yellow-500/10 rounded-full blur-3xl pointer-events-none"></div>
                    <div className="absolute inset-0 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:32px_32px] opacity-10 pointer-events-none"></div>
                  </>
                )}

                {/* 1. ENCABEZADO DE LA GRÁFICA */}
                <div className={`w-full px-16 ${esStory ? 'pt-28 pb-6' : 'pt-16 pb-4'} flex flex-col items-center relative z-10`}>
                  
                  {/* Logo Principal Oficial Libalnna como Cabeza de la Imagen */}
                  <div className="flex flex-col items-center">
                    <img 
                      src="/logo-libalnna-header.png" 
                      alt="LIBALNNA - Todos Juegan, Todos Crecen" 
                      className={`${esStory ? 'h-[145px]' : 'h-[105px]'} w-auto object-contain drop-shadow-2xl`}
                    />
                    {tituloFase && (
                      <div className="flex flex-col items-center mt-3 mb-1">
                        <span className="text-yellow-400 font-black text-[20px] tracking-[0.35em] uppercase drop-shadow-md">
                          {tituloFase}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Título Principal */}
                  <h1 
                    className="text-white font-black uppercase tracking-tight text-center leading-none drop-shadow-xl mt-1"
                    style={{ 
                      fontSize: esStory ? '70px' : '58px',
                      fontFamily: '"Oswald", sans-serif'
                    }}
                  >
                    TABLA DE POSICIONES
                  </h1>

                  {/* Badge de Categoría */}
                  <div className="mt-3.5 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 text-white font-black px-9 py-2 rounded-full shadow-xl border-2 border-white/30 flex items-center gap-3">
                    <span className="text-yellow-400 text-2xl">🏀</span>
                    <span 
                      className={`${esStory ? 'text-[32px]' : 'text-[28px]'} tracking-widest uppercase`}
                      style={{ fontFamily: '"Montserrat", sans-serif' }}
                    >
                      CATEGORÍA {categoriaPosiciones}
                    </span>
                  </div>

                  {/* Indicador de Clasificados o Parte 1 / Parte 2 */}
                  {soloClasificados && limiteClasificados > 0 ? (
                    <div className="mt-2.5 bg-yellow-500/15 backdrop-blur-md px-6 py-1.5 rounded-full border border-yellow-400/30 shadow-lg flex items-center gap-2">
                      <span className="text-yellow-400 font-black text-[18px] uppercase tracking-wider">
                        ⭐ ZONA DE CLASIFICACIÓN • PUESTOS 1 AL {limiteClasificados}
                      </span>
                    </div>
                  ) : esModoDosPartes ? (
                    <div className="mt-2.5 bg-white/10 backdrop-blur-md px-6 py-1.5 rounded-full border border-white/20 shadow-lg flex items-center gap-3">
                      <span className="text-yellow-400 font-black text-[19px] uppercase tracking-wider">
                        PARTE {partePosiciones} DE 2
                      </span>
                      <span className="text-white/40">•</span>
                      <span className="text-white font-bold text-[17px] uppercase tracking-wide">
                        PUESTOS {partePosiciones === 1 ? `1 AL ${corteParte1}` : `${corteParte1 + 1} AL ${tablaPosiciones.length}`}
                      </span>
                    </div>
                  ) : null}

                </div>

                {/* 2. TABLA RESUMIDA (ÁREA CENTRAL) */}
                <div className={`w-full px-16 flex-1 flex flex-col justify-start relative z-10 ${esStory ? 'mt-4' : 'mt-2'}`}>
                  
                  {/* Encabezados de Columna */}
                  <div className="w-full flex items-center px-6 py-2.5 mb-3 text-white/80 font-black text-[22px] uppercase tracking-wider border-b-2 border-white/20">
                    <div className="w-[85px] text-center">POS</div>
                    <div className="flex-1 text-left pl-4">CLUB / EQUIPO</div>
                    <div className="w-[95px] text-center">PJ</div>
                    <div className="w-[95px] text-center text-emerald-400">PG</div>
                    <div className="w-[95px] text-center text-rose-400">PP</div>
                    <div className="w-[125px] text-center text-yellow-400">PTS</div>
                  </div>

                  {/* Filas de Equipos */}
                  {cargandoPosiciones ? (
                    <div className="py-20 text-center text-white/60 font-black text-3xl animate-pulse">
                      Calculando Posiciones...
                    </div>
                  ) : tablaPosiciones.length === 0 ? (
                    <div className="py-20 text-center text-white/50 font-bold text-2xl bg-white/5 rounded-3xl border border-white/10 p-8 my-auto">
                      No hay equipos o partidos registrados en esta categoría.
                    </div>
                  ) : (
                    <div className={`flex flex-col ${rowGapClass}`}>
                      {equiposAMostrar.map((eq, index) => {
                        const pos = offsetPosicion + index + 1;
                        const esTopPlayoffs = limiteClasificados > 0 && pos <= limiteClasificados;

                        // Estilos de medalla / posición
                        let bgPos = 'bg-slate-900 text-white';
                        if (pos === 1) bgPos = 'bg-gradient-to-br from-yellow-400 to-amber-600 text-slate-950 font-black shadow-lg';
                        else if (pos === 2) bgPos = 'bg-gradient-to-br from-slate-200 to-slate-400 text-slate-900 font-black shadow-md';
                        else if (pos === 3) bgPos = 'bg-gradient-to-br from-amber-600 to-amber-800 text-white font-black shadow-md';

                        return (
                          <div key={eq.id}>
                            <div 
                              className={`w-full rounded-2xl flex items-center px-5 shadow-lg border transition-all ${rowHeightClass} ${
                                fondoPosiciones === 'dark_premium'
                                  ? 'bg-white/95 text-slate-900 border-white/30'
                                  : 'bg-white text-slate-900 border-gray-200'
                              }`}
                            >
                              {/* POSICIÓN */}
                              <div className="w-[85px] flex items-center justify-center shrink-0">
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-2xl ${bgPos}`}>
                                  {pos}
                                </div>
                              </div>

                              {/* EQUIPO (LOGO + NOMBRE) */}
                              <div className="flex-1 flex items-center gap-4 pl-3 overflow-hidden">
                                <div className="w-14 h-14 bg-white rounded-full p-1 border-2 border-gray-200 shadow-sm shrink-0 flex items-center justify-center overflow-hidden">
                                  {eq.logo_url ? (
                                    <img 
                                      src={eq.logo_url}
                                      crossOrigin="anonymous"
                                      alt={eq.nombre}
                                      className="w-full h-full object-contain"
                                    />
                                  ) : (
                                    <span className="text-gray-400 font-black text-2xl">{eq.nombre?.charAt(0)}</span>
                                  )}
                                </div>
                                <span className="font-black text-slate-950 text-[26px] leading-tight uppercase truncate">
                                  {eq.nombre}
                                </span>
                              </div>

                              {/* PJ */}
                              <div className="w-[95px] text-center font-bold text-slate-600 text-[28px]">
                                {eq.pj}
                              </div>

                              {/* PG */}
                              <div className="w-[95px] text-center font-black text-emerald-600 text-[30px]">
                                {eq.jg}
                              </div>

                              {/* PP */}
                              <div className="w-[95px] text-center font-bold text-rose-500 text-[28px]">
                                {eq.jp}
                              </div>

                              {/* PTS (DESTACADO) */}
                              <div className="w-[125px] flex items-center justify-center shrink-0">
                                <div className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white font-black text-[30px] px-5 py-1 rounded-xl shadow-md min-w-[70px] text-center border border-blue-400">
                                  {eq.pts}
                                </div>
                              </div>
                            </div>

                            {/* LÍNEA DE PLAYOFFS */}
                            {limiteClasificados > 0 && pos === limiteClasificados && pos < tablaPosiciones.length && (
                              <div className="flex items-center gap-3 my-2 px-2">
                                <div className="flex-1 h-[2px] bg-gradient-to-r from-transparent via-yellow-400 to-transparent"></div>
                                <span className="text-yellow-400 text-[13px] font-black uppercase tracking-widest bg-yellow-400/10 px-3 py-0.5 rounded-full border border-yellow-400/30">
                                  ⭐ ZONA DE CLASIFICACIÓN A PLAYOFFS ⭐
                                </span>
                                <div className="flex-1 h-[2px] bg-gradient-to-r from-transparent via-yellow-400 to-transparent"></div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                </div>

                {/* 3. PIE DE PÁGINA (BRANDING Y PATROCINADORES / ALIADOS) */}
                <div className={`w-full px-16 ${esStory ? 'pb-28 pt-6' : 'pb-16 pt-5'} flex flex-col items-center justify-center relative z-10 border-t border-white/15`}>
                  {/* Frase superior */}
                  <span className="text-white/60 font-bold text-[14px] uppercase tracking-[0.25em] mb-3.5">
                    Presentado por:
                  </span>

                  {/* Logos centrados */}
                  <div className="flex items-center justify-center gap-12">
                    <img 
                      src="/logo-29once-white.png" 
                      alt="29Once Medios" 
                      className={`${esStory ? 'h-[50px]' : 'h-[38px]'} w-auto object-contain drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)]`}
                    />
                    <img 
                      src="/logo-yesdan-white.png" 
                      alt="Yesdan" 
                      className={`${esStory ? 'h-[50px]' : 'h-[38px]'} w-auto object-contain drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)]`}
                    />
                  </div>
                </div>

              </div>
            </div>
          ) : modo === 'playoffs' ? (
            /* ==================================================== */
            /* LIENZO DE LLAVE DE PLAYOFFS (EXPORTABLE)             */
            /* ==================================================== */
            cargandoPlayoffs || !llavePlayoffs ? (
              <div className="text-gray-500 font-black uppercase tracking-widest animate-pulse">
                Cargando llave de {categoriaPlayoffs}...
              </div>
            ) : (
              <div
                style={{
                  transform: formatoPlayoffs === '1080x1920' ? 'scale(0.38)' : 'scale(0.48)',
                  transformOrigin: 'center center',
                }}
                className="flex justify-center items-center my-auto"
              >
                <div ref={graficaPlayoffsRef}>
                  <GraficaLlavePlayoffs
                    llave={llavePlayoffs}
                    esStory={formatoPlayoffs === '1080x1920'}
                    fondo={fondoPlayoffs}
                    tituloFase={tituloPlayoffs}
                  />
                </div>
              </div>
            )
          ) : (
            /* ==================================================== */
            /* LIENZO DE GRÁFICA DE CAMPEÓN (EXPORTABLE)            */
            /* ==================================================== */
            <div
              style={{
                transform: formatoCampeon === '1080x1920' ? 'scale(0.38)' : 'scale(0.48)',
                transformOrigin: 'center center',
              }}
              className="flex justify-center items-center my-auto"
            >
              <div ref={graficaCampeonRef}>
                <GraficaCampeon
                  tipoReconocimiento={tipoReconocimiento}
                  categoria={categoriaCampeon}
                  equipoPrincipal={tipoReconocimiento === 'campeon' ? campeonSeleccionado : subcampeonSeleccionado}
                  equipoRival={tipoReconocimiento === 'campeon' ? subcampeonSeleccionado : campeonSeleccionado}
                  puntosPrincipal={tipoReconocimiento === 'campeon' ? puntosCampeon : puntosSubcampeon}
                  puntosRival={tipoReconocimiento === 'campeon' ? puntosSubcampeon : puntosCampeon}
                  mostrarMarcador={mostrarMarcadorFinal}
                  tituloPrincipal={tituloCampeon}
                  subtitulo={subtituloCampeon}
                  sedeFecha={sedeFechaFinal}
                  esStory={formatoCampeon === '1080x1920'}
                  fondo={fondoCampeon}
                />
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
