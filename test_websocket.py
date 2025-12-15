import asyncio
import websockets
import json
import requests

# Test WebSocket connection
async def test_websocket():
    # First, get a JWT token
    login_data = {
        'username': 'john_doe',
        'password': 'password123'
    }
    
    response = requests.post('http://localhost:8000/api/auth/login/', json=login_data)
    if response.status_code == 200:
        token = response.json()['access']
        print(f"Got token: {token[:20]}...")
        
        # Create a chat room
        create_chat_data = {'user_id': 2}  # Assuming user ID 2 exists
        headers = {'Authorization': f'Bearer {token}'}
        chat_response = requests.post('http://localhost:8000/api/chat/create/', 
                                    json=create_chat_data, headers=headers)
        
        if chat_response.status_code == 200:
            room_id = chat_response.json()['id']
            print(f"Created/got chat room: {room_id}")
            
            # Connect to WebSocket
            uri = f"ws://localhost:8000/ws/chat/{room_id}/?token={token}"
            try:
                async with websockets.connect(uri) as websocket:
                    print("WebSocket connected!")
                    
                    # Send a test message
                    test_message = {"message": "Hello from test script!"}
                    await websocket.send(json.dumps(test_message))
                    print("Message sent!")
                    
                    # Wait for response
                    response = await asyncio.wait_for(websocket.recv(), timeout=5.0)
                    print(f"Received: {response}")
                    
            except Exception as e:
                print(f"WebSocket error: {e}")
        else:
            print(f"Failed to create chat: {chat_response.status_code}")
    else:
        print(f"Login failed: {response.status_code}")

if __name__ == "__main__":
    asyncio.run(test_websocket())