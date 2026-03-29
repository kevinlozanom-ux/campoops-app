# 🔐 Integración Completa de User ID en Supabase

## 📋 Resumen

Este documento te guía para:
1. Agregar columnas `user_id` a tus tablas
2. Configurar políticas RLS (Row Level Security)
3. Integrar autenticación en React para guardar automáticamente el usuario

---

## PASO 1️⃣: SQL en Supabase Dashboard

### 1.1 Abrir SQL Editor

```
Supabase Dashboard → SQL Editor → New Query
```

### 1.2 Copiar y Ejecutar TODO el código de:

```
SQL_USER_INTEGRATION.sql
```

Este archivo contiene:
- ✅ ALTER TABLE agregar columnas `user_id`
- ✅ Foreign Keys a `auth.users(id)`
- ✅ Índices para performance
- ✅ RLS Policies para cada tabla

### 1.3 Verificar que se ejecutó sin errores

Si todo está bien, verás:
```
ALTER TABLE 1
ALTER TABLE 1
CREATE INDEX 1
CREATE POLICY 1
... etc
```

**No continúes hasta que todo esté verde ✅**

---

## PASO 2️⃣: Verificar RLS en Dashboard

Abre el SQL Editor y ejecuta:

```sql
-- Ver todas las políticas RLS
SELECT * FROM pg_policies 
WHERE tablename IN ('supervisors', 'tasks', 'pqr', 'messages');
```

Deberías ver algo como:
```
tablename      | policyname
===============|=======================
supervisors    | supervisors_read_own
supervisors    | supervisors_insert_own
supervisors    | supervisors_update_own
supervisors    | supervisors_delete_own
supervisors    | supervisors_admin
tasks          | tasks_read_own
... etc
```

---

## PASO 3️⃣: Actualizar Components en React

### Opción A: Copiar los archivos UPDATED

Los archivos nuevos que contienen `user_id` automático:

```bash
# Supervisores
cp src/components/Dashboard/Supervisores_UPDATED.jsx src/components/Dashboard/Supervisores.jsx

# Tareas
cp src/components/Dashboard/Tareas_UPDATED.jsx src/components/Dashboard/Tareas.jsx

# PQR
cp src/components/Dashboard/PQR_UPDATED.jsx src/components/Dashboard/PQR.jsx

# Chat
cp src/components/Chat_UPDATED.jsx src/components/Chat.jsx
```

### Opción B: Actualizar manualmente

En cada componente, **agrega estas líneas importantes**:

#### 1. Import useAuth
```javascript
import { useAuth } from '../../hooks/useAuth'
```

#### 2. Obtener user
```javascript
const { user } = useAuth()
```

#### 3. Verificar sesión en useEffect
```javascript
useEffect(() => {
  if (user?.id) {
    fetchData()
    subscribeToData()
  }
}, [user?.id])
```

#### 4. Filtrar datos por usuario
```javascript
const fetchData = async () => {
  const { data, error } = await supabase
    .from('tabla')
    .select('*')
    .eq('user_id', user.id)  // ← Agregá esta línea
}
```

#### 5. Filtrar subscripciones
```javascript
const subscribeToData = () => {
  supabase
    .channel('channel-name')
    .on(
      'postgres_changes',
      { 
        event: '*',
        schema: 'public',
        table: 'tabla',
        filter: `user_id=eq.${user.id}`  // ← Agregá esta línea
      },
      () => fetchData()
    )
    .subscribe()
}
```

#### 6. Guardar user_id al insertar
```javascript
const handleCreate = async (datos) => {
  const { error } = await supabase.from('tabla').insert([
    {
      ...datos,
      user_id: user.id  // ← IMPORTANTE: Guardar automáticamente
    }
  ])
}
```

---

## 📝 Ejemplo Completo: Crear Supervisor

```javascript
import { useState, useEffect } from 'react'
import { supabase } from '../../supabaseClient'
import { useAuth } from '../../hooks/useAuth'

export default function Supervisores() {
  const [supervisores, setSupervisores] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  
  // 1. Obtener usuario autenticado
  const { user } = useAuth()

  // 2. Cargar datos cuando user está disponible
  useEffect(() => {
    if (user?.id) {
      fetchSupervisores()
      subscribeSupervisores()
    }
  }, [user?.id])

  // 3. Filtrar por usuario
  const fetchSupervisores = async () => {
    try {
      const { data, error } = await supabase
        .from('supervisors')
        .select('*')
        .eq('user_id', user.id)  // ← Solo mis supervisores

      if (error) throw error
      setSupervisores(data || [])
    } catch (err) {
      setError(err.message)
    }
  }

  // 4. Suscribirse a cambios del usuario
  const subscribeSupervisores = () => {
    supabase
      .channel('supervisores')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'supervisors',
          filter: `user_id=eq.${user.id}`  // ← Solo cambios de este usuario
        },
        () => fetchSupervisores()
      )
      .subscribe()
  }

  // 5. Insertar CON user_id automático
  const handleCreate = async (nombre, sector) => {
    try {
      const { error } = await supabase.from('supervisors').insert([
        {
          nombre,
          sector,
          status: 'disponible',
          user_id: user.id  // ← CRÍTICO: Guardar user.id automáticamente
        }
      ])

      if (error) throw error
      fetchSupervisores()
    } catch (err) {
      alert(err.message)
    }
  }

  return (
    <div>
      <h2>Mis Supervisores ({supervisores.length})</h2>
      <button onClick={() => handleCreate('Juan', 'Sector A')}>
        + Crear Supervisor
      </button>
      
      {supervisores.map(sup => (
        <div key={sup.id}>
          <p>{sup.nombre} - {sup.sector}</p>
          <small>user_id: {sup.user_id}</small>
        </div>
      ))}
    </div>
  )
}
```

