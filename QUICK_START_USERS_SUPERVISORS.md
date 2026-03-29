# 🚀 GUÍA RÁPIDA: Implementar Relación auth.users ↔ supervisors

## 📋 Archivos Generados

```
📁 src/
  ├── 📄 components/
  │   ├── UserSupervisor.jsx ..................... Componente completo crear/editar
  │   └── SupervisorIntegrationExample.jsx ....... Ejemplo avanzado con todas las features
  ├── 📄 hooks/
  │   └── supervisorExamples.js .................. 10 ejemplos + hooks reutilizables
  └── 📄 styles/
      ├── UserSupervisor.css ..................... Estilos del componente
      └── SupervisorIntegration.css .............. Estilos del ejemplo

📁 SQL/
  └── 📄 SQL_USERS_SUPERVISORS_RELATION.sql ....... Script SQL (FK + RLS)

📁 Documentación/
  └── 📄 USERS_SUPERVISORS_RELATION.md ............ Explicación completa
```

## 🔧 Pasos de Implementación

### PASO 1: Ejecutar SQL en Supabase (5 minutos)

```sql
1. Abre Supabase Dashboard → SQL Editor
2. Copia TODO el contenido de: SQL_USERS_SUPERVISORS_RELATION.sql
3. Ejecuta el script
4. Verifica: SELECT COUNT(*) FROM pg_policies WHERE tablename = 'supervisors';
   → Debe retornar: 4 (4 políticas RLS)
```

**Qué hace:**
- ✅ Crea tabla `supervisors` con `user_id` FK
- ✅ Crea 4 políticas RLS automáticas
- ✅ Agrega trigger para `updated_at`
- ✅ Crea vista `supervisors_with_user` para joins

### PASO 2: Usar Componente Simple (2 minutos)

**Para un componente rápido y listo:**

```jsx
// App.jsx
import UserSupervisor from './components/UserSupervisor';
import './styles/UserSupervisor.css';

function App() {
  return <UserSupervisor />;
}

export default App;
```

**Características:**
- Ver datos del supervisor actual
- Crear supervisor si no existe
- Editar información
- Eliminar perfil
- Interfaz responsive

### PASO 3: O Usar Componente Avanzado (2 minutos)

**Para un ejemplo completo con todas las features:**

```jsx
// App.jsx
import SupervisorIntegrationExample from './components/SupervisorIntegrationExample';
import './styles/SupervisorIntegration.css';

function App() {
  return <SupervisorIntegrationExample />;
}

export default App;
```

**Características adicionales:**
- Tabla de referencia de campos
- Estado de RLS activo
- Geolocalización
- Cambio de estado
- Ejemplo completo de patrones de seguridad

### PASO 4: Usar Hook Reutilizable

**En cualquier componente:**

```jsx
import { useSupervisor } from '../hooks/supervisorExamples';

function Mapa() {
  const { supervisor, loading } = useSupervisor();
  
  if (loading) return <p>Cargando...</p>;
  if (!supervisor) return <p>Crea tu perfil primero</p>;
  
  return (
    <div>
      <h2>{supervisor.nombre}</h2>
      <p>Sector: {supervisor.sector}</p>
      {supervisor.ubicacion && (
        <p>Lat: {supervisor.ubicacion.lat}, Lng: {supervisor.ubicacion.lng}</p>
      )}
    </div>
  );
}
```

## 💡 Casos de Uso Comunes

### 1️⃣ Obtener Supervisor en Dashboard

```jsx
const { supervisor } = useSupervisor();

<div>
  <h1>Bienvenido, {supervisor?.nombre}</h1>
  <p>Sector: {supervisor?.sector}</p>
</div>
```

### 2️⃣ Ubicación en Tiempo Real (Mapa)

```jsx
import { updateSupervisorLocation } from '../hooks/supervisorExamples';

useEffect(() => {
  navigator.geolocation.watchPosition(({ coords }) => {
    updateSupervisorLocation(coords.latitude, coords.longitude);
  });
}, []);
```

### 3️⃣ Cambiar Estado de Supervisor

```jsx
import { updateSupervisorStatus } from '../hooks/supervisorExamples';

<button onClick={() => updateSupervisorStatus('en_campo')}>
  Marcar en Campo
</button>
```

### 4️⃣ Crear Supervisor al Registrarse

```jsx
import { createUserWithSupervisor } from '../hooks/supervisorExamples';

const handleSignup = async () => {
  const { user, supervisor } = await createUserWithSupervisor(
    email,
    password,
    { nombre: 'Juan', sector: 'Sector A' }
  );
};
```

## 🔒 Seguridad Garantizada

