@echo off
echo ========================================
echo  BrewMol - Simulador Molecular de Cerveja
echo ========================================
echo.

:: Start backend
echo [1/2] Iniciando backend Python (porta 5001)...
start "BrewMol Backend" cmd /k "cd /d %~dp0backend && pip install -r requirements.txt -q && python api/app.py"

:: Wait a moment then start frontend
timeout /t 3 /nobreak > nul
echo [2/2] Iniciando frontend React (porta 3000)...
start "BrewMol Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo BrewMol iniciando...
echo Frontend: http://localhost:3000
echo Backend:  http://localhost:5001
echo.
timeout /t 4 /nobreak > nul
start http://localhost:3000
