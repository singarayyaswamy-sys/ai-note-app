# API Documentation

## Authentication Endpoints

### Register User
```
POST /api/auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}

Response: 200 OK
{
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com"
  }
}
```

### Login
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}

Response: 200 OK
{
  "token": "jwt_token_here",
  "user": { ... }
}
```

## Meeting Endpoints

### Create Meeting
```
POST /api/meetings
Authorization: Bearer {token}

{
  "title": "Team Standup",
  "description": "Daily standup meeting"
}

Response: 200 OK
{
  "id": "meeting_id",
  "title": "Team Standup",
  "status": "CREATED",
  "createdAt": "2024-01-01T10:00:00Z"
}
```

### Get All Meetings
```
GET /api/meetings
Authorization: Bearer {token}

Response: 200 OK
{
  "meetings": [...],
  "stats": {
    "total": 10,
    "thisWeek": 3,
    "totalHours": 5
  }
}
```

### Start Recording
```
POST /api/meetings/{id}/record
Authorization: Bearer {token}

Response: 200 OK
{
  "id": "meeting_id",
  "status": "RECORDING",
  "startedAt": "2024-01-01T10:00:00Z"
}
```

### Stop Recording
```
POST /api/meetings/{id}/stop
Authorization: Bearer {token}

Response: 200 OK
{
  "id": "meeting_id",
  "status": "COMPLETED",
  "duration": 30
}
```

## Transcription Endpoints

### Upload Audio
```
POST /api/transcriptions/upload
Authorization: Bearer {token}
Content-Type: multipart/form-data

file: audio_file.wav
meetingId: meeting_id
language: en

Response: 200 OK
{
  "id": "transcription_id",
  "meetingId": "meeting_id",
  "segments": [...],
  "fullText": "...",
  "duration": 1800
}
```

### Get Transcription
```
GET /api/transcriptions/{id}
Authorization: Bearer {token}

Response: 200 OK
{
  "id": "transcription_id",
  "segments": [
    {
      "speaker": "Speaker 1",
      "text": "Hello everyone",
      "timestamp": "00:00:05",
      "start": 5.0,
      "end": 7.5
    }
  ]
}
```

## AI Summarization Endpoints

### Generate Summary
```
POST /api/summaries/generate
Authorization: Bearer {token}

{
  "transcriptionId": "transcription_id",
  "text": "Full transcript text..."
}

Response: 200 OK
{
  "id": "summary_id",
  "content": "Meeting summary...",
  "keyPoints": ["Point 1", "Point 2"],
  "actionItems": ["Task 1", "Task 2"],
  "decisions": ["Decision 1"],
  "sentiment": "positive"
}
```

### Get Summary
```
GET /api/summaries/{id}
Authorization: Bearer {token}

Response: 200 OK
{
  "id": "summary_id",
  "content": "...",
  "keyPoints": [...],
  "actionItems": [...]
}
```

## WebSocket Events

### Connect
```javascript
const socket = io('http://localhost:8080', {
  auth: { token: 'jwt_token' }
});
```

### Join Meeting
```javascript
socket.emit('join-meeting', { meetingId: 'meeting_id' });
```

### Receive Transcript Updates
```javascript
socket.on('transcript-update', (data) => {
  console.log('New transcript:', data);
});
```

## Error Responses

All endpoints may return the following error responses:

```
400 Bad Request
{
  "error": "Invalid request parameters"
}

401 Unauthorized
{
  "error": "Invalid or missing token"
}

404 Not Found
{
  "error": "Resource not found"
}

500 Internal Server Error
{
  "error": "Internal server error"
}
```
