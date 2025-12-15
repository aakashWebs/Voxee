@echo off
echo Building and starting all containers...
docker-compose up --build -d

echo Waiting for services to start...
timeout /t 15 /nobreak >nul

echo Running Django migrations...
docker-compose exec backend python manage.py makemigrations
docker-compose exec backend python manage.py migrate

echo Creating superuser...
docker-compose exec backend python manage.py shell -c "from accounts.models import User; User.objects.create_superuser('admin', 'admin@example.com', 'admin123') if not User.objects.filter(username='admin').exists() else None"

echo Populating sample data...
docker-compose exec backend python populate_data.py

echo.
echo Setup complete!
echo.
echo Services:
echo - Frontend: http://localhost:3000
echo - Backend: http://localhost:8000
echo - Adminer: http://localhost:8080
echo - PostgreSQL: localhost:5432
echo.
echo Login credentials:
echo - Admin: admin / admin123
echo - User: john_doe / password123
echo.
pause