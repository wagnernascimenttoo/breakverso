@echo off
cd /d "%~dp0"
py -3 -c "import sys" >nul 2>&1
if not errorlevel 1 (
    py -3 servidor.py
) else (
    python -c "import sys" >nul 2>&1
    if errorlevel 1 (
        echo Python 3 nao encontrado. Instale pelo site https://www.python.org/downloads/
    ) else (
        python servidor.py
    )
)
pause
