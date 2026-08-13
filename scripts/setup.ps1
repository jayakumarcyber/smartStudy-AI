param(
    [switch]$Dev,
    [switch]$Prod,
    [switch]$Install
)

$ErrorActionPreference = "Stop"

function Write-Step {
    param([string]$Message)
    Write-Host "==> $Message" -ForegroundColor Cyan
}

function Check-Command {
    param([string]$Command)
    $null = Get-Command $Command -ErrorAction SilentlyContinue
}

if ($Install) {
    Write-Step "Checking prerequisites..."

    if (-not (Check-Command "node")) {
        Write-Host "Node.js is required. Install from https://nodejs.org" -ForegroundColor Red
        exit 1
    }

    if (-not (Check-Command "python")) {
        Write-Host "Python 3.12+ is required. Install from https://python.org" -ForegroundColor Red
        exit 1
    }

    if (-not (Check-Command "docker")) {
        Write-Host "Docker is required. Install from https://docker.com" -ForegroundColor Red
        exit 1
    }

    Write-Step "Installing backend dependencies..."
    Set-Location -LiteralPath "backend"
    python -m venv venv
    .\venv\Scripts\Activate.ps1
    pip install -r requirements.txt

    Set-Location -LiteralPath ".."

    Write-Step "Installing frontend dependencies..."
    Set-Location -LiteralPath "frontend"
    npm install
    Set-Location -LiteralPath ".."

    Write-Step "Creating .env from example..."
    if (-not (Test-Path "backend\.env")) {
        Copy-Item "backend\.env.example" "backend\.env"
    }

    Write-Step "Setup complete!" -ForegroundColor Green
}

if ($Dev) {
    Write-Step "Starting development environment..."

    Write-Step "Starting backend..."
    $backendJob = Start-Job -ScriptBlock {
        Set-Location -LiteralPath "backend"
        .\venv\Scripts\Activate.ps1
        uvicorn app.main:app --reload --host 0.0.0.0 --port 8001
    }

    Write-Step "Starting frontend..."
    $frontendJob = Start-Job -ScriptBlock {
        Set-Location -LiteralPath "frontend"
        npm run dev
    }

    Write-Step "Development servers starting..."
    Write-Host "Frontend: http://localhost:3000" -ForegroundColor Green
    Write-Host "Backend:  http://localhost:8001" -ForegroundColor Green
    Write-Host "Docs:     http://localhost:8001/docs" -ForegroundColor Green

    $backendJob | Wait-Job
    $frontendJob | Wait-Job
}

if ($Prod) {
    Write-Step "Starting production environment..."
    docker compose -f docker/docker-compose.yml up -d --build
    Write-Step "Production environment started!" -ForegroundColor Green
}
