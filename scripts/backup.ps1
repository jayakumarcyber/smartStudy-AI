param(
    [string]$BackupDir = "",
    [int]$RetentionDays = 7
)

$ErrorActionPreference = "Stop"
$ProjectDir = Split-Path -Parent (Split-Path -Parent $PSCommandPath)

if ([string]::IsNullOrEmpty($BackupDir)) {
    $BackupDir = Join-Path $ProjectDir "database\backups"
}
if (-not (Test-Path $BackupDir)) {
    New-Item -ItemType Directory -Path $BackupDir -Force | Out-Null
}

$Timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$DbName = "smartstudy_ai"

Write-Host "=== SmartStudy AI Database Backup ===" -ForegroundColor Cyan
Write-Host "Timestamp: $Timestamp"

$BackupFile = Join-Path $BackupDir "${DbName}_${Timestamp}.sql.gz"

$containerCheck = docker ps --format '{{.Names}}' 2>$null
if ($containerCheck -contains "smartstudy-postgres") {
    Write-Host "Creating backup via Docker..." -ForegroundColor Yellow
    docker exec smartstudy-postgres pg_dump -U postgres "$DbName" | gzip > $BackupFile
} else {
    Write-Host "Attempting local pg_dump..." -ForegroundColor Yellow
    $env:PGPASSWORD = if ($env:PGPASSWORD) { $env:PGPASSWORD } else { "postgres" }
    & pg_dump -U postgres -h localhost "$DbName" 2>$null | gzip > $BackupFile
    if (-not $?) {
        Write-Host "Error: Failed to create backup." -ForegroundColor Red
        exit 1
    }
}

$BackupSize = (Get-Item $BackupFile).Length / 1MB
Write-Host "Backup created: $BackupFile ($([math]::Round($BackupSize, 2)) MB)" -ForegroundColor Green

Write-Host "Cleaning up backups older than $RetentionDays days..." -ForegroundColor Yellow
Get-ChildItem -Path $BackupDir -Filter "${DbName}_*.sql.gz" | Where-Object {
    $_.CreationTime -lt (Get-Date).AddDays(-$RetentionDays)
} | Remove-Item -Force

Write-Host "Backup complete." -ForegroundColor Green
