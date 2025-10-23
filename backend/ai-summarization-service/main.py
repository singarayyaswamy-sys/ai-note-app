from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import openai
import os
from datetime import datetime
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="AI Summarization Service")

ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["*"],
)

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
if OPENAI_API_KEY:
    openai.api_key = OPENAI_API_KEY
    logger.info("OpenAI API key configured")
else:
    logger.warning("OpenAI API key not set, will use fallback summarization")

class SummaryRequest(BaseModel):
    transcriptionId: str
    text: str
    options: Optional[dict] = {}

class Summary(BaseModel):
    id: str
    transcriptionId: str
    content: str
    keyPoints: List[str]
    actionItems: List[str]
    decisions: List[str]
    sentiment: str
    createdAt: datetime

summaries_db = {}

def generate_summary_with_gpt(text: str) -> dict:
    """Generate summary using OpenAI GPT"""
    if not OPENAI_API_KEY:
        logger.info("No OpenAI API key, using fallback")
        return generate_fallback_summary(text)
    
    if not text or len(text.strip()) < 10:
        raise ValueError("Text is too short for summarization")
    
    try:
        logger.info(f"Generating GPT summary for text of length {len(text)}")
        response = openai.chat.completions.create(
            model="gpt-4",
            messages=[
                {
                    "role": "system",
                    "content": """You are an AI assistant that summarizes meeting transcripts. 
                    Provide a concise summary, extract key points, action items, and decisions.
                    Format your response as JSON with keys: summary, keyPoints, actionItems, decisions, sentiment."""
                },
                {
                    "role": "user",
                    "content": f"Summarize this meeting transcript:\n\n{text[:4000]}"
                }
            ],
            temperature=0.7,
            max_tokens=1000
        )
        
        content = response.choices[0].message.content
        
        import json
        try:
            result = json.loads(content)
            logger.info("GPT summary generated successfully")
        except json.JSONDecodeError as e:
            logger.warning(f"Failed to parse GPT response as JSON: {str(e)}")
            result = {
                "summary": content,
                "keyPoints": [],
                "actionItems": [],
                "decisions": [],
                "sentiment": "neutral"
            }
        
        return result
    
    except Exception as e:
        logger.error(f"GPT summarization error: {str(e)}", exc_info=True)
        return generate_fallback_summary(text)

def generate_fallback_summary(text: str) -> dict:
    """Generate a simple fallback summary"""
    words = text.split()
    summary = ' '.join(words[:100]) + "..." if len(words) > 100 else text
    
    return {
        "summary": summary,
        "keyPoints": ["Meeting discussion captured"],
        "actionItems": [],
        "decisions": [],
        "sentiment": "neutral"
    }

def extract_action_items(text: str) -> List[str]:
    """Extract action items from text"""
    if not text:
        return []
    
    action_keywords = ["will", "should", "need to", "must", "action item", "todo", "task"]
    sentences = text.split('.')
    
    action_items = []
    for sentence in sentences:
        sentence = sentence.strip()
        if sentence and any(keyword in sentence.lower() for keyword in action_keywords):
            action_items.append(sentence)
    
    return action_items[:10]

@app.post("/api/summaries/generate")
async def generate_summary(request: SummaryRequest):
    """Generate AI summary from transcription"""
    
    if not request.text or len(request.text.strip()) < 10:
        raise HTTPException(status_code=400, detail="Text is required and must be at least 10 characters")
    
    try:
        logger.info(f"Generating summary for transcription {request.transcriptionId}")
        result = generate_summary_with_gpt(request.text)
        
        summary_id = f"sum_{len(summaries_db) + 1}"
        summary = {
            "id": summary_id,
            "transcriptionId": request.transcriptionId,
            "content": result.get("summary", ""),
            "keyPoints": result.get("keyPoints", []),
            "actionItems": result.get("actionItems", extract_action_items(request.text)),
            "decisions": result.get("decisions", []),
            "sentiment": result.get("sentiment", "neutral"),
            "createdAt": datetime.now().isoformat()
        }
        
        summaries_db[summary_id] = summary
        logger.info(f"Summary created: {summary_id}")
        
        return summary
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        logger.error(f"Summary generation error: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail="Failed to generate summary")

@app.get("/api/summaries/{summary_id}")
async def get_summary(summary_id: str):
    """Get summary by ID"""
    try:
        if summary_id not in summaries_db:
            logger.warning(f"Summary not found: {summary_id}")
            raise HTTPException(status_code=404, detail="Summary not found")
        
        return summaries_db[summary_id]
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error retrieving summary: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@app.get("/api/summaries/transcription/{transcription_id}")
async def get_summary_by_transcription(transcription_id: str):
    """Get summary by transcription ID"""
    try:
        for summary in summaries_db.values():
            if summary.get("transcriptionId") == transcription_id:
                return summary
        
        logger.warning(f"No summary found for transcription: {transcription_id}")
        raise HTTPException(status_code=404, detail="Summary not found")
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error retrieving summary by transcription: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")

@app.post("/api/summaries/{summary_id}/regenerate")
async def regenerate_summary(summary_id: str, request: SummaryRequest):
    """Regenerate summary with new options"""
    
    if summary_id not in summaries_db:
        raise HTTPException(status_code=404, detail="Summary not found")
    
    if not request.text or len(request.text.strip()) < 10:
        raise HTTPException(status_code=400, detail="Text is required and must be at least 10 characters")
    
    try:
        logger.info(f"Regenerating summary: {summary_id}")
        result = generate_summary_with_gpt(request.text)
        
        summary = summaries_db[summary_id]
        summary.update({
            "content": result.get("summary", ""),
            "keyPoints": result.get("keyPoints", []),
            "actionItems": result.get("actionItems", []),
            "decisions": result.get("decisions", []),
            "sentiment": result.get("sentiment", "neutral"),
        })
        
        summaries_db[summary_id] = summary
        logger.info(f"Summary regenerated: {summary_id}")
        
        return summary
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Summary regeneration error: {str(e)}", exc_info=True)
        raise HTTPException(status_code=500, detail="Failed to regenerate summary")

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "ai-summarization"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8083)
