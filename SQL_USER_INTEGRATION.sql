-- ============================================
-- PASO 1: AGREGAR COLUMNAS user_id A TABLAS
-- ============================================

-- 1.1 SUPERVISORS TABLE
ALTER TABLE supervisors 
ADD COLUMN user_id UUID NOT NULL DEFAULT auth.uid();

ALTER TABLE supervisors 
ADD CONSTRAINT fk_supervisors_user FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

CREATE INDEX idx_supervisors_user_id ON supervisors(user_id);

-- 1.2 TASKS TABLE
ALTER TABLE tasks 
ADD COLUMN user_id UUID NOT NULL DEFAULT auth.uid();

ALTER TABLE tasks 
ADD CONSTRAINT fk_tasks_user FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

CREATE INDEX idx_tasks_user_id ON tasks(user_id);

-- 1.3 PQR TABLE
ALTER TABLE pqr 
ADD COLUMN user_id UUID NOT NULL DEFAULT auth.uid();

ALTER TABLE pqr 
ADD CONSTRAINT fk_pqr_user FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

CREATE INDEX idx_pqr_user_id ON pqr(user_id);

-- 1.4 MESSAGES TABLE
ALTER TABLE messages 
ADD COLUMN user_id UUID NOT NULL DEFAULT auth.uid();

ALTER TABLE messages 
ADD CONSTRAINT fk_messages_user FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;

CREATE INDEX idx_messages_user_id ON messages(user_id);

-- ============================================
-- PASO 2: HABILITAR ROW LEVEL SECURITY (RLS)
-- ============================================

-- 2.1 SUPERVISORS TABLE RLS
ALTER TABLE supervisors ENABLE ROW LEVEL SECURITY;

-- Política: Leer solo supervisores propios
CREATE POLICY "supervisors_read_own" 
ON supervisors FOR SELECT 
USING (auth.uid() = user_id);

-- Política: Insertar solo con tu user_id
CREATE POLICY "supervisors_insert_own" 
ON supervisors FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Política: Actualizar solo supervisores propios
CREATE POLICY "supervisors_update_own" 
ON supervisors FOR UPDATE 
USING (auth.uid() = user_id) 
WITH CHECK (auth.uid() = user_id);

-- Política: Eliminar solo supervisores propios
CREATE POLICY "supervisors_delete_own" 
ON supervisors FOR DELETE 
USING (auth.uid() = user_id);

-- Política: Bypass para service_role (admin)
CREATE POLICY "supervisors_admin" 
ON supervisors FOR ALL 
USING (auth.role() = 'service_role');

-- 2.2 TASKS TABLE RLS
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "tasks_read_own" 
ON tasks FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "tasks_insert_own" 
ON tasks FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "tasks_update_own" 
ON tasks FOR UPDATE 
USING (auth.uid() = user_id) 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "tasks_delete_own" 
ON tasks FOR DELETE 
USING (auth.uid() = user_id);

CREATE POLICY "tasks_admin" 
ON tasks FOR ALL 
USING (auth.role() = 'service_role');

-- 2.3 PQR TABLE RLS
ALTER TABLE pqr ENABLE ROW LEVEL SECURITY;

CREATE POLICY "pqr_read_own" 
ON pqr FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "pqr_insert_own" 
ON pqr FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "pqr_update_own" 
ON pqr FOR UPDATE 
USING (auth.uid() = user_id) 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "pqr_delete_own" 
ON pqr FOR DELETE 
USING (auth.uid() = user_id);

CREATE POLICY "pqr_admin" 
ON pqr FOR ALL 
USING (auth.role() = 'service_role');

-- 2.4 MESSAGES TABLE RLS
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "messages_read_all" 
ON messages FOR SELECT 
USING (true);

CREATE POLICY "messages_insert_own" 
ON messages FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "messages_update_own" 
ON messages FOR UPDATE 
USING (auth.uid() = user_id) 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "messages_delete_own" 
ON messages FOR DELETE 
USING (auth.uid() = user_id);

CREATE POLICY "messages_admin" 
ON messages FOR ALL 
USING (auth.role() = 'service_role');

-- ============================================
-- VERIFICACIÓN: Ver políticas creadas
-- ============================================

SELECT * FROM pg_policies WHERE tablename IN ('supervisors', 'tasks', 'pqr', 'messages');

-- Ver estructura de tablas con user_id
DESCRIBE supervisors;
DESCRIBE tasks;
DESCRIBE pqr;
DESCRIBE messages;
