# 🚀 DEPLOY REACT + VITE a VERCEL - GUÍA PASO A PASO

## 📋 Requisitos Previos

- ✅ Node.js instalado
- ✅ Git instalado
- ✅ Cuenta GitHub (gratis en github.com)
- ✅ Cuenta Vercel (gratis en vercel.com)
- ✅ App React con Vite funcionando localmente

## ⏱️ Tiempo Total: ~15-20 minutos

---

## PASO 1️⃣: Preparar Proyecto Local (2 minutos)

### 1.1 Verificar que todo funciona

```bash
cd C:\Users\kevin\campoops-app
npm run dev
```

Debe abrir en `http://localhost:5173` sin errores.

Presiona `CTRL+C` para detener el servidor.

### 1.2 Crear archivo `.gitignore` (si no existe)

```bash
# En la raíz del proyecto (C:\Users\kevin\campoops-app)
# Crea o verifica que exista .gitignore con:

node_modules/
.env
.env.local
.env.*.local
dist/
.DS_Store
*.log
.vscode/
.idea/
```

### 1.3 Crear archivo `vercel.json` (configuración Vercel)

```bash
# En la raíz: C:\Users\kevin\campoops-app\vercel.json
```

```json
{
  "buildCommand": "npm run build",
  "devCommand": "npm run dev",
  "installCommand": "npm install",
  "framework": "vite",
  "outputDirectory": "dist",
  "env": [
    "VITE_SUPABASE_URL",
    "VITE_SUPABASE_ANON_KEY"
  ]
}
```

---

## PASO 2️⃣: Crear Repositorio en GitHub (3 minutos)

### 2.1 Ir a GitHub

```
Abre: https://github.com/new
```

### 2.2 Llenar formulario

| Campo | Valor |
|-------|-------|
| **Repository name** | `campoops-app` |
| **Description** | (opcional) `Dashboard supervisores con Supabase` |
| **Public/Private** | Public |
| **.gitignore** | Selecciona "Node" |
| **License** | MIT (opcional) |

### 2.3 Crear repositorio

Haz click en **"Create repository"**

Verás una página con instrucciones. Copia la URL que se parece a:
```
https://github.com/TU_USUARIO/campoops-app.git
```

---

## PASO 3️⃣: Inicializar Git Localmente (3 minutos)

### 3.1 Abre PowerShell en tu proyecto

```powershell
cd C:\Users\kevin\campoops-app
```

### 3.2 Inicializar Git (SOLO SI NO ESTÁ INICIALIZADO)

Primero verifica si ya existe `.git`:

```powershell
ls -Force | grep ".git"
```

**Si NO ves carpeta `.git`**, ejecuta:

```powershell
git init
git config user.name "Tu Nombre"
git config user.email "tu@email.com"
```

**Si YA ves `.git`**, omite este paso.

### 3.3 Agregar archivos

```powershell
git add .
```

### 3.4 Primer commit

```powershell
git commit -m "Initial commit: React + Vite + Supabase"
```

### 3.5 Conectar con GitHub

Reemplaza `TU_USUARIO` con tu usuario de GitHub:

```powershell
git branch -M main
git remote add origin https://github.com/TU_USUARIO/campoops-app.git
git push -u origin main
```

Verás algo como:
```
Enumerating objects: 45, done.
Counting objects: 100% (45/45), done.
Creating deltas: 100% (23/23), done.
```

**✅ Tu código está en GitHub**

---

## PASO 4️⃣: Conectar Vercel a GitHub (2 minutos)

### 4.1 Ir a Vercel

```
https://vercel.com
```

### 4.2 Iniciar sesión

- Click en **"Continue with GitHub"**
- Autoriza a Vercel para acceder a tus repos

### 4.3 Importar proyecto

Debería mostrarte tu nuevo repo `campoops-app`. Click en **Import**

---

## PASO 5️⃣: Configurar Proyecto en Vercel (3 minutos)

### 5.1 Framework Preset

Verifica que esté seleccionado: **"Vite"** (debería auto-detectarse)

### 5.2 Build & Development Settings

Debe verse así:

| Opción | Valor |
|--------|-------|
| **Framework Preset** | Vite |
| **Build Command** | `npm run build` |
| **Output Directory** | `dist` |
| **Install Command** | `npm install` |

✅ Debe estar todo autocompletado.

### 5.3 Root Directory

Deja en blanco (la raíz es donde está `package.json`)

### 5.4 Node.js Version (Opcional)

Si dice "Node.js 18.x", está bien. No cambies nada.

