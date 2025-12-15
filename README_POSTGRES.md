# Full Stack Docker Setup

## Quick Start (All Containers)

1. **Build and start all services:**
   ```bash
   docker-compose up --build -d
   ```

2. **Run setup script:**
   ```bash
   docker-setup.bat
   ```

## Individual Services

- **Backend only:** `docker-compose up backend postgres -d`
- **Frontend only:** `docker-compose up frontend -d`
- **Database only:** `docker-compose up postgres adminer -d`

## Manual Setup

1. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

2. **Run migrations:**
   ```bash
   python manage.py makemigrations
   python manage.py migrate
   ```

3. **Create superuser:**
   ```bash
   python manage.py createsuperuser
   ```

4. **Populate data:**
   ```bash
   python populate_data.py
   ```

## Access Points

- **Frontend App:** http://localhost:3000
- **Backend API:** http://localhost:8000
- **Django Admin:** http://localhost:8000/admin
- **Adminer (Database UI):** http://localhost:8080
- **PostgreSQL:** localhost:5432

## Adminer Login

- **System:** PostgreSQL
- **Server:** postgres
- **Username:** postgres
- **Password:** postgres123
- **Database:** whatsapp_clone

## Docker Commands

```bash
# Build and start all services
docker-compose up --build -d

# Start specific services
docker-compose up backend frontend -d

# Stop services
docker-compose down

# View logs
docker-compose logs backend
docker-compose logs frontend

# Execute commands in containers
docker-compose exec backend python manage.py shell
docker-compose exec frontend npm install

# Reset everything
docker-compose down -v
docker-compose up --build -d
```

## Container Architecture

- **backend:** Django API server (Port 8000)
- **frontend:** React development server (Port 3000)
- **postgres:** PostgreSQL database (Port 5432)
- **adminer:** Database management UI (Port 8080)