from pydantic import BaseModel, Field


class GenerateRequest(BaseModel):
    prompt: str = Field(
        ..., min_length=1, max_length=1000, description="Text prompt for video generation"
    )
    duration: int = Field(default=5, ge=5, le=10, description="Video duration in seconds (5 or 10)")
    ratio: str = Field(default="16:9", description="Aspect ratio: 16:9, 9:16, or 1:1")


class GenerateResponse(BaseModel):
    task_id: str
    status: str


class TaskStatusResponse(BaseModel):
    task_id: str
    status: str
    progress: float | None = None
    video_url: str | None = None
    error: str | None = None
