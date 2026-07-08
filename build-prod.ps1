# Builds the React frontend and copies it into backend/public, producing a
# single deployable Node app (the backend serves the frontend). Run this before
# deploying to Azure.
#
# Usage (from the gymmate folder):   ./build-prod.ps1

Write-Host "Building frontend..." -ForegroundColor Cyan
npm --prefix frontend install
npm --prefix frontend run build

Write-Host "Copying build into backend/public..." -ForegroundColor Cyan
$public = "backend/public"
if (Test-Path $public) { Remove-Item -Recurse -Force $public }
New-Item -ItemType Directory -Force $public | Out-Null
Copy-Item -Recurse -Force "frontend/build/*" $public

Write-Host "Done. Deploy the 'backend' folder to Azure (it now contains the UI)." -ForegroundColor Green
