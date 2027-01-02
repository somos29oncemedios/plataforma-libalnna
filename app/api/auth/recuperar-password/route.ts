import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { Resend } from 'resend';

function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error('Faltan variables de entorno de Supabase.');
  }
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
}

function escapeHtml(val: unknown): string {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function POST(request: Request) {
  try {
    const { email } = await request.json();
    const emailLimpio = String(email || '').trim().toLowerCase();

    if (!emailLimpio || !emailLimpio.includes('@')) {
      return NextResponse.json(
        { error: 'Por favor ingresa un correo electrónico válido.' },
        { status: 400 }
      );
    }

    const originHeader =
      request.headers.get('origin') ||
      (request.headers.get('host') ? `https://${request.headers.get('host')}` : 'https://www.29oncemedios.com');
    const baseUrl = originHeader.replace(/\/$/, '');
    const redirectTo = `${baseUrl}/cambiar-password?modo=recuperacion`;

    const supabase = getAdminClient();
    const { data, error } = await supabase.auth.admin.generateLink({
      type: 'recovery',
      email: emailLimpio,
      options: { redirectTo },
    });

    // Por seguridad nunca revelamos si el correo existe o no en la base de datos
    const apiKey = String(process.env.RESEND_API_KEY || '')
      .trim()
      .replace(/^RESEND_API_KEY=/i, '')
      .replace(/^['"]|['"]$/g, '')
      .trim();

    if (!apiKey) {
      console.error('RESEND_API_KEY ausente en el servidor.');
      return NextResponse.json(
        { error: 'El servicio de correo (RESEND_API_KEY) no está configurado en el servidor.' },
        { status: 500 }
      );
    }

    const hashedToken = data?.properties?.hashed_token;
    if (!error && (hashedToken || data?.properties?.action_link)) {
      const resend = new Resend(apiKey);
      // Enlace directo a nuestra app con token_hash: nunca cae en localhost:3000 ni se invalida por escáneres de correo
      const actionLink = hashedToken
        ? `${baseUrl}/cambiar-password?token_hash=${encodeURIComponent(hashedToken)}&type=recovery`
        : data.properties.action_link;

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
              LIBALNNA • Seguridad de Cuenta
            </p>
            <h1 style="margin: 0; font-size: 22px; text-transform: uppercase; letter-spacing: 0.5px;">
              Recuperación de Contraseña
            </h1>
          </div>
          <div style="padding: 24px 26px; color: #24282b;">
            <p style="margin: 0 0 14px 0; font-size: 14px; color: #374151;">
              Recibimos una solicitud para restablecer la contraseña asociada a <strong>${escapeHtml(emailLimpio)}</strong> en la plataforma oficial de LIBALNNA.
            </p>
            <p style="margin: 0 0 22px 0; font-size: 14px; color: #4b5563;">
              Haz clic en el siguiente botón para crear una nueva contraseña segura:
            </p>
            <div style="text-align: center; margin-bottom: 22px;">
              <a href="${escapeHtml(actionLink)}" style="display: inline-block; background-color: #0074c9; color: #ffffff; text-decoration: none; font-weight: 700; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px; padding: 13px 28px; border-radius: 10px;">
                Crear Nueva Contraseña
              </a>
            </div>
            <p style="margin: 0; font-size: 12px; color: #6b7280; background-color: #f8fafc; border: 1px solid #e5e7eb; padding: 10px 12px; border-radius: 8px;">
              Si tú no solicitaste este cambio, puedes ignorar este mensaje con tranquilidad; tu contraseña actual seguirá intacta.
            </p>
          </div>
          <div style="background-color: #f8fafc; padding: 14px 20px; text-align: center; border-top: 1px solid #e5e7eb; font-size: 11px; color: #94a3b8;">
            Plataforma Oficial LIBALNNA • Enlace de un solo uso
          </div>
        </div>
      `;

      const { error: mailError } = await resend.emails.send({
        from: 'LIBALNNA <notificaciones@29oncemedios.com>',
        to: emailLimpio,
        subject: 'Recupera tu contraseña — Plataforma LIBALNNA',
        html,
      });

      if (mailError) {
        console.error('Error enviando correo de recuperación:', mailError);
        return NextResponse.json(
          { error: `Error de Resend al enviar el correo: ${mailError.message || 'API key inválida o dominio no autorizado'}` },
          { status: 502 }
        );
      }
    }

    return NextResponse.json({
      ok: true,
      message:
        'Si el correo está registrado en el sistema, recibirás un enlace en los próximos minutos para crear tu nueva contraseña.',
    });
  } catch (err: any) {
    console.error('Error en recuperar-password:', err);
    return NextResponse.json(
      { error: 'No se pudo procesar la solicitud. Intenta nuevamente.' },
      { status: 500 }
    );
  }
}
