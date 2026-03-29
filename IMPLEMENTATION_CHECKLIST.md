# ✅ CHECKLIST DE IMPLEMENTACIÓN - User ID Integration

## 📋 PASO A PASO

### PASO 1: Ejecutar SQL en Supabase (⏱️ 2 minutos)

- [ ] Abrir Supabase Dashboard → SQL Editor
- [ ] Crear New Query
- [ ] Copiar TODO del archivo: `SQL_USER_INTEGRATION.sql`
- [ ] Ejecutar (Run o Ctrl+K)
- [ ] Verificar que NO hay errores (todo debe ser verde ✅)
- [ ] Cerrar SQL Editor

**Si hay errores, NO CONTINÚES. Revisa el error en Supabase Discord.**

---

### PASO 2: Verificar RLS (⏱️ 1 minuto)

En SQL Editor, ejecutar:

```sql
SELECT tablename, policyname FROM pg_policies 
WHERE tablename IN ('supervisors', 'tasks', 'pqr', 'messages');
```

- [ ] Ver mínimo 20 políticas (5 por tabla)
- [ ] Todos los nombres contienen "read_own", "insert_own", etc.

---

### PASO 3: Actualizar React Components (⏱️ 5 minutos)

**Opción A: Reemplazar archivos (RECOMENDADO)**

En PowerShell (en la carpeta del proyecto):

```powershell
# Supervisores
Move-Item src/components/Dashboard/Supervisores.jsx src/components/Dashboard/Supervisores_OLD.jsx -Force
Copy-Item src/components/Dashboard/Supervisores_UPDATED.jsx src/components/Dashboard/Supervisores.jsx

# Tareas
Move-Item src/components/Dashboard/Tareas.jsx src/components/Dashboard/Tareas_OLD.jsx -Force
Copy-Item src/components/Dashboard/Tareas_UPDATED.jsx src/components/Dashboard/Tareas.jsx

# PQR
Move-Item src/components/Dashboard/PQR.jsx src/components/Dashboard/PQR_OLD.jsx -Force
Copy-Item src/components/Dashboard/PQR_UPDATED.jsx src/components/Dashboard/PQR.jsx

# Chat
Move-Item src/components/Chat.jsx src/components/Chat_OLD.jsx -Force
Copy-Item src/components/Chat_UPDATED.jsx src/components/Chat.jsx
```

- [ ] Supervisores.jsx actualizado
- [ ] Tareas.jsx actualizado
- [ ] PQR.jsx actualizado
- [ ] Chat.jsx actualizado

**Opción B: Actualizar manualmente**

Para cada componente (Supervisores, Tareas, PQR, Chat):

