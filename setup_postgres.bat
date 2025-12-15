@echo off
echo Starting PostgreSQL and Adminer with Docker Compose...
docker-compose up -d

echo Waiting for PostgreSQL to be ready...
timeout /t 10 /nobreak >nul

echo Installing Python dependencies...
pip install -r requirements.txt

echo Running Django migrations...
python manage.py makemigrations
python manage.py migrate

echo Creating superuser...
echo from accounts.models import User; User.objects.create_superuser('admin', 'admin@example.com', 'admin123') | python manage.py shell

echo Populating sample data...
python populate_data.py

echo.
echo Setup complete!
echo.
echo Services:
echo - PostgreSQL: localhost:5432
echo - Adminer: http://localhost:8080
echo - Django Admin: http://localhost:8000/admin
echo.
echo Adminer Login:
echo System: PostgreSQL
echo Server: postgres
echo Username: postgres
echo Password: postgres123
echo Database: whatsapp_clone
echo.
pause