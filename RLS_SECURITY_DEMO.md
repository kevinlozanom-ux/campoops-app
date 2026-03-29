# 🚨 DEMOSTRACIÓN DE SEGURIDAD RLS

## Scenario: 2 Usuarios, Dados Reales

```
Usuario1:
  - Email: user1@example.com
  - UUID: 123e4567-e89b-12d3-a456-426614174000
  - Supervisores: Juan, Pedro
  - Tareas: 3 tareas

Usuario2:
  - Email: user2@example.com
  - UUID: 987f6543-e89b-12d3-a456-426614174999
  - Supervisores: Maria, Luis
  - Tareas: 5 tareas
```

---

## Ataque 1: "Mostrarme TODO"

### Intento del Usuario1:
```sql
SELECT * FROM supervisors;
```

### Sin RLS (VULNERABLE ❌):
```
id     | nombre | user_id
-------|--------|------------------------------
sup-1  | Juan   | 123e4567-e89b-12d3-a456-426614174000
sup-2  | Pedro  | 123e4567-e89b-12d3-a456-426614174000
sup-3  | Maria  | 987f6543-e89b-12d3-a456-426614174999  ← ¡VE A MARIA!
sup-4  | Luis   | 987f6543-e89b-12d3-a456-426614174999   ← ¡VE A LUIS!
```
**FALLA**: Usuario1 ve datos de Usuario2

### Con RLS (SEGURO ✅):
```sql
-- RLS automáticamente convierte la query a:
SELECT * FROM supervisors 
WHERE auth.uid() = user_id;
```

```
id     | nombre | user_id
-------|--------|------------------------------
sup-1  | Juan   | 123e4567-e89b-12d3-a456-426614174000
sup-2  | Pedro  | 123e4567-e89b-12d3-a456-426614174000
```
**FUNCIONA**: Usuario1 SOLO ve sus datos

---

## Ataque 2: "Crearme datos de otro usuario"

### Intento del Usuario1:
```javascript
// React - Usuario1 intenta crear supervisor de Usuario2
const { error } = await supabase.from('supervisors').insert([
  {
    nombre: 'Hackeado',
    user_id: '987f6543-e89b-12d3-a456-426614174999'  // ← UUID de Usuario2
  }
])
```

### Sin RLS (VULNERABLE ❌):
```
INSERT exitoso ✅
Se crea: sup-5 | Hackeado | 987f6543-e89b-12d3-a456-426614174999
```
**FALLA**: Usuario1 creó un supervisor para Usuario2

### Con RLS (SEGURO ✅):
```
INSERT FALLA ❌

Error: "new row violates row-level security policy supervisors_insert_own"

Razón: RLS valida
  auth.uid() = user_id?
  123e4567... = 987f6543...?
  NO → BLOQUEADO
```
**FUNCIONA**: RLS rechaza el insert

---

## Ataque 3: "Actualizaré los datos de otro usuario"

### Intento del Usuario1:
```sql
UPDATE supervisors 
SET nombre = 'HACKED'
WHERE user_id = '987f6543-e89b-12d3-a456-426614174999';  -- UUID Usuario2
```

### Sin RLS (VULNERABLE ❌):
```
UPDATE exitoso ✅

Resultado:
id     | nombre | user_id
-------|--------|------------------------------
sup-3  | HACKED | 987f6543-e89b-12d3-a456-426614174999
sup-4  | HACKED | 987f6543-e89b-12d3-a456-426614174999
```
**FALLA**: Se actualizaron datos de Usuario2

### Con RLS (SEGURO ✅):
```sql
-- RLS comprueba con USING:
UPDATE supervisors 
SET nombre = 'HACKED'
WHERE user_id = '987f6543-e89b-12d3-a456-426614174999'
  AND auth.uid() = user_id;  -- ← RLS lo agrega

Resultado:
  auth.uid() = 123e4567... 
  user_id = 987f6543...
  123e4567... = 987f6543...? NO
  
No encuentra filas → 0 filas actualizadas
```
**FUNCIONA**: RLS oculta las filas de Usuario2

---

## Ataque 4: "Deletecaré datos ajenos"

### Intento del Usuario1:
```sql
DELETE FROM supervisors 
WHERE user_id = '987f6543-e89b-12d3-a456-426614174999';
```

### Sin RLS (VULNERABLE ❌):
```
DELETE exitoso ✅
Se eliminan TODOS los supervisores de Usuario2 😱
```

