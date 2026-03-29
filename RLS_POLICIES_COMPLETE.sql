-- ============================================
-- RLS POLICIES - SEGURIDAD COMPLETA
-- Para tablas: supervisors, tasks, pqr, messages
-- ============================================

-- ⚠️ REQUISITO: Las tablas deben tener:
-- ALTER TABLE supervisors ADD COLUMN user_id UUID NOT NULL DEFAULT auth.uid();
-- (Lo mismo para otras tablas)

-- ============================================
-- 1. SUPERVISORS TABLE - RLS POLICIES
-- ============================================

-- Deshabilitar acceso anónimo por defecto
ALTER TABLE supervisors ENABLE ROW LEVEL SECURITY;

-- DROP old policies if any (OPCIONAL, descomentar si existen)
-- DROP POLICY IF EXISTS "supervisors_read_own" ON supervisors;
-- DROP POLICY IF EXISTS "supervisors_insert_own" ON supervisors;
-- DROP POLICY IF EXISTS "supervisors_update_own" ON supervisors;
-- DROP POLICY IF EXISTS "supervisors_delete_own" ON supervisors;
-- DROP POLICY IF EXISTS "supervisors_admin" ON supervisors;

-- ✅ Política 1: Leer solo registros propios
CREATE POLICY "supervisors_read_own"
  ON supervisors
  FOR SELECT
  USING (
    auth.uid() = user_id
    OR auth.role() = 'service_role'
  );

-- ✅ Política 2: Insertar solo con user_id coincidente
CREATE POLICY "supervisors_insert_own"
  ON supervisors
  FOR INSERT
  WITH CHECK (
    auth.uid() = user_id
    AND auth.role() = 'authenticated'
  );

-- ✅ Política 3: Actualizar solo registros propios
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

-- ✅ Política 4: Eliminar solo registros propios
CREATE POLICY "supervisors_delete_own"
  ON supervisors
  FOR DELETE
  USING (
    auth.uid() = user_id
    OR auth.role() = 'service_role'
  );

-- ============================================
-- 2. TASKS TABLE - RLS POLICIES
-- ============================================

ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

-- DROP old policies if any (OPCIONAL)
-- DROP POLICY IF EXISTS "tasks_read_own" ON tasks;
-- DROP POLICY IF EXISTS "tasks_insert_own" ON tasks;
-- DROP POLICY IF EXISTS "tasks_update_own" ON tasks;
-- DROP POLICY IF EXISTS "tasks_delete_own" ON tasks;
-- DROP POLICY IF EXISTS "tasks_admin" ON tasks;

-- ✅ Política 1: Leer solo registros propios
CREATE POLICY "tasks_read_own"
  ON tasks
  FOR SELECT
  USING (
    auth.uid() = user_id
    OR auth.role() = 'service_role'
  );

-- ✅ Política 2: Insertar solo con user_id coincidente
CREATE POLICY "tasks_insert_own"
  ON tasks
  FOR INSERT
  WITH CHECK (
    auth.uid() = user_id
    AND auth.role() = 'authenticated'
  );

-- ✅ Política 3: Actualizar solo registros propios
CREATE POLICY "tasks_update_own"
  ON tasks
  FOR UPDATE
  USING (
    auth.uid() = user_id
    OR auth.role() = 'service_role'
  )
  WITH CHECK (
    auth.uid() = user_id
    AND auth.role() = 'authenticated'
  );

-- ✅ Política 4: Eliminar solo registros propios
CREATE POLICY "tasks_delete_own"
  ON tasks
  FOR DELETE
  USING (
    auth.uid() = user_id
    OR auth.role() = 'service_role'
  );

-- ============================================
-- 3. PQR TABLE - RLS POLICIES
-- ============================================

ALTER TABLE pqr ENABLE ROW LEVEL SECURITY;

-- DROP old policies if any (OPCIONAL)
-- DROP POLICY IF EXISTS "pqr_read_own" ON pqr;
-- DROP POLICY IF EXISTS "pqr_insert_own" ON pqr;
-- DROP POLICY IF EXISTS "pqr_update_own" ON pqr;
-- DROP POLICY IF EXISTS "pqr_delete_own" ON pqr;
-- DROP POLICY IF EXISTS "pqr_admin" ON pqr;

-- ✅ Política 1: Leer solo registros propios
CREATE POLICY "pqr_read_own"
  ON pqr
  FOR SELECT
  USING (
    auth.uid() = user_id
    OR auth.role() = 'service_role'
  );

-- ✅ Política 2: Insertar solo con user_id coincidente
CREATE POLICY "pqr_insert_own"
  ON pqr
  FOR INSERT
  WITH CHECK (
    auth.uid() = user_id
    AND auth.role() = 'authenticated'
  );

-- ✅ Política 3: Actualizar solo registros propios
CREATE POLICY "pqr_update_own"
  ON pqr
  FOR UPDATE
  USING (
    auth.uid() = user_id
    OR auth.role() = 'service_role'
  )
  WITH CHECK (
    auth.uid() = user_id
    AND auth.role() = 'authenticated'
  );

-- ✅ Política 4: Eliminar solo registros propios
CREATE POLICY "pqr_delete_own"
  ON pqr
  FOR DELETE
  USING (
    auth.uid() = user_id
    OR auth.role() = 'service_role'
  );

-- ============================================
-- 4. MESSAGES TABLE - RLS POLICIES
-- ============================================

ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- DROP old policies if any (OPCIONAL)
-- DROP POLICY IF EXISTS "messages_read_all" ON messages;
-- DROP POLICY IF EXISTS "messages_insert_own" ON messages;
-- DROP POLICY IF EXISTS "messages_update_own" ON messages;
-- DROP POLICY IF EXISTS "messages_delete_own" ON messages;
-- DROP POLICY IF EXISTS "messages_admin" ON messages;

-- ✅ Política 1: Leer todos los mensajes (chat compartido)
CREATE POLICY "messages_read_all"
  ON messages
  FOR SELECT
  USING (true);

-- ✅ Política 2: Insertar solo con user_id coincidente
CREATE POLICY "messages_insert_own"
  ON messages
  FOR INSERT
  WITH CHECK (
    auth.uid() = user_id
    AND auth.role() = 'authenticated'
  );

-- ✅ Política 3: Actualizar solo propios mensajes
CREATE POLICY "messages_update_own"
  ON messages
  FOR UPDATE
  USING (
    auth.uid() = user_id
    OR auth.role() = 'service_role'
  )
  WITH CHECK (
    auth.uid() = user_id
    AND auth.role() = 'authenticated'
  );

-- ✅ Política 4: Eliminar solo propios mensajes
CREATE POLICY "messages_delete_own"
  ON messages
  FOR DELETE
  USING (
    auth.uid() = user_id
    OR auth.role() = 'service_role'
  );

-- ============================================
-- VERIFICACIÓN: Listar todas las políticas creadas
-- ============================================

-- Ejecutar esta query para verificar que se crearon correctamente
SELECT
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  qual,
  with_check
FROM pg_policies
WHERE tablename IN ('supervisors', 'tasks', 'pqr', 'messages')
ORDER BY tablename, policyname;

-- ============================================
-- VERIFICACIÓN: Contar políticas por tabla
-- ============================================

SELECT
  tablename,
  COUNT(*) as total_policies
FROM pg_policies
WHERE tablename IN ('supervisors', 'tasks', 'pqr', 'messages')
GROUP BY tablename
ORDER BY tablename;

-- Resultado esperado:
-- messages     | 4
-- pqr          | 4
-- supervisors  | 4
-- tasks        | 4
-- TOTAL: 16 políticas
