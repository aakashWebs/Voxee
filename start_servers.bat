@echo off
echo Starting WhatsApp Clone Application...
echo.

echo Starting Django backend server...
start "Django Backend" cmd /k "cd /d %~dp0 && python manage.py runserver"

echo Waiting 3 seconds for Django to start...
timeout /t 3 /nobreak >nul

echo Starting React frontend server...
start "React Frontend" cmd /k "cd /d %~dp0frontend && npm start"

echo.
echo Both servers are starting...
echo Django Backend: http://localhost:8000
echo React Frontend: http://localhost:3000
echo Django Admin: http://localhost:8000/admin
echo.
echo Sample Login Credentials:
echo Username: john_doe, Password: password123
echo Username: jane_smith, Password: password123
echo Admin: username: admin, Password: admin123
echo.
pause