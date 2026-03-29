# 🔐 Guía de Autenticación con Supabase Auth

## ✅ Instalación Completada

Tu app ya tiene autenticación configurada. Aquí está lo que se agregó:

### 📁 Archivos Creados

```
src/
├── contexts/
│   └── AuthContext.jsx          # Contexto de autenticación global
├── hooks/
│   └── useAuth.js               # Hook para acceder al contexto
├── components/
│   ├── Login.jsx                # Pantalla de login/signup
│   └── ProtectedRoute.jsx       # Componente para proteger rutas
└── styles/
    └── Login.css                # Estilos de la pantalla de login
```

### 🔄 Archivos Modificados

- `src/main.jsx` - Envuelto con `<AuthProvider>`
- `src/App.jsx` - Protegido con `<ProtectedRoute>` + botón de logout
- `src/App.css` - Agregados estilos para menú de usuario

---

## 🚀 Cómo Funciona

### 1. **AuthContext - Contexto Global**

Maneja:
- Estado del usuario (`user`)
- Funciones de login/signup/logout
- Verificación de sesión persistente
- Estados de carga y error

```javascript
// Uso en componentes
import { useAuth } from './hooks/useAuth'

function MiComponente() {
  const { user, login, logout, isAuthenticated, loading } = useAuth()
  
  // user: { id, email, ... }
  // isAuthenticated: boolean
  // loading: durante carga
}
```

### 2. **Login Component**

Pantalla unificada con:
- Modo Login (iniciar sesión)
- Modo Signup (registrarse)
- Validación de campos
- Manejo de errores

### 3. **ProtectedRoute**

Redirige automáticamente a Login si no estás autenticado.

### 4. **useAuth Hook**

Accede a autenticación desde cualquier componente:

```javascript
const { user, login, signup, logout, isAuthenticated, loading, error } = useAuth()
```

---

## 💡 Ejemplos de Uso

### Usar el hook en tus componentes

```javascript
import { useAuth } from '../hooks/useAuth'

export default function MiComponente() {
  const { user, logout } = useAuth()

  return (
    <div>
      <p>Hola, {user?.email}</p>
      <button onClick={() => logout()}>Salir</button>
    </div>
  )
}
```

### Login custom en un componente

```javascript
import { useAuth } from '../hooks/useAuth'

export default function FormLogin() {
  const { login, loading, error } = useAuth()

  const handleLogin = async (e) => {
    e.preventDefault()
    const result = await login('user@example.com', 'password123')
    
    if (result.success) {
      console.log('Login exitoso', result.user)
    } else {
      console.error('Error:', result.error)
    }
  }

  return (
    <form onSubmit={handleLogin}>
      {error && <p>{error}</p>}
      <input type="email" placeholder="email" />
      <input type="password" placeholder="contraseña" />
      <button disabled={loading}>{loading ? 'Cargando...' : 'Iniciar'}</button>
    </form>
  )
}
```

---

## 🔐 Flujo de Autenticación

```
Usuario abre app
        ↓
AuthContext verifica sesión (checkUser)
        ↓
¿Sesión activa? 
  ├─ Sí → Muestra App completa (Dashboard, Chat, Mapa)
  └─ No → Muestra pantalla Login
        ↓
Usuario ingresa email/contraseña
        ↓
AuthContext.login() → Supabase Auth
        ↓
¿Login exitoso?
  ├─ Sí → Guarda sesión → Muestra app
  └─ No → Muestra error en Login
        ↓
Usuario cierra sesión (logout)
        ↓
Vuelve a Login
```

---

## ⚙️ Configuración en Supabase

Para que funcione, necesitas:

### 1. **Habilitar Email/Password Auth**

En Supabase Dashboard:
```
Authentication → Providers → Email
  ├─ Enable Email Provider: ON
  ├─ Confirm email: OFF (para testing)
  └─ Autoconfirm new users: ON
```

