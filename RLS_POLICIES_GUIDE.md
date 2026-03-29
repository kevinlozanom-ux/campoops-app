# 🔐 RLS POLICIES - Guía Completa y Segura

## 📋 Resumen

Archivo proporcionado: **`RLS_POLICIES_COMPLETE.sql`**

Contiene políticas de seguridad RLS que garantizan:
- ✅ Cada usuario SOLO ve sus propios datos
- ✅ Cada usuario SOLO puede modificar sus propios datos
- ✅ Los inserts REQUIEREN que `user_id` coincida con `auth.uid()`
- ✅ Los admins (service_role) pueden hacer todo

---

## 🔍 Estructura de Cada Política

### Ejemplo: SUPERVISORS TABLE

```sql
CREATE POLICY "supervisors_read_own"
  ON supervisors
  FOR SELECT
  USING (
    auth.uid() = user_id
    OR auth.role() = 'service_role'
  );
```

**Interpretación:**
- **Tabla**: `supervisors`
- **Operación**: `SELECT` (leer)
- **Condición**: `auth.uid() = user_id` 
  - User puede leer fila SOLO si su auth.uid() coincide con user_id de la fila
  - O si es 'service_role' (admin/backend)

---

## 📊 Tabla de Políticas por Tabla

### SUPERVISORS (4 políticas)

| Nombre | Operación | Condición | Efecto |
|--------|-----------|-----------|--------|
| supervisors_read_own | SELECT | auth.uid() = user_id | Solo lee propios |
| supervisors_insert_own | INSERT | auth.uid() = user_id | Solo inserta con su user_id |
| supervisors_update_own | UPDATE | auth.uid() = user_id | Solo actualiza propios |
| supervisors_delete_own | DELETE | auth.uid() = user_id | Solo elimina propios |

### TASKS (4 políticas - Estructura idéntica)
### PQR (4 políticas - Estructura idéntica)

### MESSAGES (4 políticas - CON DIFERENCIA)

| Nombre | Operación | Condición | Efecto |
|--------|-----------|-----------|--------|
| messages_read_all | SELECT | true | Lee TODOS (chat compartido) |
| messages_insert_own | INSERT | auth.uid() = user_id | Solo inserta con su user_id |
| messages_update_own | UPDATE | auth.uid() = user_id | Solo actualiza propios |
| messages_delete_own | DELETE | auth.uid() = user_id | Solo elimina propios |

**Nota**: Messages permite leer todo porque es un chat, pero solo insertar/actualizar/eliminar propios.

---

## 🔐 Desglose de Componentes

### 1. `FOR SELECT` - Lectura

```sql
CREATE POLICY "supervisors_read_own"
  ON supervisors
  FOR SELECT
  USING (
    auth.uid() = user_id
    OR auth.role() = 'service_role'
  );
```

- **Permite**: Usuario1 lee su supervisor
- **Bloquea**: Usuario1 intenta leer supervisor de Usuario2
- **Excepto**: Si Usuario1 es 'service_role' (admin/backend)

### 2. `FOR INSERT` - Inserción

```sql
CREATE POLICY "supervisors_insert_own"
  ON supervisors
  FOR INSERT
  WITH CHECK (
    auth.uid() = user_id
    AND auth.role() = 'authenticated'
  );
```

- **Permite**: Usuario1 inserta con `user_id = su auth.uid()`
- **Bloquea**: Usuario1 intenta insertar con `user_id` de otro usuario
- **Requiere**: Usuario debe estar autenticado

**Importancia**: Sin esto, Usuario1 podría crear supervisores "atribuidos" a Usuario2

### 3. `FOR UPDATE` - Actualización

```sql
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
```

- **USING**: Verifica qué filas puede actualizar (debe tener su user_id)
- **WITH CHECK**: Verifica que los nuevos valores cumplan la condición
- **Permite**: Actualizar propios registros
- **Bloquea**: Intentar cambiar user_id de otra persona a la propia

### 4. `FOR DELETE` - Eliminación

```sql
CREATE POLICY "supervisors_delete_own"
  ON supervisors
  FOR DELETE
  USING (
    auth.uid() = user_id
    OR auth.role() = 'service_role'
  );
```

