@echo off
REM =====================================================
REM  Prayer Tracker App - Android APK Build Script
REM  Run this from the PrayerTrackerApp folder
REM =====================================================

echo.
echo ============================================
echo   Prayer Tracker - Android APK Builder
echo ============================================
echo.

REM Step 1: Check Node.js
echo [1/6] Checking Node.js...
node -v >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js not found! Install from https://nodejs.org
    pause
    exit /b 1
)
echo       Node.js found!

REM Step 2: Install dependencies
echo [2/6] Installing dependencies...
call npm install --legacy-peer-deps
if errorlevel 1 (
    echo ERROR: npm install failed!
    pause
    exit /b 1
)
echo       Dependencies installed!

REM Step 3: Check for EAS CLI
echo [3/6] Checking EAS CLI...
call npx eas-cli --version >nul 2>&1
if errorlevel 1 (
    echo       Installing EAS CLI...
    call npm install -g eas-cli
)
echo       EAS CLI ready!

REM Step 4: Login to Expo (if needed)
echo [4/6] Expo login check...
call npx eas-cli whoami >nul 2>&1
if errorlevel 1 (
    echo       Please login to your Expo account:
    call npx eas-cli login
)
echo       Logged in!

REM Step 5: Build APK
echo [5/6] Building APK (this may take 10-20 minutes)...
echo       Using EAS cloud build for APK generation...
call npx eas-cli build --platform android --profile preview --non-interactive
if errorlevel 1 (
    echo.
    echo Build via EAS failed. Trying local build...
    echo Make sure Android Studio and JDK 17 are installed.
    call npx expo prebuild --platform android --clean
    cd android
    call gradlew.bat assembleRelease
    cd ..
    echo.
    echo APK Location: android\app\build\outputs\apk\release\app-release.apk
    pause
    exit /b 0
)

REM Step 6: Done
echo.
echo ============================================
echo   BUILD COMPLETE!
echo   Download your APK from the link above
echo ============================================
echo.
pause
