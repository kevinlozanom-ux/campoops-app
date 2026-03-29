# 📋 CHECKLIST: Deploy a Vercel (Paso a Paso)

## ✅ FASE 1: Preparar Proyecto Local (10 min)

### A. Verificar que todo compila

```bash
npm run dev              # Debe abrir en localhost:5173
# Presiona CTRL+C para detener
```

- [ ] La app abre sin errores
- [ ] Login funciona
- [ ] Dashboard carga datos
- [ ] Chat en tiempo real
- [ ] Mapa desplega correctamente

### B. Verificar archivos necesarios

```bash
# Estos archivos DEBEN existir en C:\Users\kevin\campoops-app\:
ls package.json          # ✓ debe existir
ls src\main.jsx          # ✓ debe existir
ls vite.config.js        # ✓ debe existir
```

- [ ] `package.json` existe
- [ ] `src/` carpeta existe
- [ ] `vite.config.js` existe

### C. Crear archivos de configuración

```powershell
# .gitignore (si no existe)
@"
node_modules/
.env
.env.local
dist/
"@ | Out-File .gitignore -Encoding UTF8

# vercel.json (si no existe)
@{
    buildCommand = "npm run build"
    outputDirectory = "dist"
    framework = "vite"
    env = @("VITE_SUPABASE_URL", "VITE_SUPABASE_ANON_KEY")
} | ConvertTo-Json | Out-File vercel.json -Encoding UTF8
```

- [ ] `.gitignore` creado
- [ ] `vercel.json` creado

---

## ✅ FASE 2: GitHub (5 min)

### A. Crear repositorio

```
1. Abre: https://github.com/new
2. Repository name: campoops-app
3. Public
4. Click: Create repository
```

- [ ] Repositorio creado en GitHub
- [ ] Tienes la URL: `https://github.com/TU_USUARIO/campoops-app.git`

### B. Subir código a GitHub

**OPCIÓN FÁCIL (Script):**

```powershell
cd C:\Users\kevin\campoops-app
.\deploy-to-github.ps1 -GitHubUsername "TU_USUARIO"
# Reemplaza TU_USUARIO con tu user de GitHub
```

**O MANUAL:**

```powershell
cd C:\Users\kevin\campoops-app
git init
git config user.name "Tu Nombre"
git config user.email "tu@email.com"
git add .
git commit -m "Initial commit: React + Vite + Supabase"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/campoops-app.git
git push -u origin main
```

- [ ] `git init` completado
- [ ] `git commit` completado
- [ ] `git push` completado
- [ ] Código visible en GitHub (abre tu repo)

---

## ✅ FASE 3: Configurar Vercel (3 min)

### A. Conectar GitHub a Vercel

```
1. Abre: https://vercel.com
2. Click: "Continue with GitHub"
3. Autoriza Vercel para acceder a tus repos
```

- [ ] Sesión iniciada en Vercel
- [ ] Vercel puede ver tus repositorios

### B. Crear nuevo proyecto

```
1. Click: "New Project" (botón grande)
2. Selecciona: campoops-app
3. Click: "Import"
```

- [ ] Repositorio campoops-app seleccionado

### C. Configurar build

En la siguiente pantalla, verifica:

| Opción | Valor Esperado |
|--------|---|
| **Framework** | Vite ✓ |
| **Build Command** | npm run build ✓ |
| **Output Directory** | dist ✓ |
| **Install Command** | npm install ✓ |
| **NODE_ENV** | production ✓ |

- [ ] Build settings correctos

---

## ✅ FASE 4: Variables de Entorno (2 min)

### A. Obtener valores de Supabase

```
1. Abre: https://app.supabase.com
2. Selecciona tu proyecto
3. Settings → API
4. Copia:
   - Project URL → Esto es VITE_SUPABASE_URL
   - anon public → Esto es VITE_SUPABASE_ANON_KEY
```

