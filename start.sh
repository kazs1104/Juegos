#!/usr/bin/env bash
set -euo pipefail

PORT=${1:-5173}

python -m http.server "$PORT"
