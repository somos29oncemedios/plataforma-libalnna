'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '../supabase';
import {
  LibalnnaBrandBar,
  IconShield,
  IconJersey,
  IconCalendar,
  IconTimer,
  IconCamera,
  IconTrophy,
  IconUsers,
  IconClipboard,
  IconSettings,
  IconLogout,
  IconArrowRight,
} from '@/components/BrandIcons';

export default function PanelDeControl() {
  const router = useRouter();
  const [usuario, setUsuario] = useState<string | null>('Cargando...');
  const [rol, setRol] = useState<string | null>(null);
  const [cargandoRol, setCargandoRol] = useState(true);

  useEffect(() => {
    const obtenerUsuarioYRol = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      
      if (!user) {
        router.push('/login');
        return;
      }

      if (user.user_metadata?.debe_cambiar_password) {
        router.replace('/cambiar-password');
        return;
      }

      setUsuario(user.email || 'Usuario');

      // Consultamos el rol en la tabla perfiles
      const { data: perfil } = await supabase
        .from('perfiles')
        .select('rol')
        .eq('id', user.id)
        .single();

      // Normalizamos el rol y aplicamos el salvavidas del Super Admin
      let rolAsignado = 'programador';

      if (perfil && perfil.rol) {
        rolAsignado = perfil.rol.toLowerCase().trim();
      } else if (user.user_metadata?.rol) {
        rolAsignado = String(user.user_metadata.rol).toLowerCase().trim();
      }
      
      if (user.email === 'somos29once@gmail.com') {
        rolAsignado = 'admin';
      }

      setRol(rolAsignado);

      // Si es entrenador aprobado, lo llevamos directo a su Portal del Entrenador
      if (rolAsignado === 'entrenador') {
        router.replace('/portal-entrenador');
        return;
      }

      // Si definitivamente es programador, lo mandamos a su única sección permitida.
      if (rolAsignado === 'programador') {
        router.replace('/registro-partidos');
        return;
      }

      setCargandoRol(false);
    };

    obtenerUsuarioYRol();
  }, [router]);

  const cerrarSesion = async () => {
    await supabase.auth.signOut();
    document.cookie = "libalnna_admin=; path=/; max-age=0";
    document.cookie = "sb-access-token=; path=/; max-age=0";
    window.location.href = '/login';
  };

  if (cargandoRol) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center">
        <p className="text-lg font-semibold text-libalnna-dark/70 animate-pulse">Cargando panel seguro...</p>
      </div>
    );
  }

  const modulosAdmin = [
    {
      href: '/registro-equipos',
      titulo: 'Clubes',
      desc: 'Crear, editar o eliminar equipos.',
      Icon: IconShield,
      accentBorder: 'border-l-libalnna-blue hover:border-libalnna-blue/60',
      iconBox: 'bg-libalnna-blue/10 text-libalnna-blue group-hover:bg-libalnna-blue group-hover:text-white',
    },
    {
      href: '/registro-jugadores',
      titulo: 'Atletas',
      desc: 'Fichajes y gestión de plantillas.',
      Icon: IconJersey,
      accentBorder: 'border-l-libalnna-blue hover:border-libalnna-blue/60',
      iconBox: 'bg-libalnna-blue/10 text-libalnna-blue group-hover:bg-libalnna-blue group-hover:text-white',
    },
    {
      href: '/registro-partidos',
      titulo: 'Calendario',
      desc: 'Programar, editar o eliminar partidos.',
      Icon: IconCalendar,
      accentBorder: 'border-l-libalnna-green hover:border-libalnna-green/60',
      iconBox: 'bg-libalnna-green/10 text-libalnna-green group-hover:bg-libalnna-green group-hover:text-white',
    },
    {
      href: '/mesa-tecnica',
      titulo: 'Mesa Técnica (Live)',
      desc: 'Llevar puntos, faltas y tiempos en vivo.',
      Icon: IconTimer,
      accentBorder: 'border-l-libalnna-yellow hover:border-libalnna-yellow/70',
      iconBox: 'bg-libalnna-yellow/20 text-libalnna-dark group-hover:bg-libalnna-yellow group-hover:text-libalnna-dark',
    },
    {
      href: '/registro-partidos/generador',
      titulo: 'Gráficas IG',
      desc: 'Exportar calendarios, tablas y llaves para Instagram.',
      Icon: IconCamera,
      accentBorder: 'border-l-libalnna-red hover:border-libalnna-red/60',
      iconBox: 'bg-libalnna-red/10 text-libalnna-red group-hover:bg-libalnna-red group-hover:text-white',
    },
    {
      href: '/panel/playoffs',
      titulo: 'Llave Playoffs',
      desc: 'Cruces de Cuartos, Semis y Final (U10, U12, U14).',
      Icon: IconTrophy,
      accentBorder: 'border-l-libalnna-yellow hover:border-libalnna-yellow/70',
      iconBox: 'bg-libalnna-yellow/20 text-libalnna-dark group-hover:bg-libalnna-yellow group-hover:text-libalnna-dark',
    },
    {
      href: '/panel/usuarios',
      titulo: 'Usuarios',
      desc: 'Gestionar accesos y crear cuentas.',
      Icon: IconUsers,
      accentBorder: 'border-l-libalnna-dark hover:border-libalnna-dark/60',
      iconBox: 'bg-libalnna-dark/10 text-libalnna-dark group-hover:bg-libalnna-dark group-hover:text-white',
    },
    {
      href: '/panel/entrenadores',
      titulo: 'Entrenadores',
      desc: 'Planillas, cuerpo técnico y accesos 2027-1.',
      Icon: IconClipboard,
      accentBorder: 'border-l-libalnna-blue hover:border-libalnna-blue/60',
      iconBox: 'bg-libalnna-blue/10 text-libalnna-blue group-hover:bg-libalnna-blue group-hover:text-white',
    },
    {
      href: '/panel/configuracion',
      titulo: 'Configuración',
      desc: 'Temporadas, sedes, playoffs y auditoría.',
      Icon: IconSettings,
      accentBorder: 'border-l-libalnna-dark hover:border-libalnna-dark/60',
      iconBox: 'bg-libalnna-dark/10 text-libalnna-dark group-hover:bg-libalnna-dark group-hover:text-white',
    },
  ];

  return (
    <main className="container mx-auto py-10 px-4 max-w-5xl">
      {/* Cabecera Corporativa LIBALNNA */}
      <div className="bg-libalnna-dark rounded-2xl overflow-hidden mb-10 shadow-lg border border-black/10">
        <LibalnnaBrandBar className="h-1.5" />
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 p-7 md:p-8">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-libalnna-yellow mb-1">
              LIBALNNA · Gestión Oficial
            </p>
            <h1 className="text-3xl md:text-4xl text-white uppercase">Panel de Control</h1>
            <p className="text-gray-300 text-sm font-medium mt-1">
              {usuario}{' '}
              <span className="inline-block ml-1.5 px-2 py-0.5 rounded bg-white/10 text-white text-xs font-semibold">
                {rol === 'admin' ? 'Administrador' : 'Programador'}
              </span>
            </p>
          </div>
          <button
            onClick={cerrarSesion}
            className="inline-flex items-center gap-2 bg-libalnna-red hover:bg-[#c80039] text-white text-sm font-semibold py-2.5 px-5 rounded-xl transition-colors shadow-sm cursor-pointer"
          >
            <IconLogout className="w-4 h-4" />
            Cerrar Sesión
          </button>
        </div>
      </div>

      {/* Cuadrícula de herramientas (Solo para administradores generales) */}
      {rol === 'admin' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {modulosAdmin.map(({ href, titulo, desc, Icon, accentBorder, iconBox }) => (
            <Link
              key={href}
              href={href}
              className={`bg-white border border-gray-200/90 border-l-4 ${accentBorder} rounded-2xl p-6 hover:shadow-lg transition-all group flex items-center gap-5`}
            >
              <div
                className={`w-14 h-14 rounded-xl shrink-0 flex items-center justify-center transition-colors ${iconBox}`}
              >
                <Icon className="w-7 h-7" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-2xl text-libalnna-dark uppercase leading-tight">{titulo}</h2>
                <p className="text-gray-500 text-sm font-medium mt-0.5">{desc}</p>
              </div>
              <IconArrowRight className="w-5 h-5 text-gray-300 group-hover:text-libalnna-dark group-hover:translate-x-0.5 transition-all shrink-0" />
            </Link>
          ))}
        </div>
      ) : (
        /* Vista exclusiva para el programador si por alguna razón no alcanzó a redirigir */
        <div className="bg-white border border-gray-200 border-t-4 border-t-libalnna-green rounded-2xl p-10 text-center shadow-lg">
          <div className="w-16 h-16 bg-libalnna-green/10 text-libalnna-green rounded-xl flex items-center justify-center mx-auto mb-4">
            <IconCalendar className="w-8 h-8" />
          </div>
          <h2 className="text-3xl text-libalnna-dark uppercase mb-2">Panel de Programación</h2>
          <p className="text-gray-600 mb-6">
            Tienes acceso exclusivo para gestionar el calendario y los emparejamientos de la liga.
          </p>
          <Link
            href="/registro-partidos"
            className="inline-flex items-center gap-2 bg-libalnna-green hover:bg-[#008f32] text-white font-bold py-3 px-8 rounded-xl transition-colors uppercase tracking-wide text-sm"
          >
            Ir a Crear Calendario
            <IconArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}
    </main>
  );
}
