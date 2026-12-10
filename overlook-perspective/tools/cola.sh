#!/bin/bash
# Cola de render final: python cola.sh plano1 plano2 ...  (nombres de script sin .py)
cd "$(dirname "$0")/../blender"
PY=/home/user/VPC/.venvs/bpy53/bin/python
for s in "$@"; do
  echo "== $s $(date +%H:%M:%S)"
  $PY "$s.py" > "../logs/$s.log" 2>&1
  echo "== $s fin código $? $(date +%H:%M:%S) $(grep -c '^\[' ../logs/$s.log) líneas"
done
echo "== COLA TERMINADA"