- [ ] Agregar: `import { useAuth } from '../../hooks/useAuth'`
- [ ] Agregar: `const { user } = useAuth()`
- [ ] En useEffect, envolver con: `if (user?.id) { ... }`
- [ ] En fetch, agregar: `.eq('user_id', user.id)`
- [ ] En subscribe filter, agregar: `filter: `user_id=eq.${user.id}`
- [ ] En insert, agregar: `user_id: user.id`

---

### PASO 4: Probar en desarrollo (⏱️ 5 minutos)

```bash
# En PowerShell en tu carpeta del proyecto
npm run dev
```

- [ ] La app abre sin errores
- [ ] Vers la pantalla de Login
- [ ] Puedes iniciar sesión con demo@example.com / demo123456

---

### PASO 5: Test de Aislamiento de Datos (⏱️ 10 minutos)

#### Usuario 1 (demo@example.com)

1. [ ] Iniciar sesión con demo@example.com
2. [ ] Ir a Dashboard → Supervisores
3. [ ] Crear un supervisor: nombre "Juan", sector "A"
4. [ ] Ver que aparece en la lista
5. [ ] Abrir DevTools (F12) → Console
6. [ ] Ver mensaje: "Cambio en supervisores" (realtime confirmado)

#### Usuario 2 (crear nuevo)

1. [ ] Abre otra pestaña o navegador (Ctrl+Shift+N para incógnito)
2. [ ] Ir a http://localhost:5173
3. [ ] Click "Registrate aquí"
4. [ ] Email: `user2@test.com`, Contraseña: `test123456`
5. [ ] Click "Registrarse"
6. [ ] Debería decir "¡Registrado! Verifica tu email..."
7. [ ] Abrir Supabase Dashboard → Authentication → Users
8. [ ] Ver que se creó el usuario
9. [ ] ⚠️ **IMPORTANTE**: Hacer click en el usuario y cambiar "User is confirmed" a ON
10. [ ] Volver a la pestaña del navegador
11. [ ] Click "Inicia sesión aquí"
12. [ ] Email: `user2@test.com`, Contraseña: `test123456`
13. [ ] Login exitoso
14. [ ] Ir a Dashboard → Supervisores
15. [ ] **Verificar que NO ve al "Juan" del usuario 1**
16. [ ] Crear su propio supervisor: "Maria", sector "B"
17. [ ] Ver que solo ve "Maria", NO ve "Juan"

#### Confirmar Seguridad

1. [ ] User1 no ve datos de User2
2. [ ] User2 no ve datos de User1
3. [ ] Cada usuario ve solo SUS propios datos
4. [ ] Realtime funciona para ambos

---

### PASO 6: Verificar en Supabase (⏱️ 3 minutos)

En Supabase Dashboard → SQL Editor:

```sql
-- Ver todos los supervisores
SELECT id, nombre, user_id FROM supervisors ORDER BY created_at DESC;
```

- [ ] Ver más de un `user_id` (diferente para cada usuario)
- [ ] Cada supervisor tiene su `user_id` asociado

```sql
-- Contar por usuario
SELECT user_id, COUNT(*) FROM supervisors GROUP BY user_id;
```

- [ ] Ver algo come: `uuid-123 | 2`, `uuid-456 | 1`

---

## 🔍 VERIFICAR ERRORES

### Error: "No has RLS policies"
- ✅ Solución: Ejecutar SQL_USER_INTEGRATION.sql nuevamente

### Error: "new row violates row-level security"
- ✅ Solución: Verificar que estás agregando `user_id: user.id` en inserts

### Error: "useAuth must be inside AuthProvider"
- ✅ Solución: Verificar que `main.jsx` tiene `<AuthProvider>`

### Error: "user is undefined"
- ✅ Solución: Envolver fetch con `if (user?.id) { ... }`

### Componente dice "Cargando..." pero nunca termina
- ✅ Solución: Verificar que el usuario está autenticado
- Abrir Console (F12) y buscar errores

---

## 📊 ESTRUCTURA FINAL

```
Cada tabla ahora tiene:
├── user_id UUID (Foreign Key a auth.users)
├── 5 RLS Policies (read_own, insert_own, update_own, delete_own, admin)
└── Índice en user_id para performance

Cada componente React ahora:
├── Importa useAuth
├── Obtiene user.id
├── Filtra datos por .eq('user_id', user.id)
├── Suscribe solo a cambios del usuario
└── Guarda user_id automáticamente al insertar
```

---

## 🎯 RESULTADO ESPERADO DESPUÉS DE COMPLETAR

✅ Cada usuario ve SOLO sus propios datos
✅ RLS protege la base de datos
✅ Realtime funciona para cada usuario sin mezclar datos
✅ Es imposible acceder a datos de otros usuarios (ni desde React ni desde SQL)
✅ App lista para producción multiusuario

---

## 🚀 SIGUIENTE PASO (Opcional)

Una vez todo funcione, considera:

1. **Implementar roles** (admin, supervisor, user)
2. **Auditoría** (quién modificó qué y cuándo)
3. **Backup automático** en Supabase
4. **Monitoreo** de queries lentas

---

## 📞 CHECKLIST RÁPIDO

```
[ ] SQL ejecutado sin errores
[ ] RLS policies verificadas
[ ] Components actualizados
[ ] npm run dev sin errores
[ ] Login funciona
[ ] Crear datos como User1
[ ] User1 ve sus datos
[ ] User2 no ve datos de User1
[ ] Realtime funciona para ambos
[ ] Supabase muestra datos con user_id correcto
```

**Una vez todo esto esté ✅, ¡tu app está lista para usuarios reales!**

---

## 📚 ARCHIVOS CLAVE

```
SQL_USER_INTEGRATION.sql                  ← Ejecutar en Supabase
SQL_CREATE_TABLES_WITH_USER_ID.sql       ← Si necesitas crear tablas nuevas
USER_ID_INTEGRATION_GUIDE.md              ← Guía detallada
REUSABLE_HOOK_PATTERN.js                  ← Hook para reutilizar
src/components/Dashboard/Supervisores_UPDATED.jsx
src/components/Dashboard/Tareas_UPDATED.jsx
src/components/Dashboard/PQR_UPDATED.jsx
src/components/Chat_UPDATED.jsx
```

---

¿Necesitas ayuda en algún paso? Revisa **USER_ID_INTEGRATION_GUIDE.md** para detalles. 🎉
