import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('Faltan variables de entorno de Supabase.');
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
}

async function obtenerEntrenadorAutenticado(request: Request) {
  const authHeader = request.headers.get('authorization') || '';
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();
  if (!token) return { error: 'Sesión no autorizada.', status: 401 as const };

  const supabase = getAdminClient();
  const { data: userData, error: userErr } = await supabase.auth.getUser(token);
  if (userErr || !userData?.user) {
    return { error: 'Token inválido o sesión expirada.', status: 401 as const };
  }

  const user = userData.user;
  // Buscar por auth_user_id o por correo_electronico
  const { data: entrenador, error: entErr } = await supabase
    .from('entrenadores')
    .select('*, cuerpo_tecnico:cuerpo_tecnico_categoria(*)')
    .or(`auth_user_id.eq.${user.id},correo_electronico.eq.${(user.email || '').toLowerCase()}`)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (entErr || !entrenador) {
    return { error: 'No se encontró una ficha de entrenador vinculada a esta cuenta.', status: 404 as const };
  }

  return { supabase, user, entrenador };
}

// GET: Cargar perfil del entrenador logueado + su cuerpo técnico actual
export async function GET(request: Request) {
  try {
    const res = await obtenerEntrenadorAutenticado(request);
    if ('error' in res) {
      return NextResponse.json({ error: res.error }, { status: res.status });
    }
    return NextResponse.json({ entrenador: res.entrenador });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Error interno.' }, { status: 500 });
  }
}

// PUT: Guardar/Actualizar categorías posibles y cuerpo técnico por categoría del entrenador aprobado
export async function PUT(request: Request) {
  try {
    const res = await obtenerEntrenadorAutenticado(request);
    if ('error' in res) {
      return NextResponse.json({ error: res.error }, { status: res.status });
    }

    const { supabase, entrenador } = res;

    if (entrenador.estado !== 'aprobado') {
      return NextResponse.json(
        { error: 'Tu registro aún no ha sido aprobado por la directiva de LIBALNNA.' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { categorias_posibles, cuerpo_tecnico = [] } = body;

    if (!Array.isArray(categorias_posibles) || categorias_posibles.length === 0) {
      return NextResponse.json(
        { error: 'Debes mantener al menos una categoría seleccionada.' },
        { status: 400 }
      );
    }

    // 1. Actualizar posibles categorías del entrenador
    const { error: updErr } = await supabase
      .from('entrenadores')
      .update({ categorias_posibles })
      .eq('id', entrenador.id);

    if (updErr) {
      return NextResponse.json({ error: updErr.message }, { status: 500 });
    }

    // 2. Reemplazar de forma limpia el cuerpo técnico de este entrenador
    const { error: delErr } = await supabase
      .from('cuerpo_tecnico_categoria')
      .delete()
      .eq('entrenador_id', entrenador.id);

    if (delErr) {
      return NextResponse.json({ error: delErr.message }, { status: 500 });
    }

    const staffValido = (Array.isArray(cuerpo_tecnico) ? cuerpo_tecnico : [])
      .filter(
        (m: any) =>
          m &&
          categorias_posibles.includes(m.categoria) &&
          ['asistente_1', 'asistente_2', 'delegado'].includes(m.rol) &&
          m.nombres?.trim() &&
          m.apellidos?.trim() &&
          m.cedula?.trim()
      )
      .map((m: any) => ({
        entrenador_id: entrenador.id,
        categoria: m.categoria,
        rol: m.rol,
        nombres: m.nombres.trim(),
        apellidos: m.apellidos.trim(),
        cedula: String(m.cedula).trim().toUpperCase(),
        telefono: (m.telefono || '').trim(),
        correo_electronico: (m.correo_electronico || '').trim().toLowerCase(),
        foto_url: m.foto_url || null,
      }));

    if (staffValido.length > 0) {
      const { error: insErr } = await supabase
        .from('cuerpo_tecnico_categoria')
        .insert(staffValido);

      if (insErr) {
        return NextResponse.json({ error: insErr.message }, { status: 500 });
      }
    }

    return NextResponse.json({
      ok: true,
      totalGuardados: staffValido.length,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Error interno.' }, { status: 500 });
  }
}
