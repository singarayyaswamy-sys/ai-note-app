from fastapi import HTTPException, Request
from datetime import datetime, timedelta
from typing import Dict
import asyncio

class RateLimiter:
    def __init__(self, requests: int = 100, window: int = 60):
        self.requests = requests
        self.window = window
        self.clients: Dict[str, list] = {}
        self._cleanup_task = None
    
    async def check_rate_limit(self, request: Request):
        client_id = request.client.host
        now = datetime.utcnow()
        
        if client_id not in self.clients:
            self.clients[client_id] = []
        
        self.clients[client_id] = [
            req_time for req_time in self.clients[client_id]
            if now - req_time < timedelta(seconds=self.window)
        ]
        
        if len(self.clients[client_id]) >= self.requests:
            raise HTTPException(
                status_code=429,
                detail=f"Rate limit exceeded. Max {self.requests} requests per {self.window} seconds"
            )
        
        self.clients[client_id].append(now)
    
    async def cleanup_old_entries(self):
        while True:
            await asyncio.sleep(self.window)
            now = datetime.utcnow()
            for client_id in list(self.clients.keys()):
                self.clients[client_id] = [
                    req_time for req_time in self.clients[client_id]
                    if now - req_time < timedelta(seconds=self.window)
                ]
                if not self.clients[client_id]:
                    del self.clients[client_id]

rate_limiter = RateLimiter(requests=100, window=60)
