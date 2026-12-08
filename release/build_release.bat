@echo off
REM ==============================================================================
REM  MediRemind Automated Release Build Batch Launcher (Task 5.5 / Issue #70)
REM  Front-End Developer: Jibson Cabilin (@jizzcabilin-art)
REM ==============================================================================

echo [MediRemind] Launching automated production release packaging pipeline...
powershell -ExecutionPolicy Bypass -File "%~dp0build_release.ps1"
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Release packaging failed with error code %ERRORLEVEL%
    exit /b %ERRORLEVEL%
)

echo [MediRemind] Release artifacts successfully packaged in %~dp0
pause
