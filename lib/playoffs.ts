import { supabase } from '@/app/supabase';
import { aplicarAjustesPosiciones } from '@/lib/categorias';

export interface EquipoLlave {
  id: number;
  seed: number;
  nombre: string;
  logo_url?: string | null;
  pts?: number;
  dif?: number;
}

export interface PartidoLlave {
  id?: number;
  etiqueta: string;
  equipoA: EquipoLlave | null;
  equipoB: EquipoLlave | null;
  placeholderA: string;
  placeholderB: string;
  puntosA: number | null;
  puntosB: number | null;
  estado: string;
  fecha?: string | null;
  hora?: string | null;
  lugar?: string | null;
  ganador: EquipoLlave | null;
}

export interface LlavePlayoffs {
  categoria: string;
  cuartos: {
    qf1: PartidoLlave; // 1 vs 8
    qf2: PartidoLlave; // 4 vs 5
    qf3: PartidoLlave; // 2 vs 7
    qf4: PartidoLlave; // 3 vs 6
  };
  semis: {
    sf1: PartidoLlave; // Ganador 1v8 vs Ganador 4v5
    sf2: PartidoLlave; // Ganador 2v7 vs Ganador 3v6
  };
  final: PartidoLlave; // Ganador SF1 vs Ganador SF2
  campeon: EquipoLlave | null;
}

const FASES_PLAYOFF = ['Cuartos de Final', 'Semifinal', 'Semifinales', 'Final'];

function encontrarPartido(
  partidosFase: any[],
  eqA: EquipoLlave | null,
  eqB: EquipoLlave | null
) {
  if (!eqA || !eqB) return null;
  return (
    partidosFase.find(
      (p) =>
        (p.equipo_local_id === eqA.id && p.equipo_visitante_id === eqB.id) ||
        (p.equipo_local_id === eqB.id && p.equipo_visitante_id === eqA.id)
    ) || null
  );
}

function construirCruce(
  etiqueta: string,
  eqA: EquipoLlave | null,
  eqB: EquipoLlave | null,
  placeholderA: string,
  placeholderB: string,
  partidosFase: any[]
): PartidoLlave {
  const partido = encontrarPartido(partidosFase, eqA, eqB);

  if (!partido || !eqA || !eqB) {
    return {
      etiqueta,
      equipoA: eqA,
      equipoB: eqB,
      placeholderA,
      placeholderB,
      puntosA: null,
      puntosB: null,
      estado: 'pendiente',
      fecha: null,
      hora: null,
      lugar: null,
      ganador: null,
    };
  }

  const esALocal = partido.equipo_local_id === eqA.id;
  const puntosA = esALocal ? (partido.puntos_local ?? 0) : (partido.puntos_visitante ?? 0);
  const puntosB = esALocal ? (partido.puntos_visitante ?? 0) : (partido.puntos_local ?? 0);

  let ganador: EquipoLlave | null = null;
  if (partido.estado === 'finalizado') {
    const tipo = partido.tipo_cierre || 'normal';
    if (tipo === 'forfeit_local' || tipo === 'mesa_local' || tipo === 'default_local') {
      ganador = esALocal ? eqB : eqA;
    } else if (tipo === 'forfeit_visitante' || tipo === 'mesa_visitante' || tipo === 'default_visitante') {
      ganador = esALocal ? eqA : eqB;
    } else if (puntosA > puntosB) {
      ganador = eqA;
    } else if (puntosB > puntosA) {
      ganador = eqB;
    }
  }

  return {
    id: partido.id,
    etiqueta,
    equipoA: eqA,
    equipoB: eqB,
    placeholderA,
    placeholderB,
    puntosA: partido.estado === 'finalizado' || partido.estado === 'en curso' ? puntosA : null,
    puntosB: partido.estado === 'finalizado' || partido.estado === 'en curso' ? puntosB : null,
    estado: partido.estado || 'programado',
    fecha: partido.fecha,
    hora: partido.hora,
    lugar: partido.lugar,
    ganador,
  };
}

