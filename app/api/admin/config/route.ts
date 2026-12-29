import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('Faltan variables de entorno de Supabase.');
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
}

async function registrarAuditoria(
  supabase: any,
  accion: string,
  entidad: string,
  entidad_id: string | null,
  detalles: any,
  usuario_email = 'admin'
) {
  await supabase.from('audit_logs').insert([
    { usuario_email, accion, entidad, entidad_id, detalles },
  ]);
}

export async function GET() {
  try {
    const supabase = getAdminClient();
    const [temporadasRes, sedesRes, configRes, logsRes] = await Promise.all([
      supabase.from('temporadas').select('*').order('codigo', { ascending: false }),
      supabase.from('sedes').select('*').order('nombre', { ascending: true }),
      supabase.from('configuracion_liga').select('*'),
      supabase.from('audit_logs').select('*').order('created_at', { ascending: false }).limit(50),
    ]);

    const configMap: Record<string, any> = {};
    (configRes.data || []).forEach((c: any) => {
      configMap[c.clave] = c.valor;
    });

    return NextResponse.json({
      temporadas: temporadasRes.data || [],
      sedes: sedesRes.data || [],
      config: configMap,
      logs: logsRes.data || [],
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Error interno.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { tipo, usuario_email = 'admin' } = body;
    const supabase = getAdminClient();

    if (tipo === 'crear_sede') {
      const nombre = String(body.nombre || '').trim();
      if (!nombre) return NextResponse.json({ error: 'El nombre de la sede es obligatorio.' }, { status: 400 });
      const { data, error } = await supabase
        .from('sedes')
        .insert([{ nombre, direccion: body.direccion?.trim() || null, maps_url: body.maps_url?.trim() || null }])
        .select()
        .single();
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      await registrarAuditoria(supabase, 'CREAR_SEDE', 'sedes', String(data.id), { nombre }, usuario_email);
      return NextResponse.json({ ok: true, sede: data });
    }

    if (tipo === 'crear_temporada') {
      const codigo = String(body.codigo || '').trim();
      const nombre = String(body.nombre || '').trim();
      const categorias = Array.isArray(body.categorias) ? body.categorias : [];
      if (!codigo || !nombre) {
        return NextResponse.json({ error: 'Código y nombre son obligatorios.' }, { status: 400 });
      }
      const { data, error } = await supabase
        .from('temporadas')
        .insert([{ codigo, nombre, categorias, activa: false, estado: 'planificada' }])
        .select()
        .single();
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      await registrarAuditoria(supabase, 'CREAR_TEMPORADA', 'temporadas', codigo, { nombre, categorias }, usuario_email);
      return NextResponse.json({ ok: true, temporada: data });
    }

    if (tipo === 'crear_partido_especial') {
      const {
        categoria,
        equipo_local_id,
        equipo_visitante_id,
        fecha,
        hora,
        lugar,
        fase_torneo,
        estado = 'borrador',
        temporada_codigo = '2026-2',
      } = body;
      if (!categoria || !equipo_local_id || !equipo_visitante_id || !fecha || !fase_torneo) {
        return NextResponse.json({ error: 'Completa categoría, equipos, fecha y fase.' }, { status: 400 });
      }
      if (String(equipo_local_id) === String(equipo_visitante_id)) {
        return NextResponse.json({ error: 'El equipo local y visitante deben ser distintos.' }, { status: 400 });
      }
      const { data, error } = await supabase
        .from('partidos')
        .insert([
          {
            categoria,
            equipo_local_id: Number(equipo_local_id),
            equipo_visitante_id: Number(equipo_visitante_id),
            fecha,
            hora: hora || '00:00:00',
            lugar: lugar?.trim() || 'Por definir',
            fase_torneo,
            estado,
            temporada_codigo,
            puntos_local: 0,
            puntos_visitante: 0,
          },
        ])
        .select()
        .single();
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      await registrarAuditoria(
        supabase,
        'CREAR_PARTIDO_ESPECIAL',
        'partidos',
        String(data.id),
        { categoria, fase_torneo, equipo_local_id, equipo_visitante_id, fecha },
        usuario_email
      );
      return NextResponse.json({ ok: true, partido: data });
    }

    return NextResponse.json({ error: 'Acción POST no reconocida.' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Error interno.' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { tipo, usuario_email = 'admin' } = body;
    const supabase = getAdminClient();

    if (tipo === 'toggle_playoffs_publicos') {
      const habilitado = Boolean(body.habilitado);
      const { error } = await supabase
        .from('configuracion_liga')
        .upsert({ clave: 'playoffs_publicos', valor: { habilitado }, updated_at: new Date().toISOString() });
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      await registrarAuditoria(supabase, 'TOGGLE_PLAYOFFS_PUBLICOS', 'configuracion_liga', 'playoffs_publicos', { habilitado }, usuario_email);
      return NextResponse.json({ ok: true, habilitado });
    }

    if (tipo === 'activar_temporada') {
      const codigo = String(body.codigo || '').trim();
      if (!codigo) return NextResponse.json({ error: 'Código de temporada requerido.' }, { status: 400 });
      await supabase.from('temporadas').update({ activa: false }).neq('codigo', codigo);
      const { error: err1 } = await supabase.from('temporadas').update({ activa: true }).eq('codigo', codigo);
      if (err1) return NextResponse.json({ error: err1.message }, { status: 500 });
      await supabase
        .from('configuracion_liga')
        .upsert({ clave: 'temporada_activa', valor: { codigo }, updated_at: new Date().toISOString() });
      await registrarAuditoria(supabase, 'ACTIVAR_TEMPORADA', 'temporadas', codigo, { codigo }, usuario_email);
      return NextResponse.json({ ok: true, codigo });
    }

    if (tipo === 'actualizar_sede') {
      const { id, nombre, direccion, maps_url, activa } = body;
      const payload: Record<string, any> = {};
      if (nombre !== undefined) payload.nombre = String(nombre).trim();
      if (direccion !== undefined) payload.direccion = direccion ? String(direccion).trim() : null;
      if (maps_url !== undefined) payload.maps_url = maps_url ? String(maps_url).trim() : null;
      if (activa !== undefined) payload.activa = Boolean(activa);
      const { error } = await supabase.from('sedes').update(payload).eq('id', id);
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      await registrarAuditoria(supabase, 'ACTUALIZAR_SEDE', 'sedes', String(id), payload, usuario_email);
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: 'Acción PATCH no reconocida.' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Error interno.' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const tipo = searchParams.get('tipo');
    const id = searchParams.get('id');
    const supabase = getAdminClient();

    if (tipo === 'sede' && id) {
      const { error } = await supabase.from('sedes').delete().eq('id', id);
      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      await registrarAuditoria(supabase, 'ELIMINAR_SEDE', 'sedes', id, {});
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: 'Parámetros inválidos.' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Error interno.' }, { status: 500 });
  }
}
