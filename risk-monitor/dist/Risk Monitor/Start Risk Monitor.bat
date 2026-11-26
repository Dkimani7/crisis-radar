@echo off
cd /d "%~dp0"
echo Starting the Risk Monitor workspace. Keep this window open while you work.
python update_risk_monitor.py --serve
if errorlevel 9009 py update_risk_monitor.py --serve
pause
