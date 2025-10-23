from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from typing import List, Optional
import os
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Notification Service")

ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

SMTP_HOST = os.getenv("SMTP_HOST", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USER = os.getenv("SMTP_USER", "")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "")
FROM_EMAIL = os.getenv("FROM_EMAIL", SMTP_USER)

class EmailRequest(BaseModel):
    to: EmailStr
    subject: str
    body: str
    html: Optional[str] = None

class NotificationRequest(BaseModel):
    user_id: str
    type: str
    title: str
    message: str
    data: Optional[dict] = None

notifications_db = []

async def send_email_async(to: str, subject: str, body: str, html: Optional[str] = None):
    try:
        msg = MIMEMultipart('alternative')
        msg['From'] = FROM_EMAIL
        msg['To'] = to
        msg['Subject'] = subject
        
        msg.attach(MIMEText(body, 'plain'))
        if html:
            msg.attach(MIMEText(html, 'html'))
        
        with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as server:
            server.starttls()
            if SMTP_USER and SMTP_PASSWORD:
                server.login(SMTP_USER, SMTP_PASSWORD)
            server.send_message(msg)
        
        logger.info(f"Email sent to {to}")
        return True
    except Exception as e:
        logger.error(f"Email error: {e}")
        return False

@app.post("/api/notifications/email")
async def send_email(email: EmailRequest, background_tasks: BackgroundTasks):
    background_tasks.add_task(
        send_email_async,
        email.to,
        email.subject,
        email.body,
        email.html
    )
    return {"status": "queued", "to": email.to}

@app.post("/api/notifications/push")
async def send_push_notification(notification: NotificationRequest):
    notification_data = {
        "id": len(notifications_db) + 1,
        "user_id": notification.user_id,
        "type": notification.type,
        "title": notification.title,
        "message": notification.message,
        "data": notification.data,
        "read": False,
        "created_at": "now"
    }
    
    notifications_db.append(notification_data)
    
    logger.info(f"Notification created for user {notification.user_id}")
    
    return notification_data

@app.get("/api/notifications/{user_id}")
async def get_notifications(user_id: str, unread_only: bool = False):
    user_notifications = [n for n in notifications_db if n["user_id"] == user_id]
    
    if unread_only:
        user_notifications = [n for n in user_notifications if not n["read"]]
    
    return user_notifications

@app.post("/api/notifications/{notification_id}/read")
async def mark_as_read(notification_id: int):
    for notification in notifications_db:
        if notification["id"] == notification_id:
            notification["read"] = True
            return notification
    
    raise HTTPException(status_code=404, detail="Notification not found")

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "notification"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8085)