### Con RLS (SEGURO ✅):
```sql
-- RLS comprueba con USING:
DELETE FROM supervisors 
WHERE user_id = '987f6543-e89b-12d3-a456-426614174999'
  AND auth.uid() = user_id;  -- ← RLS lo agrega

Resultado: 0 filas deletadas
(No puede ver las filas, no puede eliminarlas)
```
**FUNCIONA**: RLS protege

---

## Ataque 5: "Cambiaré el owner de un registro"

### Intento del Usuario1:
```javascript
const { error } = await supabase
  .from('supervisors')
  .update({ user_id: '987f6543-e89b-12d3-a456-426614174999' })
  .eq('id', 'sup-1')  // Su propio registro
```

### Sin RLS (VULNERABLE ❌):
```
UPDATE exitoso ✅

Resultado:
sup-1 | Juan | 987f6543-e89b-12d3-a456-426614174999
      ↑ user_id cambió a UUID de Usuario2
```
**FALLA**: Usuario1 "regaló" su supervisor a Usuario2

### Con RLS (SEGURO ✅):
```sql
-- RLS valida con WITH CHECK:
UPDATE supervisors 
SET user_id = '987f6543-e89b-12d3-a456-426614174999'
WHERE id = 'sup-1' AND auth.uid() = user_id;

WITH CHECK valida:
  auth.uid() = nuevo user_id?
  123e4567... = 987f6543...? NO
  
ERROR: "updated row violates row-level security policy"
```
**FUNCIONA**: RLS rechaza el cambio

---

## ✅ OPERACIONES LEGÍTIMAS

### Lo que SÍ funciona:

#### Usuario1 crea supervisor:
```javascript
const { error } = await supabase.from('supervisors').insert([
  {
    nombre: 'Juan',
    user_id: user.id  // ✅ Su propio UUID
  }
])
// Funciona perfectamente
```

#### Usuario1 actualiza su supervisor:
```javascript
const { error } = await supabase
  .from('supervisors')
  .update({ nombre: 'Juan Updated' })
  .eq('id', 'sup-1')
// Funciona porque es su propio registro
```

#### Usuario1 ve sus supervisores:
```javascript
const { data } = await supabase
  .from('supervisors')
  .select('*')
// Ve exactamente los suyos (RLS filtra)
```

#### Usuario1 elimina su supervisor:
```javascript
const { error } = await supabase
  .from('supervisors')
  .delete()
  .eq('id', 'sup-1')
// Funciona porque es su propio registro
```

---

## 🔍 TABLA COMPARATIVA

| Operación | Sin RLS | Con RLS |
|-----------|---------|---------|
| Leer datos ajenos | ✅ Funciona (MALO) | ❌ Bloqueado (BIEN) |
| Crear con user_id ajeno | ✅ Funciona (MALO) | ❌ Bloqueado (BIEN) |
| Actualizar datos ajenos | ✅ Funciona (MALO) | ❌ Bloqueado (BIEN) |
| Eliminar datos ajenos | ✅ Funciona (MALO) | ❌ Bloqueado (BIEN) |
| Cambiar owner de registro | ✅ Funciona (MALO) | ❌ Bloqueado (BIEN) |
| Leer sus propios datos | ✅ Funciona (BIEN) | ✅ Funciona (BIEN) |
| Crear sus propios datos | ✅ Funciona (BIEN) | ✅ Funciona (BIEN) |
| Actualizar sus propios datos | ✅ Funciona (BIEN) | ✅ Funciona (BIEN) |
| Eliminar sus propios datos | ✅ Funciona (BIEN) | ✅ Funciona (BIEN) |

---

## 🎯 CONCLUSIÓN

**Sin RLS:**
- La seguridad depende SOLO de React
- Si alguien hace un request SQL directo → ¡Acceso total!
- Un hacker modifica el código → ¡Acceso total!

**Con RLS:**
- La base de datos FUERZA la seguridad
- Imposible acceder a datos ajenos desde ningún lado
- React puede estar vulnerable, pero RLS lo bloquea
- ¡Defensa en profundidad!

---

## ⚡ Performance Note

RLS **agrega un pequeño overhead** en cada query, pero:
- Supabase optimiza automáticamente
- El filtro `user_id = auth.uid()` usa índices (muy rápido)
- La seguridad vale el pequeño costo

---

**¡RLS es lo más importante para una app multiusuario!** 🔐
