@echo off
echo ========================================
echo  Clearing Metro Bundler Cache
echo ========================================
echo.

echo Step 1: Stopping any running Metro processes...
taskkill /F /IM node.exe 2>nul
timeout /t 2 >nul

echo.
echo Step 2: Clearing Metro bundler cache...
if exist node_modules\.cache (
    rmdir /s /q node_modules\.cache
    echo Metro cache cleared!
) else (
    echo No Metro cache found
)

echo.
echo Step 3: Clearing Expo cache...
if exist .expo (
    rmdir /s /q .expo
    echo Expo cache cleared!
) else (
    echo No Expo cache found
)

echo.
echo Step 4: Clearing temp files...
if exist %TEMP%\metro-* (
    del /q %TEMP%\metro-* 2>nul
    echo Temp files cleared!
)

echo.
echo ========================================
echo  Cache Cleared Successfully!
echo ========================================
echo.
echo Now run ONE of these commands:
echo.
echo   For Expo:
echo   npx expo start -c
echo.
echo   For npm:
echo   npm start -- --reset-cache
echo.
echo   For yarn:
echo   yarn start --reset-cache
echo.
pause
