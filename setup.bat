@echo off
echo Installing Python dependencies...
pip install -r requirements.txt

echo Creating database migrations...
python manage.py makemigrations

echo Applying migrations...
python manage.py migrate

echo Setup complete!
echo.
echo To create a superuser, run: python manage.py createsuperuser
echo To start the server, run: python manage.py runserver
echo.
echo For frontend setup:
echo cd frontend
echo npm install
echo npm start
pause