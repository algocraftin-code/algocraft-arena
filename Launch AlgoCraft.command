#!/usr/bin/env bash
set -e
ROOT="/Users/anushka/Documents/AlgoCraft"
export JAVA_HOME="$ROOT/.tools/jdk21"
export PATH="$ROOT/.tools/jdk21/bin:$ROOT/.tools/maven/bin:/Users/anushka/Documents/viral studio/.tools/node/bin:$PATH"

cd "$ROOT/backend"
mvn spring-boot:run -Dspring-boot.run.profiles=local &
BACK_PID=$!

cd "$ROOT/frontend"
npm run dev &
FRONT_PID=$!

trap "kill $BACK_PID $FRONT_PID 2>/dev/null || true" EXIT
(sleep 4 && open "http://localhost:3000") &
wait
