import httpx

RUNWAY_API_BASE = "https://api.dev.runwayml.com/v1"


class RunwayMLClient:
    """Client for the Runway ML Gen-3 Alpha Turbo API."""

    def __init__(self, api_secret: str) -> None:
        self.api_secret = api_secret
        self._client = httpx.AsyncClient(
            base_url=RUNWAY_API_BASE,
            headers={
                "Authorization": f"Bearer {api_secret}",
                "X-Runway-Version": "2024-11-06",
                "Content-Type": "application/json",
            },
            timeout=60.0,
        )

    async def generate_video(self, prompt: str, duration: int = 5, ratio: str = "16:9") -> dict:
        """Start a text-to-video generation task.

        Returns the task object with 'id' and 'status' fields.
        """
        payload = {
            "promptText": prompt,
            "model": "gen3a_turbo",
            "duration": duration,
            "ratio": ratio,
        }
        response = await self._client.post("/image_to_video", json=payload)
        response.raise_for_status()
        return response.json()

    async def get_task_status(self, task_id: str) -> dict:
        """Poll the status of a generation task.

        Returns task object with 'status', 'progress', and optionally 'output' fields.
        Status values: PENDING, THROTTLED, RUNNING, SUCCEEDED, FAILED.
        """
        response = await self._client.get(f"/tasks/{task_id}")
        response.raise_for_status()
        return response.json()

    async def close(self) -> None:
        await self._client.aclose()
