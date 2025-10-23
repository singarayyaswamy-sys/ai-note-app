from fastapi import FastAPI, File, UploadFile, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import whisper
import os
import tempfile
from datetime import datetime
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Transcription Service")

ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["*"],
)

try:
    model = whisper.load_model("base")
    logger.info("Whisper model loaded successfully")
except Exception as e:
    logger.error(f"Failed to load Whisper model: {str(e)}")
    raise

class TranscriptionSegment(BaseModel):
    speaker: str
    text: str
    timestamp: str
    start: float
    end: float

class Transcription(BaseModel):
    id: str
    meetingId: str
    language: str
    segments: List[TranscriptionSegment]
    fullText: str
    duration: int
    createdAt: datetime

transcriptions_db = {}

def transcribe_audio(file_path: str, language: str = "en") -> dict:
    """Transcribe audio file using Whisper"""
    if not os.path.exists(file_path):
        raise HTTPException(status_code=400, detail="Audio file not found")
    
    try:
        logger.info(f"Starting transcription for {file_path}")
        result = model.transcribe(file_path, language=language, task="transcribe")
        
        segments = []
        for segment in result.get("segments", []):
            segments.append({
                "speaker": "Speaker 1",
                "text": segment["text"].strip(),
                "timestamp": format_timestamp(segment["start"]),
                "start": segment["start"],
                "end": segment["end"]
            })
        
        duration = int(result["segments"][-1]["end"]) if result.get("segments") else 0
        
        logger.info(f"Transcription completed: {len(segments)} segments, {duration}s duration")
        
        return {
            "language": result.get("language", language),
            "segments": segments,
            "fullText": result.get("text", ""),
            "duration": duration
        }
    except Exception as e:
        logger.error(f"Transcription error: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Transcription failed: {str(e)}")

def format_timestamp(seconds: float) -> str:
    """Convert seconds to HH:MM:SS format"""
    hours = int(seconds // 3600)
    minutes = int((seconds % 3600) // 60)
    secs = int(seconds % 60)
    return f"{hours:02d}:{minutes:02d}:{secs:02d}"

@app.post("/api/transcriptions/upload")
async def upload_audio(
    file: UploadFile = File(...),
    meetingId: str = None,
    language: str = "en"
):
    """Upload and transcribe audio file"""
    ALLOWED_FORMATS = ('.wav', '.mp3', '.m4a', '.ogg', '.flac')
    MAX_FILE_SIZE = 100 * 1024 * 1024  # 100MB
    
    if not file.filename:
        raise HTTPException(status_code=400, detail="No filename provided")
    
    if not file.filename.lower().endswith(ALLOWED_FORMATS):
        raise HTTPException(status_code=400, detail=f"Invalid audio format. Allowed: {ALLOWED_FORMATS}")
    
    tmp_path = None
    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=os.path.splitext(file.filename)[1]) as tmp:
            content = await file.read()
            
            if len(content) > MAX_FILE_SIZE:
                raise HTTPException(status_code=400, detail="File size exceeds 100MB limit")
            
            tmp.write(content)
            tmp_path = tmp.name
        
        logger.info(f"Processing audio file: {file.filename}, size: {len(content)} bytes")
        result = transcribe_audio(tmp_path, language)
        
        transcription_id = f"trans_{len(transcriptions_db) + 1}"
        transcription = {
            "id": transcription_id,
            "meetingId": meetingId,
            "language": result["language"],
            "segments": result["segments"],
            "fullText": result["fullText"],
            "duration": result["duration"],
            "createdAt": datetime.now().isoformat()
        }
        
        transcriptions_db[transcription_id] = transcription
        logger.info(f"Transcription created: {transcription_id}")
        
        return transcription
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Upload error: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail="Failed to process audio file")
    finally:
        if tmp_path and os.path.exists(tmp_path):
            try:
                os.unlink(tmp_path)
            except Exception as e:
                logger.warning(f"Failed to delete temp file {tmp_path}: {str(e)}")

@app.get("/api/transcriptions/{transcription_id}")
async def get_transcription(transcription_id: str):
    """Get transcription by ID"""
    try:
        if transcription_id not in transcriptions_db:
            logger.warning(f"Transcription not found: {transcription_id}")
            raise HTTPException(status_code=404, detail="Transcription not found")
        
        return transcriptions_db[transcription_id]
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error retrieving transcription: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@app.get("/api/transcriptions/meeting/{meeting_id}")
async def get_meeting_transcription(meeting_id: str):
    """Get transcription by meeting ID"""
    try:
        for trans in transcriptions_db.values():
            if trans.get("meetingId") == meeting_id:
                return trans
        
        logger.warning(f"No transcription found for meeting: {meeting_id}")
        raise HTTPException(status_code=404, detail="Transcription not found")
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error retrieving meeting transcription: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@app.get("/api/transcriptions")
async def get_all_transcriptions():
    """Get all transcriptions"""
    return list(transcriptions_db.values())

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "transcription"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8082)
