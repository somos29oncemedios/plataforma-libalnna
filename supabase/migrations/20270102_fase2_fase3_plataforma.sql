-- =====================================================================
-- LIBALNNA • Migración Fases 2 y 3: Multitemporada, Sedes, Nombre Corto,
-- Configuración Global (Playoffs Público/Privado + Ajustes) y Auditoría
-- =====================================================================

-- 1. Tabla de Temporadas (Multitemporada)
CREATE TABLE IF NOT EXISTS public.temporadas (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  codigo text NOT NULL UNIQUE,
  nombre text NOT NULL,
  categorias text[] NOT NULL DEFAULT '{}',
  activa boolean NOT NULL DEFAULT false,
  estado text NOT NULL DEFAULT 'planificada' CHECK (estado IN ('planificada', 'en_curso', 'finalizada')),
  created_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.temporadas (codigo, nombre, categorias, activa, estado)
VALUES
  ('2026-2', 'Temporada 2026-2', ARRAY['U8','U10','U12','U14','U16 Femenino','U16 Masculino','U18','U20'], true, 'finalizada'),
  ('2027-1', 'Temporada 2027-1', ARRAY['U9','U11','U13','U15 Masculino','U15 Femenino','U17 Masculino','U17 Femenino','U19 Masculino'], false, 'planificada')
ON CONFLICT (codigo) DO NOTHING;

-- Agregar columna temporada_codigo a partidos (archiva automáticamente los 343 partidos actuales en '2026-2')
ALTER TABLE public.partidos
  ADD COLUMN IF NOT EXISTS temporada_codigo text NOT NULL DEFAULT '2026-2';

CREATE INDEX IF NOT EXISTS idx_partidos_temporada_codigo ON public.partidos (temporada_codigo);

-- Limpieza menor en partidos y equipos
UPDATE public.partidos
SET fase_torneo = 'Temporada Regular'
WHERE fase_torneo = 'Ronda Regular';

UPDATE public.equipos
SET nombre = btrim(nombre)
WHERE nombre <> btrim(nombre);

-- 2. Campo nombre_corto y updated_at en equipos
ALTER TABLE public.equipos
  ADD COLUMN IF NOT EXISTS nombre_corto text,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

-- 3. Catálogo Normalizado de Sedes / Canchas
CREATE TABLE IF NOT EXISTS public.sedes (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nombre text NOT NULL UNIQUE,
  direccion text,
  maps_url text,
  activa boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.sedes (nombre)
SELECT DISTINCT btrim(lugar)
FROM public.partidos
WHERE lugar IS NOT NULL AND btrim(lugar) <> '' AND btrim(lugar) <> 'Por definir'
ON CONFLICT (nombre) DO NOTHING;

-- 4. Configuración Global de la Liga (Playoffs públicos, Temporada activa, Ajustes comité técnico)
CREATE TABLE IF NOT EXISTS public.configuracion_liga (
  clave text PRIMARY KEY,
  valor jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.configuracion_liga (clave, valor)
VALUES
  ('playoffs_publicos', '{"habilitado": false}'::jsonb),
  ('temporada_activa', '{"codigo": "2026-2"}'::jsonb)
ON CONFLICT (clave) DO NOTHING;

-- 5. Tabla de Auditoría (Historial de Cambios Administrativos)
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  usuario_email text,
  accion text NOT NULL,
  entidad text NOT NULL,
  entidad_id text,
  detalles jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_entidad ON public.audit_logs (entidad);

-- 6. RLS y Políticas de Lectura Pública donde corresponde
ALTER TABLE public.temporadas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sedes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.configuracion_liga ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Lectura publica temporadas" ON public.temporadas;
CREATE POLICY "Lectura publica temporadas" ON public.temporadas FOR SELECT USING (true);

DROP POLICY IF EXISTS "Lectura publica sedes" ON public.sedes;
CREATE POLICY "Lectura publica sedes" ON public.sedes FOR SELECT USING (true);

DROP POLICY IF EXISTS "Lectura publica configuracion" ON public.configuracion_liga;
CREATE POLICY "Lectura publica configuracion" ON public.configuracion_liga FOR SELECT USING (true);

DROP POLICY IF EXISTS "Admins leen audit_logs" ON public.audit_logs;
CREATE POLICY "Admins leen audit_logs" ON public.audit_logs FOR SELECT TO authenticated USING (true);
