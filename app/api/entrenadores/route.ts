import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { Resend } from 'resend';

const ADMIN_NOTIFY_EMAIL = process.env.ADMIN_NOTIFY_EMAIL || 'mediosmoises@gmail.com';

function getResendApiKey(): string {
  return String(process.env.RESEND_API_KEY || '')
    .trim()
    .replace(/^RESEND_API_KEY=/i, '')
    .replace(/^['"]|['"]$/g, '')
    .trim();
}

function escapeHtml(val: unknown): string {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function notificarRegistroEntrenador(entrenador: any, originUrl: string): Promise<boolean> {
  const apiKey = getResendApiKey();
  if (!apiKey) {
    console.warn('RESEND_API_KEY no configurada; se omitió el correo de notificación.');
    return false;
  }

  try {
    const resend = new Resend(apiKey);
    const panelUrl = `${originUrl.replace(/\/$/, '')}/panel/entrenadores`;
    const nombreCompleto = `${entrenador.nombres} ${entrenador.apellidos}`.trim();
    const categoriasTexto = Array.isArray(entrenador.categorias_posibles)
      ? entrenador.categorias_posibles.join(', ')
      : '';

    const html = `
      <div style="font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 14px; overflow: hidden; background-color: #ffffff;">
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="height: 6px; border-collapse: collapse;">
          <tr>
            <td style="background-color: #0074c9; width: 25%;"></td>
            <td style="background-color: #ffc306; width: 25%;"></td>
            <td style="background-color: #ed0044; width: 25%;"></td>
            <td style="background-color: #00a83c; width: 25%;"></td>
          </tr>
        </table>
        <div style="background-color: #24282b; color: #ffffff; padding: 22px 26px;">
          <p style="margin: 0 0 4px 0; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: #ffc306; font-weight: 700;">
            LIBALNNA • Temporada ${escapeHtml(entrenador.temporada || '2027-1')}
          </p>
          <h1 style="margin: 0; font-size: 22px; text-transform: uppercase; letter-spacing: 0.5px;">
            Nuevo Entrenador Registrado
          </h1>
        </div>
        <div style="padding: 24px 26px; color: #24282b;">
          <p style="margin: 0 0 16px 0; font-size: 14px; color: #4b5563;">
            Se ha recibido una nueva solicitud de pre-registro (Etapa 1) pendiente de revisión administrativa:
          </p>
          <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse: collapse; font-size: 13px; border: 1px solid #e5e7eb; border-radius: 8px;">
            <tr style="border-bottom: 1px solid #f1f5f9;">
              <td style="padding: 10px 12px; color: #64748b; font-weight: 600; width: 38%;">Entrenador</td>
              <td style="padding: 10px 12px; color: #111827; font-weight: 700;">${escapeHtml(nombreCompleto)}</td>
            </tr>
            <tr style="border-bottom: 1px solid #f1f5f9;">
              <td style="padding: 10px 12px; color: #64748b; font-weight: 600;">Cédula</td>
              <td style="padding: 10px 12px; color: #111827;">${escapeHtml(entrenador.cedula)}</td>
            </tr>
            <tr style="border-bottom: 1px solid #f1f5f9;">
              <td style="padding: 10px 12px; color: #64748b; font-weight: 600;">Teléfono</td>
              <td style="padding: 10px 12px; color: #111827;">${escapeHtml(entrenador.telefono)}</td>
            </tr>
            <tr style="border-bottom: 1px solid #f1f5f9;">
              <td style="padding: 10px 12px; color: #64748b; font-weight: 600;">Correo</td>
              <td style="padding: 10px 12px; color: #111827;">${escapeHtml(entrenador.correo_electronico)}</td>
            </tr>
            <tr style="border-bottom: 1px solid #f1f5f9;">
              <td style="padding: 10px 12px; color: #64748b; font-weight: 600;">Escuela / Club</td>
              <td style="padding: 10px 12px; color: #0074c9; font-weight: 700;">${escapeHtml(entrenador.nombre_escuela)}</td>
            </tr>
            <tr style="border-bottom: 1px solid #f1f5f9;">
              <td style="padding: 10px 12px; color: #64748b; font-weight: 600;">Sede</td>
              <td style="padding: 10px 12px; color: #111827;">${escapeHtml(entrenador.nombre_sede)}</td>
            </tr>
            <tr>
              <td style="padding: 10px 12px; color: #64748b; font-weight: 600;">Posibles Categorías</td>
              <td style="padding: 10px 12px; color: #111827; font-weight: 600;">${escapeHtml(categoriasTexto)}</td>
            </tr>
          </table>
          <div style="margin-top: 22px; text-align: center;">
            <a href="${escapeHtml(panelUrl)}" style="display: inline-block; background-color: #0074c9; color: #ffffff; text-decoration: none; font-weight: 700; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px; padding: 12px 24px; border-radius: 10px;">
              Revisar y Aprobar en el Panel
            </a>
          </div>
        </div>
        <div style="background-color: #f8fafc; padding: 14px 20px; text-align: center; border-top: 1px solid #e5e7eb; font-size: 11px; color: #94a3b8;">
          Notificación automática • Plataforma Oficial LIBALNNA • Registro #${escapeHtml(entrenador.id)}
        </div>
      </div>
    `;

    const { error } = await resend.emails.send({
      from: 'LIBALNNA <notificaciones@29oncemedios.com>',
      to: ADMIN_NOTIFY_EMAIL,
      subject: `Nuevo entrenador registrado: ${nombreCompleto} (${entrenador.nombre_escuela})`,
      html,
    });

    if (error) {
      console.error('Error enviando correo de notificación de entrenador:', error);
      return false;
    }
    return true;
  } catch (err) {
    console.error('Excepción enviando correo de notificación de entrenador:', err);
    return false;
  }
}

async function notificarAprobacionEntrenador(
  entrenador: any,
  passwordInicial: string,
  originUrl: string
): Promise<boolean> {
  const apiKey = getResendApiKey();
  if (!apiKey || !entrenador?.correo_electronico) {
    return false;
  }

  try {
    const resend = new Resend(apiKey);
    const loginUrl = `${originUrl.replace(/\/$/, '')}/login`;
    const nombreCompleto = `${entrenador.nombres} ${entrenador.apellidos}`.trim();

    const html = `
      <div style="font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 14px; overflow: hidden; background-color: #ffffff;">
        <table width="100%" cellpadding="0" cellspacing="0" border="0" style="height: 6px; border-collapse: collapse;">
          <tr>
            <td style="background-color: #0074c9; width: 25%;"></td>
            <td style="background-color: #ffc306; width: 25%;"></td>
            <td style="background-color: #ed0044; width: 25%;"></td>
            <td style="background-color: #00a83c; width: 25%;"></td>
          </tr>
        </table>
        <div style="background-color: #24282b; color: #ffffff; padding: 22px 26px;">
          <p style="margin: 0 0 4px 0; font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: #ffc306; font-weight: 700;">
            LIBALNNA • Portal del Entrenador
          </p>
          <h1 style="margin: 0; font-size: 22px; text-transform: uppercase; letter-spacing: 0.5px;">
            ¡Tu Registro Fue Aprobado!
          </h1>
        </div>
        <div style="padding: 24px 26px; color: #24282b;">
          <p style="margin: 0 0 14px 0; font-size: 14px; color: #374151;">
            Hola <strong>${escapeHtml(nombreCompleto)}</strong>, tu solicitud para <strong>${escapeHtml(entrenador.nombre_escuela)}</strong> ha sido aprobada por la directiva de LIBALNNA.
          </p>
          <p style="margin: 0 0 16px 0; font-size: 14px; color: #4b5563;">
            Ya puedes ingresar al <strong>Portal del Entrenador</strong> para registrar tu cuerpo técnico por categoría usando estas credenciales iniciales:
          </p>
          <table width="100%" cellpadding="0" cellspacing="0" style="border-collapse: collapse; font-size: 13px; border: 1px solid #e5e7eb; background-color: #f8fafc;">
            <tr style="border-bottom: 1px solid #e5e7eb;">
              <td style="padding: 11px 14px; color: #64748b; font-weight: 600; width: 42%;">Usuario (Correo)</td>
              <td style="padding: 11px 14px; color: #111827; font-weight: 700;">${escapeHtml(entrenador.correo_electronico)}</td>
            </tr>
            <tr>
              <td style="padding: 11px 14px; color: #64748b; font-weight: 600;">Contraseña Inicial (Cédula)</td>
              <td style="padding: 11px 14px; color: #0074c9; font-weight: 700; font-size: 15px;">${escapeHtml(passwordInicial)}</td>
            </tr>
          </table>
          <p style="margin: 14px 0 0 0; font-size: 12px; color: #4b5563; background-color: #fffbeb; border: 1px solid #fde68a; padding: 10px 12px; border-radius: 8px;">
            <strong>Importante:</strong> Al iniciar sesión por primera vez, el sistema te pedirá crear tu propia contraseña personal para proteger tu cuenta.
          </p>
          <div style="margin-top: 22px; text-align: center;">
            <a href="${escapeHtml(loginUrl)}" style="display: inline-block; background-color: #0074c9; color: #ffffff; text-decoration: none; font-weight: 700; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px; padding: 12px 26px; border-radius: 10px;">
              Iniciar Sesión en LIBALNNA
            </a>
          </div>
        </div>
        <div style="background-color: #f8fafc; padding: 14px 20px; text-align: center; border-top: 1px solid #e5e7eb; font-size: 11px; color: #94a3b8;">
          Plataforma Oficial LIBALNNA • Temporada ${escapeHtml(entrenador.temporada || '2027-1')}
        </div>
      </div>
    `;

    const { error } = await resend.emails.send({
      from: 'LIBALNNA <notificaciones@29oncemedios.com>',
      to: entrenador.correo_electronico,
      subject: `Acceso aprobado — Portal del Entrenador LIBALNNA (${entrenador.nombre_escuela})`,
      html,
    });

    if (error) {
      console.error('Error enviando correo de aprobación al entrenador:', error);
      return false;
    }
    return true;
  } catch (err) {
    console.error('Excepción enviando correo de aprobación al entrenador:', err);
    return false;
  }
}

async function provisionarCuentaEntrenador(
  supabase: ReturnType<typeof getAdminClient>,
  ent: any,
  passwordInicial: string
): Promise<{ userId: string } | { error: string }> {
  const email = String(ent.correo_electronico || '').trim().toLowerCase();
  const metadata = {
    rol: 'entrenador',
    entrenador_id: ent.id,
    nombre_escuela: ent.nombre_escuela,
    debe_cambiar_password: true,
  };

  const { data: authData, error: authErr } = await supabase.auth.admin.createUser({
    email,
    password: passwordInicial,
    email_confirm: true,
    user_metadata: metadata,
  });

  if (!authErr && authData?.user) {
    await supabase.from('perfiles').upsert({ id: authData.user.id, rol: 'entrenador' }).select();
    return { userId: authData.user.id };
  }

  // Si el correo ya existía en Auth, lo localizamos, actualizamos su contraseña temporal y vinculamos
  const msg = authErr?.message || '';
  if (msg.toLowerCase().includes('already') || msg.toLowerCase().includes('registered') || msg.toLowerCase().includes('exists')) {
    const { data: listData } = await supabase.auth.admin.listUsers({ page: 1, perPage: 1000 });
    const existente = listData?.users?.find((u) => (u.email || '').toLowerCase() === email);
    if (existente) {
      const { error: updAuthErr } = await supabase.auth.admin.updateUserById(existente.id, {
        password: passwordInicial,
        email_confirm: true,
        user_metadata: { ...(existente.user_metadata || {}), ...metadata },
      });
      if (updAuthErr) {
        return { error: `Error actualizando usuario existente: ${updAuthErr.message}` };
      }
      await supabase.from('perfiles').upsert({ id: existente.id, rol: 'entrenador' }).select();
      return { userId: existente.id };
    }
  }

  return { error: `Error creando usuario: ${msg || 'No se pudo provisionar el acceso.'}` };
}

function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error('Faltan variables de entorno de Supabase (URL o SERVICE_ROLE_KEY).');
  }
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
}

// GET: Listar todos los entrenadores registrados con su cuerpo técnico por categoría
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const temporada = searchParams.get('temporada') || '2027-1';
    const supabase = getAdminClient();

    const { data: entrenadores, error } = await supabase
      .from('entrenadores')
      .select('*, cuerpo_tecnico:cuerpo_tecnico_categoria(*)')
      .eq('temporada', temporada)
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json({ error: error.message, code: error.code }, { status: 500 });
    }

    return NextResponse.json({ entrenadores: entrenadores || [] });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Error interno.' }, { status: 500 });
  }
}

