from fastapi import FastAPI, File, UploadFile, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
import aiofiles
import os
import uuid
from datetime import datetime
from typing import Optional
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Audio Processing Service")

ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(",")
UPLOAD_DIR = os.getenv("UPLOAD_DIR", "./uploads")
MAX_FILE_SIZE = 100 * 1024 * 1024  # 100MB

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["*"],
)

os.makedirs(UPLOAD_DIR, exist_ok=True)

uploads_db = {}

async def cleanup_file(file_path: str):
    try:
        if os.path.exists(file_path):
            os.remove(file_path)
            logger.info(f"Cleaned up file: {file_path}")
    except Exception as e:
        logger.error(f"Cleanup error: {e}")

@app.post("/api/upload/chunk")
async def upload_chunk(
    file: UploadFile = File(...),
    chunk_index: int = 0,
    total_chunks: int = 1,
    upload_id: Optional[str] = None
):
    if not upload_id:
        upload_id = str(uuid.uuid4())
    
    if upload_id not in uploads_db:
        uploads_db[upload_id] = {
            "chunks": {},
            "total_chunks": total_chunks,
            "filename": file.filename,
            "created_at": datetime.utcnow().isoformat()
        }
    
    chunk_path = os.path.join(UPLOAD_DIR, f"{upload_id}_chunk_{chunk_index}")
    
    try:
        async with aiofiles.open(chunk_path, 'wb') as f:
            content = await file.read()
            await f.write(content)
        
        uploads_db[upload_id]["chunks"][chunk_index] = chunk_path
        
        logger.info(f"Chunk {chunk_index}/{total_chunks} uploaded for {upload_id}")
        
        return {
            "upload_id": upload_id,
            "chunk_index": chunk_index,
            "total_chunks": total_chunks,
            "completed": len(uploads_db[upload_id]["chunks"]) == total_chunks
        }
    except Exception as e:
        logger.error(f"Upload error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/upload/complete")
async def complete_upload(upload_id: str, background_tasks: BackgroundTasks):
    if upload_id not in uploads_db:
        raise HTTPException(status_code=404, detail="Upload not found")
    
    upload_info = uploads_db[upload_id]
    
    if len(upload_info["chunks"]) != upload_info["total_chunks"]:
        raise HTTPException(status_code=400, detail="Not all chunks uploaded")
    
    final_path = os.path.join(UPLOAD_DIR, f"{upload_id}_{upload_info['filename']}")
    
    try:
        async with aiofiles.open(final_path, 'wb') as final_file:
            for i in range(upload_info["total_chunks"]):
                chunk_path = upload_info["chunks"][i]
                async with aiofiles.open(chunk_path, 'rb') as chunk_file:
                    content = await chunk_file.read()
                    await final_file.write(content)
                background_tasks.add_task(cleanup_file, chunk_path)
        
        file_size = os.path.getsize(final_path)
        
        result = {
            "upload_id": upload_id,
            "filename": upload_info["filename"],
            "file_path": final_path,
            "file_size": file_size,
            "status": "completed"
        }
        
        uploads_db[upload_id]["status"] = "completed"
        uploads_db[upload_id]["file_path"] = final_path
        
        logger.info(f"Upload completed: {upload_id}")
        
        return result
    except Exception as e:
        logger.error(f"Complete upload error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/upload/{upload_id}/status")
async def get_upload_status(upload_id: str):
    if upload_id not in uploads_db:
        raise HTTPException(status_code=404, detail="Upload not found")
    
    upload_info = uploads_db[upload_id]
    progress = (len(upload_info["chunks"]) / upload_info["total_chunks"]) * 100
    
    return {
        "upload_id": upload_id,
        "progress": progress,
        "chunks_uploaded": len(upload_info["chunks"]),
        "total_chunks": upload_info["total_chunks"],
        "status": upload_info.get("status", "in_progress")
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "audio-processing"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8084)
