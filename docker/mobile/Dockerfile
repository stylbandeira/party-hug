FROM node:24-bookworm

WORKDIR /app

COPY docker/mobile/bootstrap.sh /usr/local/bin/bootstrap-mobile
COPY docker/mobile/start.sh /usr/local/bin/start-mobile

RUN chmod +x /usr/local/bin/bootstrap-mobile /usr/local/bin/start-mobile

CMD ["/usr/local/bin/start-mobile"]