export async function cargarLlavePlayoffs(categoria: string): Promise<LlavePlayoffs> {
  const [{ data: equiposData }, { data: partidosData }] = await Promise.all([
    supabase.from('equipos').select('id, nombre, logo_url, categorias'),
    supabase.from('partidos').select('*').eq('categoria', categoria),
  ]);

  const equiposCat = (equiposData || []).filter(
    (eq) => Array.isArray(eq.categorias) && eq.categorias.includes(categoria)
  );

  const todosPartidos = partidosData || [];
  const partidosRegulares = todosPartidos.filter(
    (p) => p.estado === 'finalizado' && !FASES_PLAYOFF.includes(p.fase_torneo)
  );

  const stats: Record<number, any> = {};
  equiposCat.forEach((eq) => {
    stats[eq.id] = {
      id: eq.id,
      nombre: eq.nombre,
      logo_url: eq.logo_url,
      pf: 0,
      pc: 0,
      pts: 0,
    };
  });

  partidosRegulares.forEach((p) => {
    const l = stats[p.equipo_local_id];
    const v = stats[p.equipo_visitante_id];
    if (!l || !v) return;
    const pl = p.puntos_local || 0;
    const pv = p.puntos_visitante || 0;
    l.pf += pl;
    l.pc += pv;
    v.pf += pv;
    v.pc += pl;

    const tipo = p.tipo_cierre || 'normal';
    if (tipo === 'forfeit_local' || tipo === 'mesa_local') {
      v.pts += 2;
    } else if (tipo === 'forfeit_visitante' || tipo === 'mesa_visitante') {
      l.pts += 2;
    } else if (tipo === 'doble_forfeit') {
      // 0 puntos a ambos
    } else if (tipo === 'default_local') {
      v.pts += 2;
      l.pts += 1;
    } else if (tipo === 'default_visitante') {
      l.pts += 2;
      v.pts += 1;
    } else if (pl > pv) {
      l.pts += 2;
      v.pts += 1;
    } else if (pv > pl) {
      v.pts += 2;
      l.pts += 1;
    } else {
      l.pts += 1;
      v.pts += 1;
    }
  });

  const tablaOrdenada = Object.values(stats).sort((a: any, b: any) => {
    if (b.pts !== a.pts) return b.pts - a.pts;
    const difA = a.pf - a.pc;
    const difB = b.pf - b.pc;
    if (difB !== difA) return difB - difA;
    return b.pf - a.pf;
  });

  const tablaFinal = aplicarAjustesPosiciones(categoria, tablaOrdenada);
  const top8: EquipoLlave[] = tablaFinal.slice(0, 8).map((eq: any, idx: number) => ({
    id: eq.id,
    seed: idx + 1,
    nombre: eq.nombre,
    logo_url: eq.logo_url,
    pts: eq.pts,
    dif: eq.pf - eq.pc,
  }));

  const partidosCuartos = todosPartidos.filter((p) => p.fase_torneo === 'Cuartos de Final');
  const partidosSemis = todosPartidos.filter(
    (p) => p.fase_torneo === 'Semifinal' || p.fase_torneo === 'Semifinales'
  );
  const partidosFinal = todosPartidos.filter((p) => p.fase_torneo === 'Final');

  const qf1 = construirCruce('Cuarto 1 • 1° vs 8°', top8[0] || null, top8[7] || null, 'Posición 1°', 'Posición 8°', partidosCuartos);
  const qf2 = construirCruce('Cuarto 2 • 4° vs 5°', top8[3] || null, top8[4] || null, 'Posición 4°', 'Posición 5°', partidosCuartos);
  const qf3 = construirCruce('Cuarto 3 • 2° vs 7°', top8[1] || null, top8[6] || null, 'Posición 2°', 'Posición 7°', partidosCuartos);
  const qf4 = construirCruce('Cuarto 4 • 3° vs 6°', top8[2] || null, top8[5] || null, 'Posición 3°', 'Posición 6°', partidosCuartos);

  const sf1 = construirCruce(
    'Semifinal 1',
    qf1.ganador,
    qf2.ganador,
    'Ganador 1° vs 8°',
    'Ganador 4° vs 5°',
    partidosSemis
  );
  const sf2 = construirCruce(
    'Semifinal 2',
    qf3.ganador,
    qf4.ganador,
    'Ganador 2° vs 7°',
    'Ganador 3° vs 6°',
    partidosSemis
  );

  const final = construirCruce(
    'Gran Final',
    sf1.ganador,
    sf2.ganador,
    'Ganador Semifinal 1',
    'Ganador Semifinal 2',
    partidosFinal
  );

  return {
    categoria,
    cuartos: { qf1, qf2, qf3, qf4 },
    semis: { sf1, sf2 },
    final,
    campeon: final.ganador,
  };
}
