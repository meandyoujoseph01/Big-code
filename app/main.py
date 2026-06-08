import os
from contextlib import asynccontextmanager

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from app.models import GenerateRequest, GenerateResponse, TaskStatusResponse
from app.runway_client import RunwayMLClient

load_dotenv()

runway_client: RunwayMLClient | None = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    global runway_client
    api_secret = os.getenv("RUNWAYML_API_SECRET", "")
    if api_secret and api_secret != "your_runway_api_key_here":
        runway_client = RunwayMLClient(api_secret)
    yield
    if runway_client:
        await runway_client.close()


app = FastAPI(
    title="BigVideo",
    description="AI Video Generator powered by Runway ML",
    version="1.0.0",
    lifespan=lifespan,
)

# Mount static files
static_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "static")
app.mount("/static", StaticFiles(directory=static_dir), name="static")


@app.get("/")
async def index():
    """Serve the BigVideo web UI."""
    return FileResponse(os.path.join(static_dir, "index.html"))


@app.get("/api/health")
async def health():
    return {
        "status": "ok",
        "api_configured": runway_client is not None,
    }


@app.post("/api/generate", response_model=GenerateResponse)
async def generate_video(req: GenerateRequest):
    """Start a video generation task using Runway ML."""
    if not runway_client:
        raise HTTPException(
            status_code=503,
            detail="Runway ML API key not configured. Set RUNWAYML_API_SECRET in your .env file.",
        )

    if req.ratio not in ("16:9", "9:16", "1:1"):
        raise HTTPException(status_code=400, detail="Invalid ratio. Use 16:9, 9:16, or 1:1.")

    try:
        result = await runway_client.generate_video(
            prompt=req.prompt,
            duration=req.duration,
            ratio=req.ratio,
        )
        return GenerateResponse(task_id=result["id"], status=result.get("status", "PENDING"))
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Runway ML API error: {e}")


@app.get("/api/tasks/{task_id}", response_model=TaskStatusResponse)
async def get_task(task_id: str):
    """Poll the status of a video generation task."""
    if not runway_client:
        raise HTTPException(status_code=503, detail="Runway ML API key not configured.")

    try:
        task = await runway_client.get_task_status(task_id)
        video_url = None
        if task.get("status") == "SUCCEEDED" and task.get("output"):
            outputs = task["output"]
            if isinstance(outputs, list) and len(outputs) > 0:
                video_url = outputs[0]

        return TaskStatusResponse(
            task_id=task_id,
            status=task.get("status", "UNKNOWN"),
            progress=task.get("progress"),
            video_url=video_url,
            error=task.get("failure") if task.get("status") == "FAILED" else None,
        )
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Runway ML API error: {e}")
