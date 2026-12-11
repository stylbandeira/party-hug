FROM php:8.5-fpm-bookworm

ARG UID=1000
ARG GID=1000

RUN sed -i 's|http://deb.debian.org|https://deb.debian.org|g' /etc/apt/sources.list.d/debian.sources \
    && apt-get -o Acquire::https::Verify-Peer=false -o Acquire::https::Verify-Host=false update \
    && apt-get install -y --no-install-recommends \
        bash \
        ca-certificates \
        git \
        unzip \
        libicu-dev \
        libpq-dev \
        libzip-dev \
    && docker-php-ext-install -j"$(nproc)" \
        bcmath \
        intl \
        pcntl \
        pdo_pgsql \
        zip \
    && pecl install redis \
    && docker-php-ext-enable redis \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/* /tmp/pear

COPY --from=composer:2 /usr/bin/composer /usr/local/bin/composer

RUN groupmod -o -g "${GID}" www-data \
    && usermod -o -u "${UID}" -g www-data www-data

COPY docker/api/php.ini /usr/local/etc/php/conf.d/99-party-hug.ini
COPY docker/api/bootstrap.sh /usr/local/bin/bootstrap-api
RUN chmod +x /usr/local/bin/bootstrap-api

WORKDIR /var/www/html
USER www-data

CMD ["php-fpm"]
