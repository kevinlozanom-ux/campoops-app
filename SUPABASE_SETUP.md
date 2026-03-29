# ⚙️ Pasos Finales en Supabase Dashboard

## 1️⃣ Habilitar Email Provider

Ve a: **Authentication → Providers**

```
Email / Password
  ├─ Enable Email Provider: ON ✅
  ├─ Require email verification: OFF (para testing)
  ├─ Enable Autoconfirm: ON (confirma automáticamente)
  └─ Save
```

## 2️⃣ Crear Usuario de Prueba

Opción A: Via Dashboard
```
Authentication → Users → Add User
  Email: demo@example.com
  Password: demo123456
  Auto confirm: ON
  Create User
```

Opción B: Via SQL Editor
```sql
-- En Supabase SQL Editor, ejecuta:
INSERT INTO auth.users (
  email,
  email_confirmed_at,
  encrypted_password,
  created_at
)
VALUES (
  'demo@example.com',
  NOW(),
  crypt('demo123456', gen_salt('bf')),
  NOW()
);

-- Verifica que se creó
SELECT id, email FROM auth.users;
```

## 3️⃣ Verificar Configuración

En **Authentication → Settings**:
```
Site URL: http://localhost:5173
Redirect URLs:
  ├─ http://localhost:5173
  └─ http://localhost:5173/
```

## 4️⃣ Probar la App

```bash
cd C:\Users\kevin\campoops-app
npm run dev
```

Abre: http://localhost:5173

Deberías ver:
- ✅ Pantalla de Login
- ✅ Campos de email y contraseña
- ✅ Botón "Registrate aquí" para signup

Login con:
- Email: `demo@example.com`
- Contraseña: `demo123456`

## 5️⃣ Implementar RLS (Recomendado)

Para que cada usuario solo vea su información:

### Supervisors Table
```sql
ALTER TABLE supervisors ENABLE ROW LEVEL SECURITY;

CREATE POLICY "supervisors_read_own"
  ON supervisors FOR SELECT
  USING (auth.uid()::text = supervisor_id OR auth.role() = 'service_role');

CREATE POLICY "supervisors_update_own"
  ON supervisors FOR UPDATE
  USING (auth.uid()::text = supervisor_id)
  WITH CHECK (auth.uid()::text = supervisor_id);
```

### Tasks Table
```sql
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "tasks_read_assigned"
  ON tasks FOR SELECT
  USING (
    auth.uid()::text = assigned_to 
    OR auth.uid()::text = created_by
  );

CREATE POLICY "tasks_update_creator"
  ON tasks FOR UPDATE
  USING (auth.uid()::text = created_by)
  WITH CHECK (auth.uid()::text = created_by);
```

**IMPORTANTE**: Si implementas RLS, actualiza tus consultas en React:

```javascript
// Antes (sin autenticación):
const { data } = await supabase.from('tasks').select('*')

// Después (con RLS):
const { data: { user } } = await supabase.auth.getUser()
const { data } = await supabase
  .from('tasks')
  .select('*')
  .eq('assigned_to', user.id)
```

## 6️⃣ Integrar Autenticación en Componentes

### Ejemplo: Guardar datos con usuario autenticado

```javascript
import { useAuth } from '../hooks/useAuth'

export default function CrearSupervisor() {
  const { user } = useAuth()

  const handleCreate = async (nombre, sector) => {
    const { data, error } = await supabase
      .from('supervisors')
      .insert({
        nombre,
        sector,
        supervisor_id: user.id,  // ← Guardar ID del usuario
        created_by: user.email,
      })

    if (!error) console.log('Creado:', data)
  }

  return <form onSubmit={handleCreate}>...</form>
}
```

### Ejemplo: Filtrar por usuario

```javascript
import { useAuth } from '../hooks/useAuth'

export default function MisTareas() {
  const { user } = useAuth()
  const [tareas, setTareas] = useState([])

  useEffect(() => {
    const fetchMisTareas = async () => {
      const { data } = await supabase
        .from('tasks')
        .select('*')
        .eq('assigned_to', user.id)  // ← Solo mis tareas
        .order('created_at', { ascending: false })

      setTareas(data || [])
    }

    if (user?.id) {
      fetchMisTareas()
    }
  }, [user?.id])

  return <div>{tareas.map(t => <p>{t.title}</p>)}</div>
}
```

## 7️⃣ Variables de Entorno (Opcional)

Si quieres ocultar credenciales, crea `.env.local`:

```env
VITE_SUPABASE_URL=https://vyrekaibwhqgvtutbjpb.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_zlu5Tz66ySUYjsY46lQ9hQ_PHDWdNcS
```

Luego actualiza `supabaseClient.js`:

```javascript
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY
```

## ✅ Checklist de Verificación

- [ ] Email Provider habilitado en Supabase
- [ ] Usuario de prueba creado (demo@example.com)
- [ ] `npm run dev` ejecutándose sin errores
- [ ] Pantalla de login visible en http://localhost:5173
- [ ] Login funciona con demo@example.com / demo123456
- [ ] Dashboard muestra después de login
- [ ] Botón "🚪 Salir" funciona
- [ ] Sesión persiste al recargar
- [ ] Recién es redirigido a Login

## 🚨 Troubleshooting

### Error: "Invalid login credentials"
- Verifica que el usuario exista en Supabase → Authentication → Users
- Revisa email y contraseña exactamente

### Error: "createClient is not a function"
- Comprueba que instalaste: `npm install @supabase/supabase-js`

### Login da vuelta a pantalla en blanco
- Abre DevTools (F12) → Console
- Busca mensajes de error rojos

### Sesión se pierde al cerrar navegador
- Es normal si "Persistent Sessions" está OFF en Supabase
- Para habilitar: Authentication → Settings → Persistent Sessions: ON

---

**¡Listo! Tu app tiene autenticación completa** 🔐
