#!/usr/bin/env bash
set -Eeuo pipefail
P=/workspace
mkdir -p "$P"
echo "[API] Preparando projeto..."
if [[ ! -f "$P/artisan" ]]; then
  T=$(mktemp -d)
  composer create-project laravel/laravel:^13.0 "$T/app" --no-interaction --prefer-dist
  cp -a "$T/app/." "$P/"
  rm -rf "$T"
fi
cd "$P"
composer install --no-interaction --prefer-dist
[[ -f .env ]] || cp .env.example .env
setenv(){ if grep -qE "^$1=" .env; then sed -i "s|^$1=.*|$1=$2|" .env; else echo "$1=$2" >> .env; fi; }
setenv APP_NAME '"Party Hug API"'
setenv APP_ENV local
setenv APP_DEBUG true
setenv APP_URL "${APP_URL:-http://localhost:8000}"
setenv DB_CONNECTION pgsql
setenv DB_HOST postgres
setenv DB_PORT 5432
setenv DB_DATABASE "${DB_DATABASE:-party_hug}"
setenv DB_USERNAME "${DB_USERNAME:-party_hug}"
setenv DB_PASSWORD "${DB_PASSWORD:-party_hug_local_password}"
setenv CACHE_STORE redis
setenv SESSION_DRIVER redis
setenv QUEUE_CONNECTION redis
setenv REDIS_CLIENT phpredis
setenv REDIS_HOST redis
setenv REDIS_PASSWORD null
setenv REDIS_PORT 6379
setenv MAIL_MAILER smtp
setenv MAIL_HOST mailpit
setenv MAIL_PORT 1025
setenv MAIL_USERNAME null
setenv MAIL_PASSWORD null
setenv MAIL_ENCRYPTION null
setenv MAIL_FROM_ADDRESS '"no-reply@partyhug.local"'
setenv MAIL_FROM_NAME '"Party Hug"'
if [[ ! -f routes/api.php ]]; then php artisan install:api --no-interaction; fi
if ! grep -q "party-hug-api" routes/api.php; then cat >> routes/api.php <<'PHP'

Route::get('/health', function () {
    return response()->json([
        'service' => 'party-hug-api',
        'status' => 'ok',
        'timestamp' => now()->toIso8601String(),
    ]);
});
PHP
fi
if ! grep -q '^APP_KEY=base64:' .env; then php artisan key:generate --force; fi
mkdir -p storage/framework/{cache,sessions,views} storage/logs bootstrap/cache
chown -R www-data:www-data storage bootstrap/cache
chmod -R ug+rwX storage bootstrap/cache
php artisan optimize:clear
php artisan storage:link --force
php artisan migrate --force
touch .party-hug-initialized
chown -R www-data:www-data "$P"
echo "[API] Concluído."