**Ejemplo:**
```
VITE_SUPABASE_URL = https://abcdef123456.supabase.co

VITE_SUPABASE_ANON_KEY = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

- [ ] Copié VITE_SUPABASE_URL
- [ ] Copié VITE_SUPABASE_ANON_KEY

### B. Agregar a Vercel

En Vercel, busca sección **"Environment Variables"**:

**Variable 1:**
```
Name:  VITE_SUPABASE_URL
Value: https://abcdef123456.supabase.co
Click: "Add"
```

**Variable 2:**
```
Name:  VITE_SUPABASE_ANON_KEY
Value: eyJhbGciOi...
Click: "Add"
```

- [ ] VITE_SUPABASE_URL agregada
- [ ] VITE_SUPABASE_ANON_KEY agregada

### C. Verify en código

Verifica que tu `supabaseClient.js` usa estas variables:

```javascript
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
```

- [ ] supabaseClient.js usa variables correctas

---

## ✅ FASE 5: Deploy (1 min)

### A. Hacer click en Deploy

En Vercel, busca botón azul **"Deploy"** y click.

Verás pantalla de progreso:
```
Building...
Installing dependencies ▓▓▓ ✓
Running build command ▓▓▓ ✓
Finalizing deployment ▓▓▓ ✓
```

Espera 2-3 minutos.

- [ ] Deploy iniciado

### B. Esperar a que termine

Cuando veas:
```
✓ Deployment successful!
```

Haz click en **"Visit"**

- [ ] Deployment completado sin errores
- [ ] App abierta en tu navegador

---

## ✅ VERIFICACIÓN FINAL

### A. ¿Está online?

```
Tu URL: https://campoops-app.vercel.app
(O la que te asignó Vercel)
```

- [ ] Página carga correctamente

### B. ¿Funciona el login?

```
1. Intenta hacer login
2. Username: demo@example.com
3. Password: demo123456
```

- [ ] Login funciona
- [ ] Dashboard carga datos de Supabase

### C. ¿Funciona el chat?

```
1. Abre Chat
2. Envía un mensaje
3. Debe aparecer en tiempo real
```

- [ ] Chat envía mensajes
- [ ] Mensajes aparecen en tiempo real

### D. ¿Funciona el mapa?

```
1. Abre Mapa
2. Debe mostrar marcadores
3. Debe mostrar el mapa
```

- [ ] Mapa carga correctamente
- [ ] Supervisores visibles

---

## 🎯 Checklist de Deploy COMPLETO

```
FASE 1: Local
  ☐ App funciona localmente (npm run dev)
  ☐ .gitignore creado
  ☐ vercel.json creado

FASE 2: GitHub
  ☐ Repositorio creado en GitHub
  ☐ Git inicializado localmente
  ☐ Código pushed a GitHub

FASE 3: Vercel
  ☐ Proyecto creado en Vercel
  ☐ Repositorio GitHub conectado
  ☐ Build settings verificados

FASE 4: Variables
  ☐ VITE_SUPABASE_URL configurada
  ☐ VITE_SUPABASE_ANON_KEY configurada
  ☐ Variables verificadas en Vercel

FASE 5: Deploy
  ☐ Deploy completado sin errores
  ☐ App online en https://campoops-app.vercel.app

VERIFICACIÓN:
  ☐ Login funciona
  ☐ Dashboard carga datos
  ☐ Chat en tiempo real
  ☐ Mapa muestra supervisores
```

---

## 🔄 Después del Deploy

De ahora en adelante, para actualizar tu app:

```powershell
# 1. Haz cambios en tu código localmente
# 2. Verifica que funciona: npm run dev
# 3. Sube a GitHub:

git add .
git commit -m "Descripción de cambios"
git push origin main

# 4. Vercel automáticamente:
#    - Detecta cambios en GitHub
#    - Compila el proyecto
#    - Deploya la nueva versión
#    - Tu app se actualiza en 1-2 minutos
```

---

## ❓ Preguntas Frecuentes

**P: ¿Cuánto cuesta?**
R: Vercel es gratis para Node.js y Next.js. Tu app está 100% gratis.

**P: ¿Puedo usar un dominio personalizado?**
R: Sí. Vercel Dashboard → Settings → Domains

**P: ¿Mi código es privado?**
R: Tu repositorio GitHub es público (a menos que lo hagas privado). Para código privado, haz el repo privado en GitHub y Vercel seguirá viendo.

**P: ¿Se resetea mi base de datos Supabase?**
R: No. Los datos en Supabase son independientes de Vercel. Persisten siempre.

**P: ¿Pierdlo los datos al redeploy?**
R: No. Supabase mantiene todos los datos. Solo se redeploya el código de React.

**P: ¿Qué pasa si hay error en el deploy?**
R: La versión anterior sigue funcionando. Puedes redeploy nuevamente.

---

## 🚀 ¡Listo!

**Tu app está online, segura y escalable.**

Ahora puedes compartir el link con el mundo:
```
https://campoops-app.vercel.app
```

---

**¿Necesitas ayuda? Revisa DEPLOY_A_VERCEL.md o COMANDOS_RAPIDOS_DEPLOY.md**