### ¿Qué está protegido?

✅ **Usuario A NO puede:**

```sql
-- Ver supervisor de Usuario B
SELECT * FROM supervisors 
WHERE user_id != auth.uid();
-- ❌ RLS lo bloquea

-- Crear un supervisor con user_id de Usuario B
INSERT INTO supervisors (user_id, nombre) 
VALUES ('otro-user-id', 'Hacker');
-- ❌ WITH CHECK lo bloquea

-- Modificar supervisor de Usuario B
UPDATE supervisors SET nombre = 'Hacker' 
WHERE user_id != auth.uid();
-- ❌ RLS lo bloquea
```

### ¿Por qué está protegido?

1. **Foreign Key**: `user_id` está vinculado a `auth.users`
2. **UNIQUE constraint**: 1 supervisor por usuario (no duplicate)
3. **RLS Policies**: `auth.uid()` se valida en cada operación
4. **ON DELETE CASCADE**: Si usuario se borra, supervisor se borra automáticamente

## 📱 Testing

### Prueba 1: Usuario A ve solo su supervisor

```javascript
// Como Usuario A (autenticado)
const { supervisor } = useSupervisor();
console.log(supervisor.user_id); // Debe ser el ID de Usuario A
```

### Prueba 2: Crear supervisor

```javascript
const { supervisor } = useSupervisor();
if (!supervisor) {
  await createSupervisor({
    nombre: 'Mi Nombre',
    sector: 'Sector A'
  });
}
```

### Prueba 3: Actualizar ubicación

```javascript
navigator.geolocation.getCurrentPosition(({ coords }) => {
  updateSupervisorLocation(coords.latitude, coords.longitude);
});
```

### Prueba 4: Cambiar estado

```javascript
await updateSupervisorStatus('en_campo');
// Espera 1 segundo...
const { supervisor } = useSupervisor();
console.log(supervisor.estado); // 'en_campo'
```

## 📊 Estructura de Datos

```json
{
  "id": "uuid-123",
  "user_id": "uuid-user-456",
  "nombre": "Juan García",
  "email": "juan@example.com",
  "sector": "Sector A",
  "telefono": "3201234567",
  "estado": "activo",
  "ubicacion": {
    "lat": 4.4389,
    "lng": -75.2322
  },
  "created_at": "2026-03-15T10:30:00Z",
  "updated_at": "2026-03-15T10:30:00Z"
}
```

## 🐛 Troubleshooting

| Error | Causa | Solución |
|-------|-------|----------|
| `PGRST116`: No rows | Supervisor no existe | Créalo con `createSupervisor()` |
| `RLS policy` violation | User ID no coincide | Verifica `auth.uid()` retorna el ID correcto |
| `Duplicate key` | 2 supervisors para 1 usuario | Elimina uno, `DELETE FROM supervisors WHERE...` |
| `Foreign key` violation | user_id no existe en auth.users | Verifica usuario esté autenticado |

## ✅ Checklist de Implementación

- [ ] Ejecutar SQL en Supabase
- [ ] Importar `UserSupervisor.jsx` o `SupervisorIntegrationExample.jsx`
- [ ] Importar estilos CSS correspondientes
- [ ] Probar crear supervisor
- [ ] Probar editar supervisor
- [ ] Probar geolocalización
- [ ] Probar con 2 usuarios diferentes
- [ ] Verificar que cada usuario solo ve su supervisor
- [ ] Verificar en Supabase que tabla tiene `user_id` FK
- [ ] Verificar que existen 4 políticas RLS

## 📚 Archivos de Referencia

| Archivo | Propósito |
|---------|-----------|
| `SQL_USERS_SUPERVISORS_RELATION.sql` | Script SQL con FK + RLS |
| `UserSupervisor.jsx` | Componente simple crear/editar |
| `SupervisorIntegrationExample.jsx` | Ejemplo avanzado completo |
| `supervisorExamples.js` | 10 ejemplos + hooks |
| `UserSupervisor.css` | Estilos componente simple |
| `SupervisorIntegration.css` | Estilos componente avanzado |
| `USERS_SUPERVISORS_RELATION.md` | Documentación detallada |

## 🚀 Próximos Pasos

1. ✅ Implementar relación 1-a-1 ← **COMPLETADO**
2. 📍 Agregar geolocalización en tiempo real
3. 📊 Panel de supervisores para admin
4. 🔔 Notificaciones cuando supervisor cambia estado
5. 📂 Sincronizar datos con otras tablas (tareas, PQR)

---

**Status**: ✅ Listo para producción
**Tiempo de setup**: ~10 minutos
**Dificultad**: ⭐⭐ Muy fácil
