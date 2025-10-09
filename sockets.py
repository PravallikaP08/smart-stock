# sockets.py
import asyncio
from connection_manager import manager  # import singleton manager

def send_signal(data: dict):
    """Send a message to all active WebSocket connections."""
    asyncio.create_task(manager.broadcast(data))
