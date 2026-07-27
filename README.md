# Pathy-RoadMap-AI

A CLI tool and full-stack web application that builds hyper-personalized, evidence-backed learning roadmaps. Give it a topic, and it will dynamically source real YouTube creators, find their actual course offerings, validate reviews from public forums, rank options using a weighted rubric, and construct a topic-by-topic roadmap complete with curated YouTube tutorials.

---

## 📸 Screenshots

| Landing | Dashboard |
| --- | --- |
| ![Landing Page](img/landing.png) | ![Dashboard](img/dashboard.png) |

| Generate Roadmap | Roadmap Space |
| --- | --- |
| ![Generate Roadmap](img/generate-roadmap.png) | ![Roadmap Space](img/roadmap-space.png) |

| Settings | API Popup |
| --- | --- |
| ![Settings](img/settings.png) | ![API Popup](img/pop-up.png) |

| Sign In | Sign Up |
| --- | --- |
| ![Sign In](img/signin.png) | ![Sign Up](img/signup.png) |

---

## Why Pathy RoadMap AI

Traditional roadmap generators usually produce generic, static outlines. Pathy RoadMap AI uses an **evidence-based agentic pipeline** that mirrors how a real human researches educational resources:

*   **Real Creator Discovery:** Searches YouTube to discover actual, active content creators specialized in your target topic.
*   **Zero Marketplace Spam:** Filters out generic marketplaces (Udemy, DataCamp, Coursera) to surface creator-led cohorts and official landing pages.
*   **Independent Review Validation:** Runs independent searches (e.g., Reddit) to verify course sentiment and protect from marketing hype.
*   **Multi-Dimensional Rubric Ranking:** Ranks courses using a weighted scoring rubric (Relevance 30%, Curriculum Depth 20%, Independent Feedback 20%, Creator Credibility 15%, Recency 10%, Value 5%).
*   **Double-Loop Resource Selection:** Selects the course syllabus spine first, then concurrently searches for and maps exactly one relevant YouTube tutorial to each topic module.

---

## Architecture

Pathy RoadMap AI uses an agent-orchestration pipeline built on **Agno (v2.x)** equipped with a global **Prompt Injection Guardrail**:

```
User Input
  -> cli.py: ask_requirement()
  -> creators.py: Creator Discovery Agent (YouTube Search)
  -> courses.py: Course Research Agent (Extract Landing Page URLs)
  -> TinyFish Fetch: Read Course Syllabi
  -> reviews.py: Review Validation Agent (Reddit Sentiment Search)
  -> ranking.py: Course Ranking Agent (Weighted Scoring)
  -> roadmap.py: Roadmap Planning Agent (Draft Topics Spine)
  -> resources.py: YouTube Resource Selector (Concurrent Tutorial Search)
  -> Final Markdown + JSON Outputs
```

---

## Setup & Installation

The project uses `uv` for fast, reproducible Python dependency management.

### 1. Prerequisites
Ensure you have Python 3.12+ and `uv` installed:
```bash
# Install uv if you don't have it
curl -LsSf https://astral.sh/uv/install.sh | sh
```

### 2. Install Dependencies
```bash
uv sync
```

### 3. Environment Configuration
Copy the template `.env.example` and fill in the required keys:
```bash
cp .env.example .env
```
Required environment variables:
```env
OPENAI_API_KEY=your_openai_compatible_api_key
OPENAI_BASE_URL=https://api.openai.com/v1  # or your custom provider
OPENAI_MODEL_NAME=gpt-4o                    # or your preferred model
TINYFISH_API_KEY=your_tinyfish_api_key        # Required for web search fallback & page content parsing
```

---

## How to Run

### Interactive Roadmap Pipeline (CLI)
Start the interactive prompt to generate a learning roadmap:
```bash
uv run python cli.py start
```

### Backend API Server (AgentOS / FastAPI)
Start the backend server on `http://localhost:7777` to expose the API and agents:
```bash
uv run python server.py
```
This serves:
*   The OpenAPI docs at `http://localhost:7777/docs`
*   The Direct Roadmap REST API at `POST http://localhost:7777/api/generate`
*   The AgentOS endpoint at `http://localhost:7777`

### Running via Docker (Production)
```bash
./prod.sh
# or
docker compose up --build -d
```

### Deploying on Dokploy
1. **Create Application in Dokploy**: Select **Docker** or **Docker Compose** as Provider.
2. **Connect Repository**: Point to your Git repo branch (`main` / `dev`).
3. **Environment Variables**: Add keys from `.env.example`:
   - `OPENAI_API_KEY`, `OPENAI_BASE_URL`, `OPENAI_MODEL_NAME`, `TINYFISH_API_KEY`
4. **Port & Deploy**: Set application container port to `7777` (or `3000`) and click **Deploy**.

### Run Tests
```bash
uv run pytest -v
```

---

## Output

Generated roadmaps are stored in the `output/` directory in two formats:
1.  **`roadmap_[timestamp].md`**: Readable Markdown roadmap with recommended course, reasons, and weekly schedules.
2.  **`roadmap_[timestamp].json`**: Structured JSON with raw research, course metrics, and roadmap steps.
