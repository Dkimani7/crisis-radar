#!/bin/sh
cd "$(dirname "$0")"
echo "Starting the Risk Monitor workspace. Keep this window open while you work."
python3 update_risk_monitor.py --serve
