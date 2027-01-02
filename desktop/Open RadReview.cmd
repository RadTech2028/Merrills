@echo off
setlocal
pushd "%~dp0" || exit /b 1
if not exist "main.py" goto failed
if not exist ".radreview-venv\Scripts\pythonw.exe" goto failed
start "" ".radreview-venv\Scripts\pythonw.exe" -E -s -X utf8 "main.py"
if errorlevel 1 goto failed
popd
exit /b 0
:failed
echo Unable to start RadReview. Run Install and test.cmd from the extracted folder.
if not defined RADREVIEW_UNATTENDED pause
popd
exit /b 1
