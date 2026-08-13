param(
    [Parameter(Mandatory=$true)]
    [string]$BackupFile
)

$ErrorActionPreference = "Stop"
$DbName = "smartstudy_ai"

if (-not (Test-Path $BackupFile)) {
    Write-Host "Error: Backup file not found: $BackupFile" -ForegroundColor Red
    exit 1
}

Write-Host "WARNING: This will DROP the existing database and restore from backup." -ForegroundColor Red
$Confirm = Read-Host "Are you sure you want to continue? (y/N)"
if ($Confirm -ne "y" -and $Confirm -ne "Y") {
    Write-Host "Restore cancelled." -ForegroundColor Yellow
    exit 0
}

Write-Host "=== SmartStudy AI Database Restore ===" -ForegroundColor Cyan
Write-Host "Backup file: $BackupFile"

$containerCheck = docker ps --format '{{.Names}}' 2>$null
if ($containerCheck -contains "smartstudy-postgres") {
    Write-Host "Restoring via Docker..." -ForegroundColor Yellow
    & cmd /c "type ""$BackupFile"" | gunzip | docker exec -i smartstudy-postgres psql -U postgres $DbName"
} else {
    Write-Host "Restoring via local psql..." -ForegroundColor Yellow
    & cmd /c "type ""$BackupFile"" | gunzip | psql -U postgres -h localhost $DbName"
}

if ($LASTEXITCODE -eq 0) {
    Write-Host "Restore completed successfully." -ForegroundColor Green
} else {
    Write-Host "Restore failed." -ForegroundColor Red
    exit 1
}
