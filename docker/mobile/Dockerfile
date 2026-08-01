FROM node:24-bookworm-slim

RUN apt-get update \
    && apt-get install -y --no-install-recommends \
        bash \
        git \
        ca-certificates \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

COPY docker/mobile/bootstrap.sh /usr/local/bin/bootstrap-mobile
COPY docker/mobile/start.sh /usr/local/bin/start-mobile

RUN chmod +x /usr/local/bin/bootstrap-mobile /usr/local/bin/start-mobile

CMD ["/usr/local/bin/start-mobile"]