---

## 🧪 Cómo Testear

### 1. Crea un usuario en Supabase

```
Authentication → Users → Add User
  Email: user1@example.com
  Password: test123456
  Auto confirm: ON
```

### 2. Login en tu app

```
Email: user1@example.com
Password: test123456
Click "Iniciar Sesión"
```

### 3. Crea un supervisor

```
En Dashboard → Supervisores
Llenar nombre y sector
Click "+ Agregar"
```

### 4. Verifica en Supabase

```
Supabase Dashboard → sql Editor
SELECT * FROM supervisors WHERE user_id = '...' (él ID del usuario);
```

Deberías ver el supervisor con su `user_id` guardado.

### 5. Crea otro usuario y verifica aislamiento

```
Authentication → Users → Add User (usuario2)
  Email: user2@example.com
  Password: test123456

Login con user2
Verás SOLO los datos de user2
user1 NO ve los datos de user2
```

---

## 🔒 Cómo Funciona la Seguridad (RLS)

### SQL que se ejecutó:

```sql
ALTER TABLE supervisors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "supervisors_read_own" 
ON supervisors FOR SELECT 
USING (auth.uid() = user_id);
```

**Interpretación:**
- ✅ Usuario 1 intenta leer → RLS compara `auth.uid()` con `user_id` de cada fila
- ✅ Si coincide → Mostrar la fila
- ❌ Si NO coincide → Ocultar la fila

**Beneficio:**
- Aunque user1 haga: `SELECT * FROM supervisors`
- RLS automáticamente filtra: `WHERE user_id = auth.uid()`
- ¡No necesitas filtrar en React! (pero lo hacemos igual por claridad)

---

## 📊 Estructura Final de Datos

### supervisors table:
```
id | nombre | sector | status | user_id | created_at
---|--------|--------|--------|---------|---
1  | Juan   | A      | act    | uuid-123| ...
2  | Pedro  | B      | ina    | uuid-456| ...
3  | Maria  | A      | act    | uuid-123| ...
```

User uuid-123 solo ve filas 1 y 3
User uuid-456 solo ve fila 2

---

## ⚠️ Errores Comunes

### Error: "new row violates row-level security policy"
**Causa:** No guardaste `user_id` al insertar

**Solución:**
```javascript
// ❌ Incorrecto
const { error } = await supabase.from('supervisors').insert([
  { nombre: 'Juan' }
])

// ✅ Correcto
const { error } = await supabase.from('supervisors').insert([
  { 
    nombre: 'Juan',
    user_id: user.id  // ← Obligatorio con RLS
  }
])
```

### Error: "Query aborted: maximum query depth exceeded"
**Causa:** useEffect llamando infinitamente

**Solución:** Agregá dependencias correctas en useEffect
```javascript
useEffect(() => {
  if (user?.id) {
    fetchData()
  }
}, [user?.id])  // ← Ejecuta solo cuando user.id cambia
```

### No veo datos aunque creé registros
**Causa:** Los datos de otra tabla o usuario se están mostrando

**Solución:** Verifica que el SQL se ejecutó sin errores
```sql
SELECT * FROM pg_policies WHERE tablename = 'supervisors';
```

---

## 🚀 Próximos Pasos

1. **Ejecutar SQL_USER_INTEGRATION.sql** (CRÍTICO)
2. **Copiar archivos _UPDATED.jsx** o actualizar manualmente
3. **Testear con 2 usuarios diferentes**
4. **Verificar en Supabase que datos están aislados**

---

## 📎 Archivos Proporcionados

```
SQL_USER_INTEGRATION.sql          ← Copia TODO en SQL Editor
src/components/Dashboard/Supervisores_UPDATED.jsx
src/components/Dashboard/Tareas_UPDATED.jsx
src/components/Dashboard/PQR_UPDATED.jsx
src/components/Chat_UPDATED.jsx
```

---

**¡Tu app está lista para multi-usuario y segura!** 🎉
