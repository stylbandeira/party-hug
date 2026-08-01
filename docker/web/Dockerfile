FROM node:24-alpine

RUN apk add --no-cache bash git libc6-compat

WORKDIR /app

COPY docker/web/bootstrap.sh /usr/local/bin/bootstrap-web
COPY docker/web/start.sh /usr/local/bin/start-web

RUN chmod +x /usr/local/bin/bootstrap-web /usr/local/bin/start-web

CMD ["/usr/local/bin/start-web"]