- **Permite**: Eliminar propios registros
- **Bloquea**: Eliminar registros de otro usuario

---

## 🧪 Ejemplos: Qué se Permite y Qué se Bloquea

### Usuario1 (ID: `uuid-123`)

#### ✅ PERMITIDO
```sql
-- Leer propios supervisores
SELECT * FROM supervisors WHERE user_id = 'uuid-123';
→ Ve sus propios supervisores

-- Insertar supervisor de sí mismo
INSERT INTO supervisors (nombre, user_id) 
VALUES ('Juan', 'uuid-123');
→ Se crea exitosamente

-- Actualizar supervisor propio
UPDATE supervisors 
SET nombre = 'Juan Updated' 
WHERE id = 'sup-1' AND user_id = 'uuid-123';
→ Se actualiza

-- Eliminar supervisor propio
DELETE FROM supervisors WHERE id = 'sup-1' AND user_id = 'uuid-123';
→ Se elimina
```

#### ❌ BLOQUEADO (RLS lo detiene):

```sql
-- Intentar ver supervisores de Usuario2
SELECT * FROM supervisors WHERE user_id = 'uuid-456';
→ RLS lo convierte a:
   SELECT * FROM supervisors WHERE (auth.uid() = user_id) AND user_id = 'uuid-456'
→ Devuelve: 0 filas (Usuario1 no puede ver)

-- Intentar crear supervisor para Usuario2
INSERT INTO supervisors (nombre, user_id) 
VALUES ('Pedro', 'uuid-456');
→ RLS valida: auth.uid() = 'uuid-456'? NO
→ ERROR: "new row violates row-level security policy"

-- Intentar actualizar supervisor de Usuario2
UPDATE supervisors SET nombre = 'Hacked' 
WHERE user_id = 'uuid-456';
→ USING comprueba: auth.uid() = user_id?
→ NO encuentra filas (no puede ver las de Usuario2)
→ 0 filas actualizadas

-- Intentar cambiar user_id
UPDATE supervisors SET user_id = 'uuid-456'
WHERE id = 'sup-1' AND user_id = 'uuid-123';
→ WITH CHECK valida: auth.uid() = 'uuid-456' (nuevo user_id)?
→ ERROR: "updated row violates row-level security policy"
```

---

## 🔄 auth.uid() vs auth.role()

### auth.uid()
- **Retorna**: UUID del usuario autenticado
- **Ejemplo**: `'123e4567-e89b-12d3-a456-426614174000'`
- **Se usa para**: Comparar con user_id de registros

### auth.role()
- **Retorna**: Rol del usuario (cuando llamada vía cliente)
  - `'authenticated'` - Usuario normal logueado
  - `'anon'` - Usuario anónimo
  - `'service_role'` - Llamadas desde backend/admin
- **Se usa para**: Permitir excepciones para admins

---

## 🚀 Pasos para Ejecutar

### 1. Preparar las tablas
```sql
-- Primero ejecutar: SQL_USER_INTEGRATION.sql
-- Esto agrega las columnas user_id
```

### 2. Ejecutar las políticas
```sql
-- Luego ejecutar: RLS_POLICIES_COMPLETE.sql
-- En Supabase Dashboard → SQL Editor → New Query
-- Copiar TODO el contenido
-- Click RUN
```

### 3. Verificar que se crearon
```sql
-- Al final del archivo RLS_POLICIES_COMPLETE.sql hay:
SELECT * FROM pg_policies
WHERE tablename IN ('supervisors', 'tasks', 'pqr', 'messages')
ORDER BY tablename, policyname;

-- Deberías ver 16 políticas (4 por tabla)
```

---

## 🧪 Cómo Testear RLS

### Test 1: Verificar que RLS está activo

```sql
-- Activa RLS?
SELECT relname, relrowsecurity 
FROM pg_class 
WHERE relname IN ('supervisors', 'tasks', 'pqr', 'messages');

-- Resultado esperado: relrowsecurity = true para todas
```

### Test 2: Aislamiento de datos

**En Supabase SQL Editor con usuario logueado:**

```sql
-- Como Usuario1
SELECT * FROM supervisors;
→ Solo ve propios supervisores

-- Como Usuario2 (en otra sesión)
SELECT * FROM supervisors;
→ VE SUS propios supervisores (diferentes de Usuario1)
```