### 2. **Crear usuario de prueba**

```sql
-- En SQL Editor de Supabase
INSERT INTO auth.users (email, email_confirmed_at, encrypted_password)
VALUES (
  'demo@example.com',
  NOW(),
  crypt('demo123456', gen_salt('bf'))
);
```

O usa el Dashboard:
```
Authentication → Users → Add User
  Email: demo@example.com
  Password: demo123456
  Auto confirm user: ON
```

### 3. **IMPORTANTE: Habilitar CORS**

En el archivo `supabaseClient.js`:
```javascript
// Ya está configurado, no cambies:
const supabaseKey = 'sb_publishable_...' // Clave PÚBLICA (anónima)
```

---

## 🛡️ Datos Guardados en Sesión

Por defecto, Supabase guarda:
- **Local Storage**: Session token (automático)
- **Cookies**: Tokens de sesión

Para usar datos de sesión en componentes:

```javascript
import { useAuth } from '@/hooks/useAuth'

function MiComponente() {
  const { user } = useAuth()

  return <p>ID: {user?.id}</p>  // ID único
         <p>Email: {user?.email}</p>
         <p>Creado: {user?.created_at}</p>
}
```

---

## 📊 Integración con tus Tablas

Ahora que tienes autenticación, en tus componentes:

```javascript
import { useAuth } from '../hooks/useAuth'

export default function Dashboard() {
  const { user } = useAuth()

  useEffect(() => {
    // Filtrar datos del usuario autenticado
    fetchDashboard(user.id)
  }, [user?.id])

  const fetchDashboard = async (userId) => {
    const { data } = await supabase
      .from('supervisors')
      .select('*')
      .eq('created_by', userId)  // Solo datos del usuario
  }
}
```

---

## 🧪 Testing

### Usuario de prueba:
- **Email**: demo@example.com
- **Contraseña**: demo123456

### Prueba el flujo:
1. Abre la app → Te muestra Login
2. Ingresa credenciales de prueba
3. Click "Iniciar Sesión"
4. Deberías ver el Dashboard
5. Recarga la página → Sesión persiste
6. Click "🚪 Salir" → Vuelves a Login

---

## ❌ Solucionar Problemas

### "Error: createClient is not defined"
- Verifica que `supabaseClient.js` esté en `src/`
- Import debe ser: `import { supabase } from '../supabaseClient'`

### "Login no funciona"
- Revisa que Email Auth esté habilitado en Supabase
- Verifica credenciales de usuario en Dashboard

### "Sesión se pierde al recargar"
- Normal si navegador tiene Private Mode
- El sistema guarda automáticamente en localStorage
- Revisa console.log para errores

### "useAuth dice 'debe estar en AuthProvider'"
- Comprueba que `main.jsx` envuelve `<App>` con `<AuthProvider>`

---

## 🔒 Próximos Pasos (Recomendado)

1. **Implementar RLS (Row Level Security)**
   - Protege tablas para que cada usuario solo vea su datos
   - Ver: `SQL_RLS_POLICIES.md`

2. **Agregar verificación de email**
   - Requiere activar "Confirm email" en Supabase

3. **Integrar OAuth (Google, GitHub)**
   - Más seguro y no requiere contraseña

4. **Two-Factor Authentication (2FA)**
   - Mayor seguridad para producción

---

## 📞 Referencia Completa

### AuthContext proporciona:

```javascript
{
  user,              // Usuario autenticado o null
  loading,           // boolean - durante carga
  error,             // string - mensaje de error
  login,             // async (email, password) → {success, user|error}
  signup,            // async (email, password) → {success, message|error}
  logout,            // async () → {success|error}
  isAuthenticated,   // boolean
}
```

### useAuth Hook:
```javascript
import { useAuth } from './hooks/useAuth'
const auth = useAuth()
```

---

**¡Tu app está lista para autenticación!** 🎉
