# BigVideo - AI Video Generator

**BigVideo** is an AI-powered video generator built with [Runway ML](https://runwayml.com/). Enter a text prompt, and BigVideo will generate a video using Runway's Gen-3 Alpha Turbo model.

![BigVideo](https://img.shields.io/badge/AI-Video%20Generator-blueviolet)

## Features

- **Text-to-Video**: Generate videos from text prompts using Runway ML Gen-3 Alpha Turbo
- **Image-to-Video**: Upload a reference image + prompt to generate video (coming soon)
- **Real-time Status**: Live polling shows generation progress
- **Video Gallery**: View and download your generated videos
- **Modern UI**: Clean, responsive interface with dark theme

## Tech Stack

- **Backend**: Python / FastAPI
- **Frontend**: HTML, CSS, JavaScript (vanilla)
- **AI Engine**: Runway ML Gen-3 Alpha Turbo API

## Quick Start

### Prerequisites

- Python 3.10+
- A Runway ML API key ([get one here](https://app.runwayml.com/settings/api-keys))

### Setup

```bash
# Clone the repo
git clone https://github.com/meandyoujoseph01/bigvideo.git
cd bigvideo

# Create virtual environment
python3 -m venv .venv
source .venv/bin/activate

# Install dependencies
pip install -e ".[dev]"

# Configure your API key
cp .env.example .env
# Edit .env and add your RUNWAYML_API_SECRET

# Run the server
uvicorn app.main:app --reload --port 8000
```

Then open [http://localhost:8000](http://localhost:8000) in your browser.

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/` | Serves the BigVideo web UI |
| `POST` | `/api/generate` | Start a video generation task |
| `GET` | `/api/tasks/{task_id}` | Poll task status |
| `GET` | `/api/health` | Health check |

## Project Structure

```
bigvideo/
├── app/
│   ├── main.py          # FastAPI app & routes
│   ├── runway_client.py # Runway ML API client
│   └── models.py        # Pydantic models
├── static/
│   ├── index.html       # Main UI
│   ├── style.css        # Styles
│   └── app.js           # Frontend logic
├── pyproject.toml       # Python project config
├── .env.example         # Environment template
└── README.md
```

## License

MIT
