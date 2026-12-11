/**
 * Utilidades para ordenamiento de categorías deportivas de la liga.
 * Orden ascendente: U8, U10, U12, U14, U16 Femenino, U16 Masculino, U18, U20, etc.
 */

export function compararCategorias(a: string, b: string): number {
  if (a === b) return 0;
  if (a === 'Todas') return -1;
  if (b === 'Todas') return 1;

  // Extraer el número de la categoría (ej: "U8" -> 8, "U10" -> 10, "U16 Femenino" -> 16)
  const numA = parseInt(a.replace(/\D/g, ''), 10);
  const numB = parseInt(b.replace(/\D/g, ''), 10);

  const hasNumA = !isNaN(numA);
  const hasNumB = !isNaN(numB);

  if (hasNumA && hasNumB) {
    if (numA !== numB) {
      return numA - numB;
    }
    // Si tienen el mismo número (ej: U16 Femenino vs U16 Masculino)
    return a.localeCompare(b);
  }

  // Las que tienen número van antes que las que no tienen (ej: "Libre")
  if (hasNumA && !hasNumB) return -1;
  if (!hasNumA && hasNumB) return 1;

  return a.localeCompare(b);
}

export function ordenarCategorias(categorias: string[]): string[] {
  if (!Array.isArray(categorias)) return [];
  return [...categorias].sort(compararCategorias);
}

/**
 * Retorna el número de equipos que clasifican a Playoffs según la categoría:
 * - U10: 8 clasificados (Cuartos de final)
 * - U12: 8 clasificados (Cuartos de final)
 * - U14: 8 clasificados (Cuartos de final)
 * - U16 (Femenino y Masculino): 4 clasificados (Semifinales)
 * - U18 / U20: 4 clasificados
 * - U8: 0 (Formativa / Recreativa)
 */
export function obtenerLimiteClasificados(categoria: string): number {
  if (!categoria) return 0;
  const cat = categoria.trim();
  if (cat === 'U10' || cat === 'U12' || cat === 'U14') return 8;
  if (cat.includes('U16')) return 4;
  if (cat === 'U18' || cat === 'U20') return 4;
  return 0;
}

/**
 * Retorna el nombre de la fase a la que avanzan los clasificados
 */
export function obtenerNombreFaseClasificacion(categoria: string): string {
  const limite = obtenerLimiteClasificados(categoria);
  if (limite === 8) return 'Cuartos de Final';
  if (limite === 4) return 'Semifinales';
  return 'Playoffs';
}

/**
 * Indica si un partido pertenece a la Ronda Regular (y por lo tanto suma en la tabla de posiciones).
 * Excluye juegos de postemporada / rondas finales: Cuartos de Final, Semifinales, Final, Tercer Lugar, Playoffs.
 */
export function esPartidoRondaRegular(faseTorneo?: string | null): boolean {
  if (!faseTorneo) return true;
  return !/cuarto|4to|semi|final|playoff|tercer/i.test(faseTorneo);
}

/**
 * Aplica ajustes manuales oficiales de orden en la tabla de posiciones por categoría.
 * - En U10: el 6to pasa a 7mo y el 7mo pasa a 6to.
 * - En U12: el 9no pasa a 8vo y el 8vo pasa a 9no (desempate directo Warriors vs Panteras).
 * - En U14: el 8vo pasa a 6to, el 6to pasa a 7mo y el 7mo pasa a 8vo.
 * - En U16 Femenino: Top 4 oficial -> 1° Luis Terán (13), 2° Roberto Marín (36), 3° El Recreo (31), 4° Esbalrom (11).
 * - En U16 Masculino: Top 4 oficial -> 1° Esbaljom (7), 2° Garabatal (19), 3° Máximo Viloria (9), 4° Cerrajones (35).
 */
export function aplicarAjustesPosiciones<T>(categoria: string, tabla: T[]): T[] {
  if (categoria === 'U10' && tabla.length >= 7) {
    const resultado = [...tabla];
    const sexto = resultado[5];
    const septimo = resultado[6];
    resultado[5] = septimo;
    resultado[6] = sexto;
    return resultado;
  }

  if (categoria === 'U12' && tabla.length >= 9) {
    const resultado = [...tabla];
    const octavo = resultado[7];
    const noveno = resultado[8];
    resultado[7] = noveno;
    resultado[8] = octavo;
    return resultado;
  }

  if (categoria === 'U14' && tabla.length >= 8) {
    const resultado = [...tabla];
    const sexto = resultado[5];
    const septimo = resultado[6];
    const octavo = resultado[7];
    resultado[5] = octavo;
    resultado[6] = sexto;
    resultado[7] = septimo;
    return resultado;
  }

  if (categoria === 'U16 Femenino') {
    const ordenTop4 = [13, 36, 31, 11];
    const top = ordenTop4
      .map((id) => tabla.find((e) => (e as any)?.id === id))
      .filter((e): e is T => Boolean(e));
    const resto = tabla.filter((e) => !ordenTop4.includes((e as any)?.id));
    return [...top, ...resto];
  }

  if (categoria === 'U16 Masculino') {
    const ordenTop4 = [7, 19, 9, 35];
    const top = ordenTop4
      .map((id) => tabla.find((e) => (e as any)?.id === id))
      .filter((e): e is T => Boolean(e));
    const resto = tabla.filter((e) => !ordenTop4.includes((e as any)?.id));
    return [...top, ...resto];
  }

  return tabla;
}

