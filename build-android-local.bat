@echo off
REM =====================================================
REM  Prayer Tracker - LOCAL Android APK Build
REM  Requirements: Android Studio + JDK 17
REM =====================================================

echo.
echo ============================================
echo   Prayer Tracker - Local APK Builder
echo ============================================
echo.

REM Step 1: Install dependencies
echo [1/5] Installing dependencies...
call npm install --legacy-peer-deps
if errorlevel 1 (
    echo ERROR: npm install failed!
    pause
    exit /b 1
)

REM Step 2: Generate native Android project
echo [2/5] Generating Android project...
call npx expo prebuild --platform android --clean
if errorlevel 1 (
    echo ERROR: Expo prebuild failed!
    pause
    exit /b 1
)

REM Step 3: Check ANDROID_HOME
echo [3/5] Checking Android SDK...
if "%ANDROID_HOME%"=="" (
    echo WARNING: ANDROID_HOME not set!
    echo Please set it to your Android SDK path, usually:
    echo   C:\Users\%USERNAME%\AppData\Local\Android\Sdk
    echo.
    set ANDROID_HOME=C:\Users\%USERNAME%\AppData\Local\Android\Sdk
    echo Using default: %ANDROID_HOME%
)
echo       Android SDK: %ANDROID_HOME%

REM Step 4: Build APK
echo [4/5] Building APK (this takes 5-15 minutes)...
cd android
call gradlew.bat assembleRelease
if errorlevel 1 (
    echo.
    echo Trying debug build instead...
    call gradlew.bat assembleDebug
    if errorlevel 1 (
        echo ERROR: Build failed! Make sure Android Studio is installed.
        cd ..
        pause
        exit /b 1
    )
    cd ..
    echo.
    echo ============================================
    echo   DEBUG APK READY!
    echo   Location: android\app\build\outputs\apk\debug\app-debug.apk
    echo ============================================

    REM Copy to project root
    copy android\app\build\outputs\apk\debug\app-debug.apk PrayerTracker-debug.apk
    echo   Also copied to: PrayerTracker-debug.apk
    pause
    exit /b 0
)
cd ..

REM Step 5: Copy APK to project root
echo [5/5] Copying APK...
copy android\app\build\outputs\apk\release\app-release.apk PrayerTracker.apk

echo.
echo ============================================
echo   APK BUILD COMPLETE!
echo   File: PrayerTracker.apk
echo   Location: %CD%\PrayerTracker.apk
echo.
echo   Transfer this file to your Android phone
echo   and install it. You may need to enable
echo   "Install from Unknown Sources" in settings.
echo ============================================
echo.
pause
