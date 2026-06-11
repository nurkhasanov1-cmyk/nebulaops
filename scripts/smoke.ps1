$ErrorActionPreference = "Stop"

$api = $env:API_BASE
if (-not $api) {
  $api = "http://localhost:8080"
}

Write-Host "Checking $api/health"
Invoke-RestMethod "$api/health" | ConvertTo-Json

Write-Host "Checking $api/api/summary"
Invoke-RestMethod "$api/api/summary" | ConvertTo-Json
