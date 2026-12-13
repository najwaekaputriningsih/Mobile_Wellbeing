FROM php:8.3-cli
RUN apt-get update && apt-get install -y --no-install-recommends git unzip libzip-dev \
    && docker-php-ext-install zip && rm -rf /var/lib/apt/lists/*
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer
WORKDIR /app
COPY . .
RUN mkdir -p bootstrap/cache storage/logs storage/framework/cache storage/framework/sessions storage/framework/views && composer install --no-dev --no-interaction --prefer-dist --optimize-autoloader \
    && rm -rf storage/app/public public/storage \
    && ln -s /data/public storage/app/public \
    && ln -s /data/public public/storage \
    && sed -i 's/\r$//' docker-entrypoint.sh
VOLUME ["/data"]
EXPOSE 8000
CMD ["sh", "docker-entrypoint.sh"]
