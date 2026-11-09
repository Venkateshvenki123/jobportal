#!/usr/bin/env bash
set -o errexit

echo "===> Installing application dependencies..."
python -m pip install --upgrade pip
python -m pip install -r requirements.txt

echo "===> Collecting static files..."
python manage.py collectstatic --no-input --upload-unhashed-files

echo "===> Applying database migrations..."
python manage.py migrate --no-input

echo "===> Ensuring database cache table exists..."
python manage.py createcachetable

echo "===> Checking for automatic superuser creation..."
python manage.py createsuperuser_auto

echo "===> Build completed successfully!"
