FROM node:24-alpine

ARG UID=1000
ARG GID=1000

RUN apk add --no-cache bash git libc6-compat \
    && deluser node \
    && addgroup -g "${GID}" party-hug \
    && adduser -D -u "${UID}" -G party-hug party-hug

WORKDIR /app

COPY docker/web/bootstrap.sh /usr/local/bin/bootstrap-web
COPY docker/web/start.sh /usr/local/bin/start-web

RUN chmod +x /usr/local/bin/bootstrap-web /usr/local/bin/start-web

RUN mkdir -p /app/.next \
    && chown -R party-hug:party-hug /app

USER party-hug

CMD ["/usr/local/bin/start-web"]
