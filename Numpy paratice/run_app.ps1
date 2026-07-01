# PowerShell Script to run the Data Analytics Engine

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "    Data Analytics Engine Runner Script   " -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan

# 1. Check Python and install requirements
Write-Host "`n[1/4] Checking Python Environment & Requirements..." -ForegroundColor Yellow
if (!(Get-Command python -ErrorAction SilentlyContinue)) {
    Write-Error "Python is not installed or not in system PATH."
    Exit 1
}

Write-Host "Installing backend packages from backend/requirements.txt..." -ForegroundColor Gray
python -m pip install --upgrade pip
python -m pip install -r backend/requirements.txt

# 2. Check Node and install frontend packages
Write-Host "`n[2/4] Checking Node.js & Frontend Requirements..." -ForegroundColor Yellow
if (!(Get-Command npm -ErrorAction SilentlyContinue)) {
    Write-Error "Node.js/npm is not installed or not in system PATH."
    Exit 1
}

if (!(Test-Path "frontend/node_modules")) {
    Write-Host "frontend/node_modules not found. Triggering npm install..." -ForegroundColor Gray
    Push-Location frontend
    npm install
    Pop-Location
} else {
    Write-Host "Frontend packages already installed." -ForegroundColor Gray
}

# 3. Choose running mode
Write-Host "`n[3/4] Select Execution Mode:" -ForegroundColor Yellow
Write-Host "  1. Production Mode (Compile React and run single-port service on 8000)"
Write-Host "  2. Development Mode (Run dev servers for hot reload: Vite 5173 + FastAPI 8000)"
$choice = Read-Host "Enter option (1 or 2, default: 1)"

if ($choice -eq "2") {
    # Run Dev servers concurrently
    Write-Host "`n[4/4] Starting concurrent Dev Servers..." -ForegroundColor Yellow
    Write-Host "Vite UI will run on http://localhost:5173" -ForegroundColor Green
    Write-Host "FastAPI API will run on http://localhost:8000" -ForegroundColor Green
    Write-Host "Press Ctrl+C to terminate both servers." -ForegroundColor Red

    # Start FastAPI in background job
    $backendJob = Start-Job -ScriptBlock {
        Set-Location "d:\PROJECT  DATA\Numpy paratice"
        python -m uvicorn backend.main:app --host 0.0.0.0 --port 8000 --reload
    }

    # Start Vite frontend in foreground
    Push-Location frontend
    Start-Process "http://localhost:5173"
    npm run dev
    Pop-Location

    # Clean up background job when dev server is killed
    Stop-Job $backendJob
    Remove-Job $backendJob
} else {
    # Production build and run
    Write-Host "`n[4/4] Compiling frontend assets..." -ForegroundColor Yellow
    Push-Location frontend
    npm run build
    Pop-Location

    Write-Host "`nStarting FastAPI production server on http://localhost:8000 ..." -ForegroundColor Green
    Start-Process "http://localhost:8000"
    python -m uvicorn backend.main:app --host 0.0.0.0 --port 8000
}
