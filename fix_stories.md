# Fix Stories Feature

## Steps to fix the 404 error:

1. **Start Docker Desktop** first

2. **Rebuild and start containers:**
```bash
docker-compose up --build -d
```

3. **Run migrations in the backend container:**
```bash
docker-compose exec backend python manage.py makemigrations stories
docker-compose exec backend python manage.py migrate
```

4. **Check if stories endpoint works:**
```bash
curl -X GET http://localhost:8000/api/stories/
```

5. **If still getting 404, restart the backend container:**
```bash
docker-compose restart backend
```

## Alternative: Run without Docker

If Docker issues persist, you can run locally:

1. **Install dependencies:**
```bash
pip install -r requirements.txt
```

2. **Run migrations:**
```bash
python manage.py makemigrations stories
python manage.py migrate
```

3. **Start server:**
```bash
python manage.py runserver
```

The stories feature should work after these steps. The 404 error occurs because the new stories app needs to be properly loaded in the Django container.