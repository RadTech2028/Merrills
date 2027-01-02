@echo off
setlocal
pushd "%~dp0" || exit /b 1
if not exist "smoke.py" goto unpack
for %%P in ("python" "py -3.14" "py -3.12" "py -3.13" "py -3.11" "py -3.10" "py -3") do (
  %%~P -I -c "import sys, platform; sys.exit(0 if (3,10) <= sys.version_info[:2] <= (3,14) and platform.machine().upper() in ('AMD64','X86_64') and sys.maxsize > 2**32 else 1)" >nul 2>&1
  if not errorlevel 1 (
    %%~P -I setup.py
    if errorlevel 1 goto failed
    call "Open RadReview.cmd"
    if errorlevel 1 goto failed
    popd
    exit /b 0
  )
)
echo No supported Python found. This version needs 64-bit Python 3.10 through 3.14 on x64 Windows.
goto failed
:unpack
echo Extract the entire repository before starting.
:failed
echo Setup stopped. Check the messages above and RadReview-test.log if available.
if not defined RADREVIEW_UNATTENDED pause
popd
exit /b 1

