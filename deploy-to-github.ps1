# Script para automatizar git setup y push a GitHub
# Guarda como: deploy-to-github.ps1
# Uso: .\deploy-to-github.ps1

param(
    [string]$GitHubUsername,
    [string]$RepositoryName = "campoops-app",
    [string]$CommitMessage = "Initial commit: React + Vite + Supabase"
)

$ErrorActionPreference = "Stop"

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "Script: Deploy a GitHub y Vercel" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# ============================================
# VALIDAR INPUT
# ============================================

if ([string]::IsNullOrWhiteSpace($GitHubUsername)) {
    Write-Host "❌ Debes proporcionar tu usuario de GitHub" -ForegroundColor Red
    Write-Host "Uso: .\deploy-to-github.ps1 -GitHubUsername 'tu_usuario'" -ForegroundColor Yellow
    exit 1
}

Write-Host "✅ GitHub Username: $GitHubUsername" -ForegroundColor Green
Write-Host "✅ Repository Name: $RepositoryName" -ForegroundColor Green
Write-Host ""

# ============================================
# PASO 1: Verificar estructura del proyecto
# ============================================

Write-Host "PASO 1: Verificando estructura del proyecto..." -ForegroundColor Cyan

if (-not (Test-Path "package.json")) {
    Write-Host "❌ package.json no encontrado" -ForegroundColor Red
    Write-Host "⚠️ Asegúrate de estar en la raíz del proyecto" -ForegroundColor Yellow
    exit 1
}

Write-Host "✅ package.json encontrado" -ForegroundColor Green

# ============================================
# PASO 2: Crear .gitignore si no existe
# ============================================

Write-Host ""
Write-Host "PASO 2: Configurando .gitignore..." -ForegroundColor Cyan

if (-not (Test-Path ".gitignore")) {
    $gitignoreContent = @"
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
*.swp
*.swo
~*
"@
    
    Set-Content -Path ".gitignore" -Value $gitignoreContent -Encoding UTF8
    Write-Host "✅ .gitignore creado" -ForegroundColor Green
} else {
    Write-Host "✅ .gitignore ya existe" -ForegroundColor Green
}

# ============================================
# PASO 3: Crear vercel.json si no existe
# ============================================

Write-Host ""
Write-Host "PASO 3: Configurando vercel.json..." -ForegroundColor Cyan

if (-not (Test-Path "vercel.json")) {
    $vercelConfig = @{
        buildCommand = "npm run build"
        devCommand = "npm run dev"
        installCommand = "npm install"
        framework = "vite"
        outputDirectory = "dist"
        env = @(
            "VITE_SUPABASE_URL",
            "VITE_SUPABASE_ANON_KEY"
        )
    }
    
    $vercelJson = ConvertTo-Json -InputObject $vercelConfig -Depth 10
    Set-Content -Path "vercel.json" -Value $vercelJson -Encoding UTF8
    Write-Host "✅ vercel.json creado" -ForegroundColor Green
} else {
    Write-Host "✅ vercel.json ya existe" -ForegroundColor Green
}

# ============================================
# PASO 4: Inicializar Git (si no existe)
# ============================================

Write-Host ""
Write-Host "PASO 4: Inicializando Git..." -ForegroundColor Cyan

if (-not (Test-Path ".git")) {
    Write-Host "🔧 git init..." -ForegroundColor Gray
    git init
    
    Write-Host "🔧 Configurando user.name y user.email..." -ForegroundColor Gray
    git config user.name "Deploy Script"
    git config user.email "dev@campoops.local"
    
    Write-Host "✅ Git inicializado" -ForegroundColor Green
} else {
    Write-Host "✅ Git ya está inicializado" -ForegroundColor Green
}

# ============================================
# PASO 5: Agregar archivos
# ============================================

Write-Host ""
Write-Host "PASO 5: Agregando archivos..." -ForegroundColor Cyan

Write-Host "🔧 git add ." -ForegroundColor Gray
git add .

Write-Host "✅ Archivos agregados" -ForegroundColor Green

# ============================================
# PASO 6: Primer commit
# ============================================

Write-Host ""
Write-Host "PASO 6: Creando commit..." -ForegroundColor Cyan

Write-Host "🔧 git commit -m '$CommitMessage'" -ForegroundColor Gray
git commit -m $CommitMessage

Write-Host "✅ Commit creado" -ForegroundColor Green

# ============================================
# PASO 7: Conectar remote y push
# ============================================

Write-Host ""
Write-Host "PASO 7: Conectando GitHub y haciendo push..." -ForegroundColor Cyan

$remoteUrl = "https://github.com/$GitHubUsername/$RepositoryName.git"

Write-Host "🔧 git branch -M main" -ForegroundColor Gray
git branch -M main

Write-Host "🔧 git remote add origin $remoteUrl" -ForegroundColor Gray
git remote add origin $remoteUrl

Write-Host "🔧 git push -u origin main" -ForegroundColor Gray
git push -u origin main

Write-Host "✅ Push completado" -ForegroundColor Green

# ============================================
# RESUMEN FINAL
# ============================================

Write-Host ""
Write-Host "================================================" -ForegroundColor Green
Write-Host "✅ ¡ÉXITO! Tu código está en GitHub" -ForegroundColor Green
Write-Host "================================================" -ForegroundColor Green
Write-Host ""

Write-Host "📍 Próximos pasos:" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Abre Vercel: https://vercel.com" -ForegroundColor Yellow
Write-Host "2. Haz login con GitHub" -ForegroundColor Yellow
Write-Host "3. Click 'New Project'" -ForegroundColor Yellow
Write-Host "4. Selecciona tu repositorio: $RepositoryName" -ForegroundColor Yellow
Write-Host "5. Framework Preset: Vite (auto) ✓" -ForegroundColor Yellow
Write-Host "6. Environment Variables:" -ForegroundColor Yellow
Write-Host "   - VITE_SUPABASE_URL=..." -ForegroundColor Yellow
Write-Host "   - VITE_SUPABASE_ANON_KEY=..." -ForegroundColor Yellow
Write-Host "7. Click 'Deploy'" -ForegroundColor Yellow
Write-Host ""
Write-Host "📊 Repository URL:" -ForegroundColor Cyan
Write-Host "$remoteUrl" -ForegroundColor White
Write-Host ""
Write-Host "💡 De aquí en adelante, cada push auto-deploya en Vercel:" -ForegroundColor Cyan
Write-Host "git add . && git commit -m 'cambios' && git push origin main" -ForegroundColor White
Write-Host ""
