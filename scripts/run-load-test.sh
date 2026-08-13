#!/bin/bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"

echo "=== SmartStudy AI Load Testing ==="

if command -v locust &> /dev/null; then
    echo "Running with Locust..."
    echo "Open http://localhost:8089 for the web interface"
    locust -f "$PROJECT_DIR/tests/load_testing/locustfile.py" --host http://localhost:8000 --web-port 8089 --headless -u 50 -r 10 --run-time 5m --csv="$PROJECT_DIR/tests/load_testing/results/locust-report"
elif command -v k6 &> /dev/null; then
    echo "Running with k6..."
    mkdir -p "$PROJECT_DIR/tests/load_testing/results"
    K6_WEB_DASHBOARD=true k6 run --out json="$PROJECT_DIR/tests/load_testing/results/k6-results.json" "$PROJECT_DIR/tests/load_testing/k6-script.js"
else
    echo "Installing locust..."
    pip install locust
    echo "Running with Locust..."
    locust -f "$PROJECT_DIR/tests/load_testing/locustfile.py" --host http://localhost:8000 --headless -u 50 -r 10 --run-time 3m --csv="$PROJECT_DIR/tests/load_testing/results/locust-report"
fi

echo "Load test results saved to tests/load_testing/results/"
