@echo off
echo Clearing Metro bundler cache...
echo.

echo Step 1: Clearing npm cache...
call npm cache clean --force

echo.
echo Step 2: Removing node_modules/.cache...
if exist node_modules\.cache (
    rmdir /s /q node_modules\.cache
    echo Cache folder removed
) else (
    echo No cache folder found
)

echo.
echo Step 3: Starting Expo with cleared cache...
echo Run this command manually:
echo npx expo start -c
echo.
echo Or for npm:
echo npm start -- --reset-cache
echo.
pause
