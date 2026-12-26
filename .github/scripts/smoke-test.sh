#!/usr/bin/env bash
set -euo pipefail

image=${1:?usage: smoke-test.sh <image>}
prefix=${SMOKE_PREFIX:-smoke}-$$
network=$prefix-net
backend=$prefix-backend
plain=$prefix-plain
public=$prefix-public
public_host=lessoner.example.ts.net

cleanup() {
  docker rm -f "$plain" "$public" "$backend" >/dev/null 2>&1 || true
  docker network rm "$network" >/dev/null 2>&1 || true
}
trap cleanup EXIT

fail() {
  echo "FAIL: $1" >&2
  docker logs "$plain" 2>&1 | tail -20 >&2 || true
  exit 1
}

start_app() {
  local name=$1
  shift
  docker run -d --name "$name" --network "$network" -p 127.0.0.1::8080 --health-interval=1s "$@" "$image" >/dev/null
}

wait_healthy() {
  for _ in $(seq 30); do
    [ "$(docker inspect -f '{{.State.Health.Status}}' "$1")" = healthy ] && return
    sleep 1
  done
  fail "$1 is not healthy"
}

url_of() {
  echo "http://$(docker port "$1" 8080/tcp)"
}

request() {
  curl -sS --max-time 10 -D - -o /dev/null "$@" | tr -d '\r'
}

status_of() {
  curl -sS --max-time 10 -o /dev/null -w '%{http_code}' "$@"
}

assert_status() {
  local expected=$1 actual
  shift
  actual=$(status_of "$@")
  [ "$actual" = "$expected" ] || fail "expected $expected, got $actual: $*"
}

assert_header() {
  local expected=$1 headers
  shift
  headers=$(request "$@")
  grep -qixF "$expected" <<<"$headers" || fail "missing header '$expected': $*"
}

assert_hsts_count() {
  local expected=$1 actual
  shift
  actual=$(request "$@" | grep -ci '^strict-transport-security:' || true)
  [ "$actual" = "$expected" ] || fail "expected $expected HSTS headers, got $actual: $*"
}

docker network create "$network" >/dev/null
start_app "$plain" -e LESSONER_BACKEND="$backend:8080"
start_app "$public" -e LESSONER_BACKEND="$backend:8080" -e LESSONER_PUBLIC_HOST="$public_host"
wait_healthy "$plain"
wait_healthy "$public"
app=$(url_of "$plain")
redirecting=$(url_of "$public")

[ "$(docker exec "$plain" id -u)" != 0 ] || fail "the server runs as root"
assert_status 200 "$app/healthz"
assert_status 502 "$app/api/entries"

docker run -d --name "$backend" --network "$network" "$image" \
  caddy respond --listen :8080 --header 'Strict-Transport-Security: max-age=1' \
  'backend {http.request.uri} {http.request.header.X-Forwarded-Proto}' >/dev/null

for _ in $(seq 30); do
  [ "$(status_of "$app/api/entries")" = 200 ] && break
  sleep 1
done
body=$(curl -sS --max-time 10 -H 'X-Forwarded-Proto: https' "$app/api/entries?page=1")
[ "$body" = 'backend /api/entries?page=1 https' ] || fail "unexpected /api response: $body"

index=$(curl -sS --max-time 10 "$app/")
[[ $index == *'<div id="root">'* ]] || fail "/ is not the app"
[ "$(curl -sS --max-time 10 "$app/clases")" = "$index" ] || fail "a direct link does not open the app"

asset=$(grep -o '/assets/[^"]*\.js' <<<"$index" | head -1)
assert_status 200 "$app$asset"
assert_header 'Cache-Control: public, max-age=31536000, immutable' "$app$asset"
assert_status 404 "$app/assets/missing.js"
for path in / /clases /index.html /sw.js /manifest.webmanifest; do
  assert_header 'Cache-Control: no-cache' "$app$path"
done

csp="Content-Security-Policy: default-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"
for path in / "$asset" /api/entries; do
  assert_header "$csp" "$app$path"
  assert_header 'X-Content-Type-Options: nosniff' "$app$path"
  assert_header 'Referrer-Policy: no-referrer' "$app$path"
done

assert_hsts_count 0 "$app/"
for path in / /api/entries; do
  assert_hsts_count 1 -H 'X-Forwarded-Proto: https' "$app$path"
  assert_header 'Strict-Transport-Security: max-age=31536000' -H 'X-Forwarded-Proto: https' "$app$path"
done

location="Location: https://$public_host/clases?a=1"
assert_status 302 -H 'Host: lessoner' -H 'X-Forwarded-Proto: http' "$redirecting/clases?a=1"
assert_header "$location" -H 'Host: lessoner' -H 'X-Forwarded-Proto: http' "$redirecting/clases?a=1"
assert_header "$location" -H 'Host: lessoner' -H 'X-Forwarded-Proto: https' "$redirecting/clases?a=1"
assert_header "$location" -H "Host: $public_host" "$redirecting/clases?a=1"
assert_status 200 -H "Host: $public_host" -H 'X-Forwarded-Proto: https' "$redirecting/clases?a=1"
assert_status 200 "$redirecting/healthz"
assert_status 200 -H 'Host: lessoner' "$app/clases"

echo "OK: $image"
