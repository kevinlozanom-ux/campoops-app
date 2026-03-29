# 🚀 COMANDOS RÁPIDOS - DEPLOY A VERCEL

## 📋 OPCIÓN A: Automático con Script (RECOMENDADO)

### Solo necesitas tu usuario de GitHub

```powershell
cd C:\Users\kevin\campoops-app

# Reemplaza 'TU_USUARIO' con tu usuario de GitHub
.\deploy-to-github.ps1 -GitHubUsername "TU_USUARIO"

# Ejemplo:
.\deploy-to-github.ps1 -GitHubUsername "juan123"
```

**¿Qué hace?**
- ✅ Crea `.gitignore`
- ✅ Crea `vercel.json`
- ✅ Inicializa Git
- ✅ Hace primer commit
- ✅ Sube a GitHub
- ✅ Listo para Vercel ✓

---

## 📋 OPCIÓN B: Manual Paso a Paso

Si prefieres ejecutar comandos a mano:

### Paso 1: Inicializar Git

```powershell
cd C:\Users\kevin\campoops-app

git init
git config user.name "Tu Nombre"
git config user.email "tu@email.com"
```

### Paso 2: Crear `.gitignore`

```powershell
@"
node_modules/
.env
.env.local
.env.*.local
dist/
.DS_Store
*.log
.vscode/
.idea/
.vercel
"@ | Out-File -FilePath .gitignore -Encoding UTF8
```

### Paso 3: Crear `vercel.json`

```powershell
@{
    buildCommand = "npm run build"
    devCommand = "npm run dev"
    installCommand = "npm install"
    framework = "vite"
    outputDirectory = "dist"
    env = @("VITE_SUPABASE_URL", "VITE_SUPABASE_ANON_KEY")
} | ConvertTo-Json | Out-File -FilePath vercel.json -Encoding UTF8
```

### Paso 4: Agregar archivos

```powershell
git add .
```

### Paso 5: Primer commit

```powershell
git commit -m "Initial commit: React + Vite + Supabase"
```

### Paso 6: Conectar con GitHub

Reemplaza `TU_USUARIO` y `TU_REPO`:

```powershell
git branch -M main
git remote add origin https://github.com/TU_USUARIO/TU_REPO.git
git push -u origin main
```

---

## 🔑 Variables de Entorno para Vercel

Una vez que crees el proyecto en Vercel, necesitas agregar estas variables:

### Obtener tus valores de Supabase:

1. Abre **Supabase Dashboard**
2. Tu proyecto → **Settings** → **API**
3. Busca:
   - **Project URL** (La URL de tu proyecto)
   - **anon public** (La clave pública)

### Agregar a Vercel:

En Vercel Dashboard → Tu Proyecto → **Settings** → **Environment Variables**

```
VITE_SUPABASE_URL = https://tu-proyecto.supabase.co

VITE_SUPABASE_ANON_KEY = eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## 🔄 Cambios Futuros (Después de estar en Vercel)

```powershell
# Hacer cambios locales
# ... edita tus archivos ...

# Luego:
git add .
git commit -m "Descripción de cambios"
git push origin main

# ↓ Vercel automáticamente deploya en 1-2 minutos
```

---

## ❌ Errores Comunes

### "fatal: not a git repository"

```powershell
# Solución: Asegúrate de estar en la carpeta correcta
cd C:\Users\kevin\campoops-app
ls .git
```

### "permission denied" al ejecutar script

```powershell
# Solución en PowerShell:
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
.\deploy-to-github.ps1 -GitHubUsername "TU_USUARIO"
```

### "fatal: A branch named 'main' already exists"

```powershell
# El proyecto ya tiene ramas, no hay problema
# Continúa con:
git push -u origin main
```

### Remote origin ya existe

```powershell
# Si ves: "fatal: remote origin already exists"
git remote remove origin
git remote add origin https://github.com/TU_USUARIO/TU_REPO.git
git push -u origin main
```

---

## ✅ Verificación Rápida

```powershell
# ¿Está Git inicializado?
git status

# ¿Está conectado a GitHub?
git remote -v

# ¿Qué va a deployar?
git log --oneline
```

---

## 🎯 Resumen

**Opción Fácil (Recomendado):**
```powershell
.\deploy-to-github.ps1 -GitHubUsername "TU_USUARIO"
```

**Luego en Vercel:**
1. Abre https://vercel.com
2. "New Project" 
3. Selecciona tu repo
4. Agrega variables de Supabase
5. Click "Deploy"
6. ✅ En línea

---

**¿Necesitas más ayuda? Ver DEPLOY_A_VERCEL.md**
