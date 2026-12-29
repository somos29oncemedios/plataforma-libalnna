-- =====================================================================
-- LIBALNNA • Migración Fase 1: Registro de Entrenadores y Cuerpo Técnico
-- Ejecutar en Supabase SQL Editor (Proyecto plataforma-libalnna)
-- =====================================================================

-- 1. Tabla principal de Entrenadores / Escuelas (Temporada 2027-1+)
CREATE TABLE IF NOT EXISTS public.entrenadores (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  temporada text NOT NULL DEFAULT '2027-1',
  nombres text NOT NULL,
  apellidos text NOT NULL,
  cedula text NOT NULL,
  telefono text NOT NULL,
  correo_electronico text NOT NULL,
  foto_url text,
  nombre_escuela text NOT NULL,
  logo_escuela_url text,
  logo_escuela_tipo text NOT NULL DEFAULT 'imagen' CHECK (logo_escuela_tipo IN ('imagen', 'pdf')),
  nombre_sede text NOT NULL,
  categorias_posibles text[] NOT NULL DEFAULT '{}',
  estado text NOT NULL DEFAULT 'pendiente' CHECK (estado IN ('pendiente', 'aprobado', 'rechazado')),
  auth_user_id uuid,
  equipo_id bigint,
  observaciones_admin text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT entrenadores_temporada_cedula_unique UNIQUE (temporada, cedula)
);

CREATE INDEX IF NOT EXISTS idx_entrenadores_temporada ON public.entrenadores (temporada);
CREATE INDEX IF NOT EXISTS idx_entrenadores_estado ON public.entrenadores (estado);
CREATE INDEX IF NOT EXISTS idx_entrenadores_correo ON public.entrenadores (lower(correo_electronico));

-- 2. Tabla de Cuerpo Técnico por Categoría (hasta 2 Asistentes + 1 Delegado por categoría)
CREATE TABLE IF NOT EXISTS public.cuerpo_tecnico_categoria (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  entrenador_id bigint NOT NULL REFERENCES public.entrenadores(id) ON DELETE CASCADE,
  categoria text NOT NULL,
  rol text NOT NULL CHECK (rol IN ('asistente_1', 'asistente_2', 'delegado')),
  nombres text NOT NULL,
  apellidos text NOT NULL,
  cedula text NOT NULL,
  telefono text NOT NULL,
  correo_electronico text NOT NULL,
  foto_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT cuerpo_tecnico_unique_rol UNIQUE (entrenador_id, categoria, rol)
);

CREATE INDEX IF NOT EXISTS idx_cuerpo_tecnico_entrenador_id ON public.cuerpo_tecnico_categoria (entrenador_id);
CREATE INDEX IF NOT EXISTS idx_cuerpo_tecnico_categoria ON public.cuerpo_tecnico_categoria (categoria);

-- 3. Trigger para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_entrenadores_updated_at ON public.entrenadores;
CREATE TRIGGER trg_entrenadores_updated_at
  BEFORE UPDATE ON public.entrenadores
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 4. Row Level Security (RLS)
ALTER TABLE public.entrenadores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cuerpo_tecnico_categoria ENABLE ROW LEVEL SECURITY;

-- Nota: Las rutas /api/entrenadores usan SUPABASE_SERVICE_ROLE_KEY en el servidor
-- para validar, insertar y administrar de forma segura sin exponer datos personales
-- (cédulas, teléfonos, correos) al acceso anónimo directo.
DROP POLICY IF EXISTS "Admins autenticados leen entrenadores" ON public.entrenadores;
CREATE POLICY "Admins autenticados leen entrenadores"
  ON public.entrenadores
  FOR SELECT
  TO authenticated
  USING (true);

DROP POLICY IF EXISTS "Admins autenticados leen cuerpo tecnico" ON public.cuerpo_tecnico_categoria;
CREATE POLICY "Admins autenticados leen cuerpo tecnico"
  ON public.cuerpo_tecnico_categoria
  FOR SELECT
  TO authenticated
  USING (true);
