#!/bin/sh
cd "$(dirname "$0")"
python3 update_risk_monitor.py
printf "Press Enter to close. "; read x
