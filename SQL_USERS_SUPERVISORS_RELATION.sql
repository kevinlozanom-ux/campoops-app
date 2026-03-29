-- ============================================
-- RELACIÓN: auth.users ← → supervisors
-- 1 usuario autenticado = 1 supervisor asociado
-- ============================================

-- ⚠️ ANTERIOR (Si aún tienes)
-- DROP TABLE supervisors CASCADE;

-- ============================================
-- CREAR TABLA SUPERVISORS CON FOREIGN KEY
-- ============================================

CREATE TABLE supervisors (
  -- Primary Key
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Foreign Key a auth.users (1-to-1)
  user_id UUID NOT NULL UNIQUE,  -- ← UNIQUE = 1 supervisor por usuario
  
  -- Datos del supervisor
  nombre VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  sector VARCHAR(100),
  telefono VARCHAR(20),
  estado VARCHAR(50) DEFAULT 'disponible',
  ubicacion JSONB,  -- {lat, lng} para el mapa
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  
  -- Foreign Key constraint
  CONSTRAINT fk_supervisor_user 
    FOREIGN KEY (user_id) 
    REFERENCES auth.users(id) 
    ON DELETE CASCADE
);

-- Índice en user_id para búsquedas rápidas
CREATE INDEX idx_supervisors_user_id ON supervisors(user_id);

-- Índice en estado para filtros
CREATE INDEX idx_supervisors_estado ON supervisors(estado);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

ALTER TABLE supervisors ENABLE ROW LEVEL SECURITY;

-- Política 1: Cada usuario ve solo SU supervisor
CREATE POLICY "supervisors_read_own"
  ON supervisors
  FOR SELECT
  USING (
    auth.uid() = user_id
    OR auth.role() = 'service_role'
  );

-- Política 2: Insertar solo con su propio user_id
CREATE POLICY "supervisors_insert_own"
  ON supervisors
  FOR INSERT
  WITH CHECK (
    auth.uid() = user_id
    AND auth.role() = 'authenticated'
  );

-- Política 3: Actualizar solo su propio perfil
CREATE POLICY "supervisors_update_own"
  ON supervisors
  FOR UPDATE
  USING (
    auth.uid() = user_id
    OR auth.role() = 'service_role'
  )
  WITH CHECK (
    auth.uid() = user_id
    AND auth.role() = 'authenticated'
  );

-- Política 4: Eliminar solo su propio perfil
CREATE POLICY "supervisors_delete_own"
  ON supervisors
  FOR DELETE
  USING (
    auth.uid() = user_id
    OR auth.role() = 'service_role'
  );

-- ============================================
-- CREAR TRIGGER PARA AUDITORÍA (OPCIONAL)
-- ============================================

CREATE OR REPLACE FUNCTION update_supervisors_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER supervisors_updated_at_trigger
BEFORE UPDATE ON supervisors
FOR EACH ROW
EXECUTE FUNCTION update_supervisors_updated_at();

-- ============================================
-- RELACIÓN INVERSA: Ver usuario desde supervisor
-- ============================================

-- Vista auxiliar para join con auth.users (si lo necesitas)
CREATE OR REPLACE VIEW supervisors_with_user AS
SELECT
  s.id,
  s.user_id,
  s.nombre,
  s.email,
  s.sector,
  s.telefono,
  s.estado,
  s.ubicacion,
  s.created_at,
  s.updated_at,
  au.email as auth_email,
  au.created_at as auth_created_at
FROM supervisors s
LEFT JOIN auth.users au ON s.user_id = au.id;

-- ============================================
-- DATOS DE EJEMPLO
-- ============================================

-- INSERTAR UN SUPERVISOR (debe existir el usuario primero)
-- INSERT INTO supervisors (user_id, nombre, email, sector, telefono, estado, ubicacion)
-- VALUES (
--   'uuid-del-usuario-autenticado',
--   'Juan García',
--   'juan@example.com',
--   'Sector A',
--   '3201234567',
--   'activo',
--   '{"lat": 4.4389, "lng": -75.2322}'
-- );

-- ============================================
-- VERIFICACIONES
-- ============================================

-- Ver estructura de la tabla
-- \d supervisors;

-- Ver todas las políticas RLS
SELECT
  schemaname,
  tablename,
  policyname
FROM pg_policies
WHERE tablename = 'supervisors';

-- Ver foreign keys
SELECT
  constraint_name,
  table_name,
  column_name,
  foreign_table_name,
  foreign_column_name
FROM information_schema.key_column_usage
WHERE table_name = 'supervisors' AND column_name = 'user_id';
