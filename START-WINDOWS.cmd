@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul || goto :missing
where npm >nul 2>nul || goto :missing
node -e "if(Number(process.versions.node.split('.')[0])<24)process.exit(1)" || goto :missing
node verify-assets.mjs || goto :error
if not exist "node_modules\.bin\vite.cmd" call npm ci --no-audit --no-fund
if errorlevel 1 goto :error
echo Sklep: http://127.0.0.1:4178/
echo Panel: http://127.0.0.1:4178/#admin
echo Otworz adres w przegladarce po uruchomieniu serwera.
echo Klucz: %USERPROFILE%\.natural-aromas-v9\admin.key
call npm run demo
if errorlevel 1 goto :error
exit /b
:missing
echo Zainstaluj Node.js 24 z npm i ponownie uruchom ten plik.
pause
exit /b 1
:error
echo Uruchomienie nie powiodlo sie. Sprawdz komunikat powyzej.
pause
exit /b 1
