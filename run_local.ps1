$env:DATABASE_URL = "postgresql://postgres:Kxsd2882@localhost:5433/sms_platform_db"
$env:CELERY_BROKER_URL = "redis://localhost:6379/0"
$env:CELERY_RESULT_BACKEND = "redis://localhost:6379/0"
$env:REDIS_URL = "redis://localhost:6379"

Write-Host "Starting Uvicorn with local database configuration..."
python -m uvicorn app.main:app --reload
