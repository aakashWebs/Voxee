import requests
import sys

def test_django_server():
    try:
        # Test if Django server is running
        response = requests.get('http://localhost:8000/admin/', timeout=5)
        print(f"Django server is running - Status: {response.status_code}")
        return True
    except requests.exceptions.ConnectionError:
        print("Django server is not running on port 8000")
        print("Please start Django server with: python manage.py runserver")
        return False
    except Exception as e:
        print(f"Error connecting to Django server: {e}")
        return False

def test_api_endpoints():
    try:
        # Test API endpoints
        response = requests.get('http://localhost:8000/api/auth/users/', timeout=5)
        print(f"API endpoints accessible - Status: {response.status_code}")
        return True
    except Exception as e:
        print(f"API endpoints not accessible: {e}")
        return False

if __name__ == "__main__":
    print("Testing Django server connectivity...")
    
    if test_django_server():
        test_api_endpoints()
        print("\nIf WebSocket still fails, restart Django server with:")
        print("   python manage.py runserver")
    else:
        print("\nStart Django server first:")
        print("   python manage.py runserver")
        sys.exit(1)