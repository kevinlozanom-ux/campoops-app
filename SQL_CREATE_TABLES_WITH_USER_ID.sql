-- ============================================
-- ÁLTERNATIVA: Si tus tablas NO existen aún
-- Crear tablas CON user_id desde el inicio
-- ============================================

-- SUPERVISORS TABLE (crear desde cero)
CREATE TABLE supervisors (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  nombre VARCHAR(100) NOT NULL,
  sector VARCHAR(100),
  status VARCHAR(50) DEFAULT 'disponible',
  lat DECIMAL(10, 6),
  lng DECIMAL(10, 6),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- TASKS TABLE (crear desde cero)
CREATE TABLE tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  titulo VARCHAR(255) NOT NULL,
  descripcion TEXT,
  estado VARCHAR(50) DEFAULT 'pendiente',
  prioridad VARCHAR(50) DEFAULT 'media',
  assigned_to UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- PQR TABLE (crear desde cero)
CREATE TABLE pqr (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tipo VARCHAR(50) NOT NULL,
  descripcion TEXT,
  estado VARCHAR(50) DEFAULT 'abierto',
  assigned_to UUID REFERENCES auth.users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- MESSAGES TABLE (crear desde cero)
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  usuario VARCHAR(100),
  contenido TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- ============================================
-- CREAR ÍNDICES
-- ============================================

CREATE INDEX idx_supervisors_user_id ON supervisors(user_id);
CREATE INDEX idx_supervisors_created_at ON supervisors(created_at);

CREATE INDEX idx_tasks_user_id ON tasks(user_id);
CREATE INDEX idx_tasks_created_at ON tasks(created_at);

CREATE INDEX idx_pqr_user_id ON pqr(user_id);
CREATE INDEX idx_pqr_created_at ON pqr(created_at);

CREATE INDEX idx_messages_user_id ON messages(user_id);
CREATE INDEX idx_messages_created_at ON messages(created_at);

-- ============================================
-- HABILITAR RLS EN TODAS LAS TABLAS
-- ============================================

ALTER TABLE supervisors ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE pqr ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- ============================================
-- CREAR POLÍTICAS RLS
-- ============================================

-- SUPERVISORS POLICIES
CREATE POLICY "supervisors_read_own" ON supervisors FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "supervisors_insert_own" ON supervisors FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "supervisors_update_own" ON supervisors FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "supervisors_delete_own" ON supervisors FOR DELETE USING (auth.uid() = user_id);
CREATE POLICY "supervisors_admin" ON supervisors FOR ALL USING (auth.role() = 'service_role');

-- TASKS POLICIES
CREATE POLICY "tasks_read_own" ON tasks FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "tasks_insert_own" ON tasks FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "tasks_update_own" ON tasks FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "tasks_delete_own" ON tasks FOR DELETE USING (auth.uid() = user_id);
CREATE POLICY "tasks_admin" ON tasks FOR ALL USING (auth.role() = 'service_role');

-- PQR POLICIES
CREATE POLICY "pqr_read_own" ON pqr FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "pqr_insert_own" ON pqr FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "pqr_update_own" ON pqr FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "pqr_delete_own" ON pqr FOR DELETE USING (auth.uid() = user_id);
CREATE POLICY "pqr_admin" ON pqr FOR ALL USING (auth.role() = 'service_role');

-- MESSAGES POLICIES
CREATE POLICY "messages_read_all" ON messages FOR SELECT USING (true);
CREATE POLICY "messages_insert_own" ON messages FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "messages_update_own" ON messages FOR UPDATE USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "messages_delete_own" ON messages FOR DELETE USING (auth.uid() = user_id);
CREATE POLICY "messages_admin" ON messages FOR ALL USING (auth.role() = 'service_role');
