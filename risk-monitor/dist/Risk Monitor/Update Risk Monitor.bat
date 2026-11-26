@echo off
cd /d "%~dp0"
python update_risk_monitor.py
if errorlevel 9009 py update_risk_monitor.py
pause
