#!/bin/bash
# Build, servidor e capturas para um agente que escreve ou revisa lições,
# quando vários agentes trabalham ao mesmo tempo
# (.claude/skills/tutor-matematica/agentes/orquestrar.md).
#
# Uso: AG=<pasta-de-trabalho> scripts/ver-agente.sh <nome> <porta> [pagina ...]
#   Faz o build numa pasta própria ($AG/build-<nome>), com trava, porque todos
#   os builds usam o mesmo .docusaurus/; sobe um servidor na <porta>, captura
#   as figuras das páginas pedidas em $AG/capturas/<nome>/ e derruba o servidor.
#   Variáveis repassadas ao capturar-figuras.js: THEME, WIDTH, MOTION, WAIT, CLIQUES.
#   SO_BUILD=1 faz só o build e mostra os erros (sem servidor nem captura).
set -u
: "${AG:?defina AG com a pasta de trabalho do bloco (no scratchpad)}"
REPO=$(cd "$(dirname "$0")/.." && pwd)
NOME=$1; PORTA=$2; shift 2
TRAVA=$AG/trava-build
OUT=$AG/build-$NOME
cd "$REPO"
# trava: espera; trava com mais de 30 min é considerada abandonada
while ! mkdir "$TRAVA" 2>/dev/null; do
  if [ -n "$(find "$TRAVA" -maxdepth 0 -mmin +30 2>/dev/null)" ]; then rmdir "$TRAVA" 2>/dev/null; fi
  sleep 3
done
echo "$NOME $$" > "$AG/trava-dono.txt"
npx docusaurus build --out-dir "$OUT" > "$AG/build-$NOME.log" 2>&1
STATUS=$?
rmdir "$TRAVA"
grep -E -i "error|erro|\[formulas-como-texto\]|Broken link" "$AG/build-$NOME.log" | grep -v "^\s*$" | head -40
if [ $STATUS -ne 0 ]; then echo "BUILD FALHOU (log completo: $AG/build-$NOME.log)"; tail -30 "$AG/build-$NOME.log"; exit 1; fi
echo "build ok"
# fórmulas com erro no HTML gerado
for P in "$@"; do
  F="$OUT/$P/index.html"
  [ -f "$F" ] && echo "katex-error em $P: $(grep -o 'katex-error' "$F" | wc -l | tr -d ' ')"
done
[ "${SO_BUILD:-0}" = "1" ] && exit 0
[ $# -eq 0 ] && exit 0
npx docusaurus serve --dir "$OUT" --port "$PORTA" --no-open > "$AG/serve-$NOME.log" 2>&1 &
SPID=$!
for i in $(seq 1 60); do
  [ "$(curl -s -o /dev/null -w '%{http_code}' http://localhost:$PORTA/math-study/)" = "200" ] && break
  sleep 1
done
CAP=$AG/capturas/$NOME${THEME:+-$THEME}${WIDTH:+-$WIDTH}
rm -rf "$CAP"; mkdir -p "$CAP"
BASE=http://localhost:$PORTA/math-study node scripts/capturar-figuras.js "$CAP" "$@"
# mate pelo PID: pkill -f "docusaurus serve" mataria shells de outros agentes
kill $SPID 2>/dev/null; sleep 1; kill -9 $SPID 2>/dev/null
pkill -P $SPID 2>/dev/null
echo "capturas em $CAP (veja $CAP/index.txt e as pranchas)"
