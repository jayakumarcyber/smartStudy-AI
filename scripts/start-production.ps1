param(
    [ValidateSet("dev","prod")]
    [string]$Mode = "dev"
)

$ErrorActionPreference = "Stop"
$ProjectRoot = Split-Path -Parent $PSScriptRoot

function Write-Status {
    param([string]$Message, [string]$Color = "Green")
    Write-Host "[+] $Message" -ForegroundColor $Color
}

function Wait-ForPort {
    param([int]$Port, [int]$TimeoutSeconds = 30)
    $timer = [System.Diagnostics.Stopwatch]::StartNew()
    while ($timer.Elapsed.TotalSeconds -lt $TimeoutSeconds) {
        $conn = netstat -ano | Select-String "LISTENING" | Select-String ":$Port "
        if ($conn) { return $true }
        Start-Sleep -Seconds 1
    }
    return $false
}

# Verify prerequisites
Write-Status "Checking prerequisites..."

$python = Get-Command "python" -ErrorAction SilentlyContinue
if (-not $python) {
    Write-Host "ERROR: Python not found. Install Python 3.12+" -ForegroundColor Red
    exit 1
}

$node = Get-Command "node" -ErrorAction SilentlyContinue
if (-not $node) {
    Write-Host "ERROR: Node.js not found. Install Node.js 20+" -ForegroundColor Red
    exit 1
}

$npm = Get-Command "npm" -ErrorAction SilentlyContinue
if (-not $npm) {
    Write-Host "ERROR: npm not found." -ForegroundColor Red
    exit 1
}

# Setup backend
Write-Status "Setting up backend..."
$backendDir = Join-Path $ProjectRoot "backend"
Set-Location $backendDir

$venvDir = Join-Path $backendDir "venv"
if (-not (Test-Path $venvDir)) {
    Write-Status "Creating Python virtual environment..."
    python -m venv $venvDir
}

$pip = Join-Path $venvDir "Scripts\pip.exe"
if ($Mode -eq "prod") {
    & $pip install -r requirements.txt --quiet
} else {
    & $pip install -r requirements.txt --quiet
}

# Setup frontend
Write-Status "Setting up frontend..."
$frontendDir = Join-Path $ProjectRoot "frontend"
Set-Location $frontendDir

if (-not (Test-Path (Join-Path $frontendDir "node_modules"))) {
    & npm install --silent
}

# Build frontend for production
if ($Mode -eq "prod") {
    Write-Status "Building frontend for production..."
    & npm run build
    if ($LASTEXITCODE -ne 0) {
        Write-Host "ERROR: Frontend build failed." -ForegroundColor Red
        exit 1
    }
}

# Start services
Write-Status "Starting backend..."
$uvicorn = Join-Path $venvDir "Scripts\uvicorn.exe"
$backendLog = Join-Path $backendDir "backend.log"

if ($Mode -eq "prod") {
    $backendArgs = @("app.main:app", "--host", "0.0.0.0", "--port", "8001", "--workers", "4")
} else {
    $backendArgs = @("app.main:app", "--host", "0.0.0.0", "--port", "8001", "--reload")
}

$ps = Start-Process -FilePath $uvicorn -ArgumentList $backendArgs -WindowStyle Hidden -PassThru -RedirectStandardOutput $backendLog
Write-Status "Backend starting (PID: $($ps.Id))..."

if (-not (Wait-ForPort -Port 8001 -TimeoutSeconds 15)) {
    Write-Host "ERROR: Backend failed to start. Check backend.log" -ForegroundColor Red
    exit 1
}
Write-Status "Backend is running on http://localhost:8001"

Write-Status "Starting frontend..."
$frontendLog = Join-Path $frontendDir "frontend.log"
if ($Mode -eq "prod") {
    & npm start *>$frontendLog
} else {
    $ps2 = Start-Process -FilePath "cmd" -ArgumentList "/c npm run dev" -WindowStyle Hidden -PassThru -RedirectStandardOutput $frontendLog
}

if (Wait-ForPort -Port 3000 -TimeoutSeconds 30) {
    Write-Status "Frontend is running on http://localhost:3000"
} else {
    Write-Host "WARNING: Frontend may not be ready yet. Check frontend.log" -ForegroundColor Yellow
}

Write-Status "System is running!" -Color "Cyan"
Write-Status "  Frontend : http://localhost:3000" -Color "Cyan"
Write-Status "  Backend  : http://localhost:8001" -Color "Cyan"
Write-Status "  Health   : http://localhost:8001/health" -Color "Cyan"
Write-Host "`nPress Ctrl+C to stop all services."
