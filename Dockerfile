FROM caddy:2-alpine

COPY dist /srv
COPY Caddyfile /etc/caddy/Caddyfile

USER 10001:10001
EXPOSE 8080

HEALTHCHECK CMD wget -qO /dev/null http://127.0.0.1:8080/healthz
