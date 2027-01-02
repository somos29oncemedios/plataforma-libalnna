import React from 'react';

interface IconProps {
  className?: string;
  strokeWidth?: number;
}

const baseProps = (className = 'w-6 h-6', strokeWidth = 1.85) => ({
  xmlns: 'http://www.w3.org/2000/svg',
  fill: 'none',
  viewBox: '0 0 24 24',
  strokeWidth,
  stroke: 'currentColor',
  className,
  'aria-hidden': true as const,
});

/** Franja institucional de 4 colores oficiales LIBALNNA */
export function LibalnnaBrandBar({ className = 'h-1' }: { className?: string }) {
  return (
    <div className={`w-full flex overflow-hidden ${className}`} aria-hidden="true">
      <span className="flex-1 bg-libalnna-blue" />
      <span className="flex-1 bg-libalnna-yellow" />
      <span className="flex-1 bg-libalnna-red" />
      <span className="flex-1 bg-libalnna-green" />
    </div>
  );
}

/** Clubes / Escuelas */
export function IconShield({ className, strokeWidth }: IconProps) {
  return (
    <svg {...baseProps(className, strokeWidth)}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 2.75 4.5 5.75v5.5c0 4.95 3.15 8.95 7.5 10 4.35-1.05 7.5-5.05 7.5-10v-5.5L12 2.75Z"
      />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 7.5v8.5M8.75 10.75h6.5" />
    </svg>
  );
}

/** Atletas / Jugadores (Camiseta deportiva) */
export function IconJersey({ className, strokeWidth }: IconProps) {
  return (
    <svg {...baseProps(className, strokeWidth)}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8.5 3.5h7l3.5 3.5-2.5 2.5-1.5-1v11.75a.75.75 0 0 1-.75.75h-8.5a.75.75 0 0 1-.75-.75V8.5l-1.5 1L1 7l3.5-3.5h4Z"
      />
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.5 3.5a2.5 2.5 0 0 0 5 0" />
    </svg>
  );
}

/** Calendario / Partidos */
export function IconCalendar({ className, strokeWidth }: IconProps) {
  return (
    <svg {...baseProps(className, strokeWidth)}>
      <rect x="3" y="4.5" width="18" height="16.5" rx="2.25" strokeLinecap="round" strokeLinejoin="round" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 2.75v3.5M16 2.75v3.5M3 9.75h18" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 14h2.5M13.5 14H16M8 17.5h2.5" />
    </svg>
  );
}

/** Mesa Técnica / Cronómetro Live */
export function IconTimer({ className, strokeWidth }: IconProps) {
  return (
    <svg {...baseProps(className, strokeWidth)}>
      <circle cx="12" cy="13.25" r="7.75" strokeLinecap="round" strokeLinejoin="round" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.5 2.75h5M12 2.75v2.75M12 13.25l3.25-3.25M17.75 7.5l1.5-1.5" />
    </svg>
  );
}