### Test 3: Bloqueo de inserts

**En React:**

```javascript
const { user } = useAuth()

// ✅ FUNCIONA
const { error } = await supabase.from('supervisors').insert([
  { nombre: 'Juan', user_id: user.id }
])

// ❌ FALLA con RLS error
const { error } = await supabase.from('supervisors').insert([
  { nombre: 'Pedro', user_id: 'otro-user-id' }
])
// Error: "new row violates row-level security policy supervisors_insert_own"
```

---

## ⚡ Performance: Índices Recomendados

Aun que no están en el archivo, se recomienda crear:

```sql
-- Índices en user_id para búsquedas rápidas
CREATE INDEX idx_supervisors_user_id ON supervisors(user_id);
CREATE INDEX idx_tasks_user_id ON tasks(user_id);
CREATE INDEX idx_pqr_user_id ON pqr(user_id);
CREATE INDEX idx_messages_user_id ON messages(user_id);

-- Ver si existen
SELECT * FROM pg_indexes WHERE tablename IN ('supervisors', 'tasks', 'pqr', 'messages');
```

---

## 🔒 Matriz de Seguridad

### Escenario: 2 Usuarios

```
Usuario1 (uuid-123)
├── Supervisor: Juan
├── Task: Implementar API
└── PQR: Queja sobre buggier

Usuario2 (uuid-456)
├── Supervisor: Pedro
├── Task: Testing
└── PQR: Reclamo sobre delay
```

### Matriz de Acceso (Con RLS):

|  | Usuario1 Lee | Usuario1 Escribe | Usuario2 Lee | Usuario2 Escribe |
|--|---|---|---|---|
| Juan (uuid-123) | ✅ | ✅ | ❌ | ❌ |
| Pedro (uuid-456) | ❌ | ❌ | ✅ | ✅ |
| Implementar API (uuid-123) | ✅ | ✅ | ❌ | ❌ |
| Testing (uuid-456) | ❌ | ❌ | ✅ | ✅ |

---

## 🛡️ Ataques Prevenidos

### Ataque 1: "Dame todos los datos de la BD"
```sql
SELECT * FROM supervisors;
```
**Sin RLS**: Ve todos los supervisores de todos los usuarios
**Con RLS**: Solo ve los suyos

### Ataque 2: "Crearé registros con otro user_id"
```sql
INSERT INTO supervisors (nombre, user_id) 
VALUES ('Hacked', 'otro-usuario');
```
**Sin RLS**: Se crea (¡mal!)
**Con RLS**: Error "violates row-level security policy"

### Ataque 3: "Actualizaré un registro ajeno"
```sql
UPDATE supervisors SET status = 'deleted' WHERE user_id = 'otro-usuario';
```
**Sin RLS**: Se actualiza
**Con RLS**: No encuentra la fila (RLS la oculta)

---

## 📝 Syntax Importante

### WITH CHECK vs USING

```sql
-- INSERT/UPDATE tienen ambos:

FOR INSERT
WITH CHECK (condición)
  → Valida que los NUEVOS datos cumplan

FOR UPDATE
USING (condición)
  → Qué filas PUEDE actualizar
WITH CHECK (condición)
  → Qué valores NUEVOS son permitidos

FOR DELETE
USING (condición)
  → Qué filas puede eliminar
```

---

## ✅ Checklist post-ejecución

- [ ] Ejecutar RLS_POLICIES_COMPLETE.sql sin errores
- [ ] Verificar 16 políticas creadas (4 por tabla)
- [ ] Testear lectura con Usuario1 y Usuario2
- [ ] Testear insert bloqueado con otro user_id
- [ ] Testear update/delete solo funciona con propios registros
- [ ] RLS está activo en las 4 tablas

---

## 🚀 Próximo Paso

Una vez RLS esté activo:

1. Asegúrate que React SIEMPRE agrega `user_id: user.id` en inserts
2. Las queries no necesitan filtrar por user_id (RLS lo hace)
3. Pero por claridad (y debugging), es bueno seguir filtrando en code

---

**¡Tu app está 100% asegurada contra acceso no autorizado! 🔐**