// POST: Registro público de Entrenador + Escuela + Cuerpo Técnico por Categoría
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      temporada = '2027-1',
      nombres,
      apellidos,
      cedula,
      telefono,
      correo_electronico,
      foto_url,
      nombre_escuela,
      logo_escuela_url,
      logo_escuela_tipo = 'imagen',
      nombre_sede,
      categorias_posibles = [],
      cuerpo_tecnico = [],
    } = body;

    if (
      !nombres?.trim() ||
      !apellidos?.trim() ||
      !cedula?.trim() ||
      !telefono?.trim() ||
      !correo_electronico?.trim() ||
      !nombre_escuela?.trim() ||
      !nombre_sede?.trim()
    ) {
      return NextResponse.json(
        { error: 'Por favor completa todos los campos obligatorios del entrenador y la escuela.' },
        { status: 400 }
      );
    }

    if (!Array.isArray(categorias_posibles) || categorias_posibles.length === 0) {
      return NextResponse.json(
        { error: 'Debes seleccionar al menos una posible categoría a participar.' },
        { status: 400 }
      );
    }

    const supabase = getAdminClient();
    const cedulaLimpia = String(cedula).trim().toUpperCase();

    // Insertar entrenador principal
    const { data: entrenador, error: insertError } = await supabase
      .from('entrenadores')
      .insert([
        {
          temporada,
          nombres: nombres.trim(),
          apellidos: apellidos.trim(),
          cedula: cedulaLimpia,
          telefono: telefono.trim(),
          correo_electronico: correo_electronico.trim().toLowerCase(),
          foto_url: foto_url || null,
          nombre_escuela: nombre_escuela.trim(),
          logo_escuela_url: logo_escuela_url || null,
          logo_escuela_tipo: logo_escuela_tipo === 'pdf' ? 'pdf' : 'imagen',
          nombre_sede: nombre_sede.trim(),
          categorias_posibles,
          estado: 'pendiente',
        },
      ])
      .select()
      .single();

    if (insertError) {
      if (insertError.code === '23505') {
        return NextResponse.json(
          { error: `Ya existe un registro con la cédula ${cedulaLimpia} para la temporada ${temporada}.` },
          { status: 409 }
        );
      }
      return NextResponse.json({ error: insertError.message }, { status: 500 });
    }

    // Insertar cuerpo técnico asociado por categoría (hasta 2 asistentes + 1 delegado por categoría)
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
      const { error: staffError } = await supabase
        .from('cuerpo_tecnico_categoria')
        .insert(staffValido);

      if (staffError) {
        // Revertir registro principal si falla el cuerpo técnico para mantener consistencia
        await supabase.from('entrenadores').delete().eq('id', entrenador.id);
        return NextResponse.json(
          { error: `Error al guardar cuerpo técnico: ${staffError.message}` },
          { status: 500 }
        );
      }
    }

    const originHeader =
      request.headers.get('origin') ||
      (request.headers.get('host') ? `https://${request.headers.get('host')}` : 'https://29oncemedios.com');
    const notificacionEnviada = await notificarRegistroEntrenador(entrenador, originHeader);

    return NextResponse.json({
      ok: true,
      entrenador,
      totalCuerpoTecnico: staffValido.length,
      notificacionEnviada,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Error interno.' }, { status: 500 });
  }
}