---

## PASO 6️⃣: Agregar Variables de Entorno (2 minutos)

### 6.1 En la sección "Environment Variables"

Agrega tus variables de Supabase:

**Variable 1:**
```
Name:  VITE_SUPABASE_URL
Value: https://tu-proyecto.supabase.co
```

**Variable 2:**
```
Name:  VITE_SUPABASE_ANON_KEY
Value: eyJhbGciOiJIUzI1NiIs... (tu clave anon completa)
```

### 6.2 ¿De dónde sacar estas claves?

1. Abre Supabase Dashboard
2. Proyecto → **Settings** → **API**
3. Busca:
   - **Project URL** → Copia a `VITE_SUPABASE_URL`
   - **anon public** → Copia a `VITE_SUPABASE_ANON_KEY`

### 6.3 Hacer click en "Add"

Después de cada variable, haz click en **"Add"**

---

## PASO 7️⃣: Deploy (1 minuto)

### 7.1 Botón Deploy

Haz click en **"Deploy"**

Verás pantalla azul de progreso:
```
Building...
Installing dependencies... ✓
Running build command... ✓
Finalizing deployment... ✓
```

Espera 2-3 minutos a que termine.

### 7.2 ¡Éxito! 🎉

Cuando veas:
```
✓ Deployment successful
```

Haz click en **"Visit"** y se abrirá tu app en línea.

---

## 📱 Tu App Está Online

Tu dominio será algo como:
```
https://campoops-app.vercel.app
```

O personalizado si lo configuras.

---

## 🔄 Futuros Cambios (Automatizado)

De ahora en adelante, **cada vez que hagas push a GitHub**, Vercel automáticamente:

1. ✅ Detecta cambios
2. ✅ Instala dependencias
3. ✅ Compila el proyecto
4. ✅ Deploya la nueva versión
5. ✅ Genera URL live en segundos

Ejemplo:

```powershell
# Después de hacer cambios locales:
git add .
git commit -m "Agregar nueva feature"
git push origin main

# Vercel automáticamente deploya en ~2 minutos
```

---

## ❌ Troubleshooting

### Error: "Build failed"

**Causa**: Variables de entorno mal configuradas o código con errores

**Solución:**
```bash
# Localmente, verifica:
npm run build

# Debe generar carpeta 'dist' sin errores
```

### Error: "Cannot find module"

**Causa**: Falta instalar dependencia

**Solución:**
```bash
npm install
npm run build
git add .
git commit -m "Fix: install dependencies"
git push origin main
```

### Vercel no actualiza después de push

**Solución:**
1. Abre Vercel Dashboard
2. Click en tu proyecto
3. Ir a **"Deployments"**
4. Click en **"Redeploy"** botón gris

### Variables de entorno no se cargan

**Solución:**
```javascript
// Verifica en tu código que accedes correctamente:
console.log(import.meta.env.VITE_SUPABASE_URL);

// Debe mostrar la URL, no undefined
```

Si mostrar `undefined`, las variables no están configuradas en Vercel.

---

## ✅ Checklist Final

- [ ] Repositorio creado en GitHub
- [ ] Código pushed a GitHub (`git push`)
- [ ] Proyecto importado en Vercel
- [ ] Variables de entorno configuradas (`VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY`)
- [ ] Deploy completado sin errores
- [ ] App abierta en navegador desde URL de Vercel
- [ ] Login funciona
- [ ] Dashboard carga datos de Supabase
- [ ] Chat en tiempo real funciona
- [ ] Mapa carga correctamente

---

## 🌐 Cambiar Dominio (Opcional)

Si quieres un dominio personalizado:

1. Vercel Dashboard → Tu proyecto
2. **Settings** → **Domains**
3. Agrega tu dominio
4. Vercel te da instrucciones DNS

---

## 📊 Monitoreo

Vercel te da panel con:

- ✅ **Deployments**: Historial de cambios
- ✅ **Analytics**: Visitors, Request per minute
- ✅ **Logs**: Errores en tiempo real
- ✅ **Functions**: Si usas API routes

---

## 🎯 Conclusión

**Tu app está lista para:**
- ✅ El mundo 🌍
- ✅ Usuarios reales
- ✅ Producción
- ✅ Dominio personalizado
- ✅ Escalado automático

**Cualquier cambio local:**
```powershell
git add .
git commit -m "Tu mensaje"
git push origin main
# ↓
# Vercel deploya automáticamente en ~1-2 minutos
```

---

**¿Listo? Comienza con PASO 1️⃣**
