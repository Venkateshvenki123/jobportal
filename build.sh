#!/usr/bin/env bash
set -o errexit

echo "===> Installing Python dependencies..."
python -m pip install --upgrade pip
python -m pip install -r requirements.txt

if [ -f frontend/package.json ] && command -v npm >/dev/null 2>&1; then
  echo "===> Building React + Tailwind frontend bundles..."
  (cd frontend && npm ci --no-audit --no-fund && npm run build)
fi

echo "===> Collecting static files..."
python manage.py collectstatic --no-input

echo "===> Initializing MongoDB Atlas migrations & indexes..."
python manage.py init_mongodb

echo "===> Checking for automatic superuser creation..."
python manage.py createsuperuser_auto

echo "===> Build completed successfully!"