// PATCH: Aprobar/Rechazar, guardar observaciones o crear cuenta de usuario (acceso entrenador)
export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { id, estado, observaciones_admin, accion, password } = body;

    if (!id) {
      return NextResponse.json({ error: 'ID de entrenador requerido.' }, { status: 400 });
    }

    const supabase = getAdminClient();
    const originHeader =
      request.headers.get('origin') ||
      (request.headers.get('host') ? `https://${request.headers.get('host')}` : 'https://29oncemedios.com');

    // Acción especial: Crear o restablecer usuario con contraseña manual
    if (accion === 'crear_cuenta') {
      if (!password || String(password).length < 6) {
        return NextResponse.json(
          { error: 'La contraseña debe tener al menos 6 caracteres.' },
          { status: 400 }
        );
      }

      const { data: ent, error: fetchErr } = await supabase
        .from('entrenadores')
        .select('*')
        .eq('id', id)
        .single();

      if (fetchErr || !ent) {
        return NextResponse.json({ error: 'Entrenador no encontrado.' }, { status: 404 });
      }

      const prov = await provisionarCuentaEntrenador(supabase, ent, String(password));
      if ('error' in prov) {
        return NextResponse.json({ error: prov.error }, { status: 400 });
      }

      const { data: updated, error: updErr } = await supabase
        .from('entrenadores')
        .update({ auth_user_id: prov.userId, estado: 'aprobado' })
        .eq('id', id)
        .select()
        .single();

      if (updErr) {
        return NextResponse.json({ error: updErr.message }, { status: 500 });
      }

      const correoEnviadoEntrenador = await notificarAprobacionEntrenador(
        updated,
        String(password),
        originHeader
      );

      return NextResponse.json({
        ok: true,
        entrenador: updated,
        email: ent.correo_electronico,
        correoEnviadoEntrenador,
      });
    }

    // Actualización normal de estado u observaciones
    const payload: Record<string, any> = {};
    if (estado && ['pendiente', 'aprobado', 'rechazado'].includes(estado)) {
      payload.estado = estado;
    }
    if (observaciones_admin !== undefined) {
      payload.observaciones_admin = observaciones_admin;
    }

    // Al aprobar un entrenador sin cuenta aún, creamos automáticamente su acceso usando su Cédula como contraseña inicial
    let cuentaCreadaAutomaticamente = false;
    let passwordInicial: string | null = null;
    let correoEnviadoEntrenador = false;

    if (estado === 'aprobado') {
      const { data: entActual, error: fetchErr } = await supabase
        .from('entrenadores')
        .select('*')
        .eq('id', id)
        .single();

      if (fetchErr || !entActual) {
        return NextResponse.json({ error: 'Entrenador no encontrado.' }, { status: 404 });
      }

      if (!entActual.auth_user_id) {
        const cedulaBase = String(entActual.cedula || '').trim();
        const pwdCedula = cedulaBase.length >= 6 ? cedulaBase : cedulaBase.padEnd(6, '0');
        const prov = await provisionarCuentaEntrenador(supabase, entActual, pwdCedula);
        if ('error' in prov) {
          return NextResponse.json({ error: prov.error }, { status: 400 });
        }
        payload.auth_user_id = prov.userId;
        cuentaCreadaAutomaticamente = true;
        passwordInicial = pwdCedula;
      }
    }

    const { data: updated, error } = await supabase
      .from('entrenadores')
      .update(payload)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    if (cuentaCreadaAutomaticamente && passwordInicial) {
      correoEnviadoEntrenador = await notificarAprobacionEntrenador(
        updated,
        passwordInicial,
        originHeader
      );
    }

    return NextResponse.json({
      ok: true,
      entrenador: updated,
      cuentaCreadaAutomaticamente,
      passwordInicial,
      correoEnviadoEntrenador,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Error interno.' }, { status: 500 });
  }
}

// DELETE: Eliminar registro de entrenador (cascada elimina su cuerpo técnico)
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ error: 'ID requerido.' }, { status: 400 });
    }

    const supabase = getAdminClient();
    const { error } = await supabase.from('entrenadores').delete().eq('id', id);
    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Error interno.' }, { status: 500 });
  }
}
