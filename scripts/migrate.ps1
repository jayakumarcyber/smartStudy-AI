param(
    [switch]$Create = $false,
    [string]$Message = ""
)

$ErrorActionPreference = "Stop"
$ProjectDir = Split-Path -Parent (Split-Path -Parent $PSCommandPath)
$BackendDir = Join-Path $ProjectDir "backend"

Write-Host "=== SmartStudy AI Database Migration ===" -ForegroundColor Cyan

Set-Location -LiteralPath $BackendDir

if (-not (Test-Path "venv")) {
    Write-Host "Creating virtual environment..." -ForegroundColor Yellow
    python -m venv venv
}

$venvActivate = Join-Path $BackendDir "venv\Scripts\Activate.ps1"
. $venvActivate

pip install -q -r requirements.txt

if ($Create) {
    if ([string]::IsNullOrEmpty($Message)) {
        Write-Host "Error: -Message is required when using -Create" -ForegroundColor Red
        exit 1
    }
    Write-Host "Creating new migration: $Message" -ForegroundColor Yellow
    alembic revision --autogenerate -m "$Message"
} else {
    Write-Host "Applying migrations..." -ForegroundColor Yellow
    alembic upgrade head
}

if ($LASTEXITCODE -eq 0) {
    Write-Host "Migration completed successfully." -ForegroundColor Green
} else {
    Write-Host "Migration failed." -ForegroundColor Red
    exit 1
}

deactivate
