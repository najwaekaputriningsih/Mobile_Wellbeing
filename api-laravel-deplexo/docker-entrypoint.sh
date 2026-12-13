#!/bin/sh
set -e
mkdir -p /data/public/avatars
touch /data/database.sqlite
php artisan migrate --force
php artisan db:seed --force
exec php artisan serve --host=0.0.0.0 --port="${PORT:-8000}"