/** Gráficas IG / Medios */
export function IconCamera({ className, strokeWidth }: IconProps) {
  return (
    <svg {...baseProps(className, strokeWidth)}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 7.5h2.5l1.75-2.5h7.5L17.5 7.5H20A1.75 1.75 0 0 1 21.75 9.25v9A1.75 1.75 0 0 1 20 20H4a1.75 1.75 0 0 1-1.75-1.75v-9A1.75 1.75 0 0 1 4 7.5Z"
      />
      <circle cx="12" cy="13.5" r="3.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Llave Playoffs / Trofeo */
export function IconTrophy({ className, strokeWidth }: IconProps) {
  return (
    <svg {...baseProps(className, strokeWidth)}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M7 4.25h10v5.5a5 5 0 0 1-10 0v-5.5Z"
      />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M7 6.25H4.25a1.5 1.5 0 0 0-1.5 1.5v1a3.25 3.25 0 0 0 3.25 3.25h1.25M17 6.25h2.75a1.5 1.5 0 0 1 1.5 1.5v1A3.25 3.25 0 0 1 18 12h-1.25M12 14.75v4.5M8.5 19.25h7"
      />
    </svg>
  );
}

/** Usuarios / Accesos */
export function IconUsers({ className, strokeWidth }: IconProps) {
  return (
    <svg {...baseProps(className, strokeWidth)}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15.5 19.5v-1.25a3.75 3.75 0 0 0-3.75-3.75h-5.5a3.75 3.75 0 0 0-3.75 3.75v1.25"
      />
      <circle cx="9" cy="8.25" r="3.25" strokeLinecap="round" strokeLinejoin="round" />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M21.5 19.5v-1.25a3.5 3.5 0 0 0-2.6-3.38M15.75 5.13a3.25 3.25 0 0 1 0 6.24"
      />
    </svg>
  );
}

/** Entrenadores / Pizarra Táctica */
export function IconClipboard({ className, strokeWidth }: IconProps) {
  return (
    <svg {...baseProps(className, strokeWidth)}>
      <rect x="4.5" y="4.25" width="15" height="17" rx="2" strokeLinecap="round" strokeLinejoin="round" />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 4.25V3a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v1.25M8.5 10.5h7M8.5 14.25h7M8.5 18h4.25"
      />
    </svg>
  );
}

/** Configuración */
export function IconSettings({ className, strokeWidth }: IconProps) {
  return (
    <svg {...baseProps(className, strokeWidth)}>
      <circle cx="12" cy="12" r="3" strokeLinecap="round" strokeLinejoin="round" />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"
      />
    </svg>
  );
}

/** Cerrar Sesión */
export function IconLogout({ className, strokeWidth }: IconProps) {
  return (
    <svg {...baseProps(className, strokeWidth)}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15.75 9V5.25A2.25 2.25 0 0 0 13.5 3h-6A2.25 2.25 0 0 0 5.25 5.25v13.5A2.25 2.25 0 0 0 7.5 21h6a2.25 2.25 0 0 0 2.25-2.25V15M12 9l-3 3m0 0 3 3m-3-3h12.75"
      />
    </svg>
  );
}

/** Candado / Acceso Seguro */
export function IconLock({ className, strokeWidth }: IconProps) {
  return (
    <svg {...baseProps(className, strokeWidth)}>
      <rect x="4.5" y="10.5" width="15" height="10" rx="2" strokeLinecap="round" strokeLinejoin="round" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M8 10.5V7.25a4 4 0 0 1 8 0v3.25M12 14.5v2.25" />
    </svg>
  );
}

/** Balón de Baloncesto (Corporativo minimalista) */
export function IconBasketball({ className, strokeWidth }: IconProps) {
  return (
    <svg {...baseProps(className, strokeWidth)}>
      <circle cx="12" cy="12" r="9" strokeLinecap="round" strokeLinejoin="round" />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 12h18M12 3v18M5.64 5.64c2.4 2.4 2.4 10.32 0 12.72M18.36 5.64c-2.4 2.4-2.4 10.32 0 12.72"
      />
    </svg>
  );
}

/** Ubicación / Sede */
export function IconMapPin({ className, strokeWidth }: IconProps) {
  return (
    <svg {...baseProps(className, strokeWidth)}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 1 1 13 0c0 5.4-6.5 11-6.5 11Z"
      />
      <circle cx="12" cy="10" r="2.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Flecha Derecha */
export function IconArrowRight({ className, strokeWidth }: IconProps) {
  return (
    <svg {...baseProps(className, strokeWidth)}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12h15m0 0-5.25-5.25M19.5 12l-5.25 5.25" />
    </svg>
  );
}

/** Mostrar Contraseña */
export function IconEye({ className, strokeWidth }: IconProps) {
  return (
    <svg {...baseProps(className, strokeWidth)}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M2.25 12s3.75-6.75 9.75-6.75S21.75 12 21.75 12s-3.75 6.75-9.75 6.75S2.25 12 2.25 12Z"
      />
      <circle cx="12" cy="12" r="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Ocultar Contraseña */
export function IconEyeOff({ className, strokeWidth }: IconProps) {
  return (
    <svg {...baseProps(className, strokeWidth)}>
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 3l18 18M10.58 10.58a3 3 0 1 0 4.24 4.24M9.88 5.09A10.45 10.45 0 0 1 12 4.88c6 0 9.75 7.12 9.75 7.12a18.2 18.2 0 0 1-3.16 4.19M6.23 6.23A18.3 18.3 0 0 0 2.25 12s3.75 7.12 9.75 7.12a9.9 9.9 0 0 0 3.77-.73"
      />
    </svg>
  );
}
