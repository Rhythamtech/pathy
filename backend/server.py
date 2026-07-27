import asyncio
import json
import logging
import time
from datetime import datetime
from dataclasses import dataclass
from typing import Any, AsyncGenerator, Union, Optional, Dict

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, field_validator

from agno.agent import Agent
from agno.os import AgentOS
from agno.run.agent import CustomEvent
from agents.base import build_agent
from agents.courses import extract_course_syllabus, find_courses
from agents.creators import discover_creators
from agents.ranking import rank_courses
from agents.reviews import validate_reviews
from agents.roadmap import build_roadmap
from cli import roadmap_to_markdown
from utils.console import save_markdown
from utils.logging import setup_logging
from utils.models import UserRequirement
from utils.settings import settings
from utils.database import init_db, get_session, User, SavedRoadmap
from utils.auth import hash_password, verify_password, create_access_token, get_current_user, get_optional_current_user
from sqlmodel import Session, select
from fastapi import Depends


@dataclass
class CustomReasoningStepEvent(CustomEvent):
    event: str = "ReasoningStep"
    extra_data: Optional[Dict[str, Any]] = None


# Setup logging
setup_logging()

# Create custom FastAPI app
app = FastAPI(
    title="Pathy Roadmap AI API",
    description="Backend server for generating personalized learning roadmaps",
    version="1.0.0",
)

@app.on_event("startup")
def on_startup():
    init_db()

class UserRegister(BaseModel):
    email: str
    password: str
    full_name: Optional[str] = None

    @field_validator("email")
    @classmethod
    def validate_email(cls, v: str) -> str:
        v = v.strip().lower()
        if "@" not in v or "." not in v:
            raise ValueError("Invalid email address format")
        return v

    @field_validator("password")
    @classmethod
    def validate_password(cls, v: str) -> str:
        if len(v) < 8:
            raise ValueError("Password must be at least 8 characters long")
        return v

class UserLogin(BaseModel):
    email: str
    password: str

    @field_validator("email")
    @classmethod
    def validate_email(cls, v: str) -> str:
        return v.strip().lower()

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: Dict[str, Any]

@app.post("/api/auth/register", response_model=TokenResponse)
async def register(payload: UserRegister, session: Session = Depends(get_session)):
    statement = select(User).where(User.email == payload.email)
    existing = session.exec(statement).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email is already registered")

    user = User(
        email=payload.email,
        hashed_password=hash_password(payload.password),
        full_name=payload.full_name
    )
    session.add(user)
    session.commit()
    session.refresh(user)

    access_token = create_access_token({"sub": user.email})
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {"id": user.id, "email": user.email, "full_name": user.full_name}
    }

@app.post("/api/auth/login", response_model=TokenResponse)
async def login(payload: UserLogin, session: Session = Depends(get_session)):
    statement = select(User).where(User.email == payload.email)
    user = session.exec(statement).first()
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")

    access_token = create_access_token({"sub": user.email})
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": {"id": user.id, "email": user.email, "full_name": user.full_name}
    }

@app.get("/api/auth/me")
async def get_me(current_user: User = Depends(get_current_user)):
    return {"id": current_user.id, "email": current_user.email, "full_name": current_user.full_name}

class SaveRoadmapPayload(BaseModel):
    title: str
    topic: str
    target_outcome: Optional[str] = None
    markdown_content: str
    json_data: Optional[Dict[str, Any]] = None

@app.post("/api/roadmaps")
async def save_user_roadmap(
    payload: SaveRoadmapPayload,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    """Save a roadmap to the current user's private database space."""
    json_str = json.dumps(payload.json_data) if payload.json_data else "{}"
    roadmap_obj = SavedRoadmap(
        user_id=current_user.id,
        title=payload.title,
        topic=payload.topic,
        target_outcome=payload.target_outcome,
        markdown_content=payload.markdown_content,
        json_data=json_str
    )
    session.add(roadmap_obj)
    session.commit()
    session.refresh(roadmap_obj)
    return {
        "status": "success",
        "message": "Roadmap saved to your private space",
        "roadmap": {
            "id": roadmap_obj.id,
            "title": roadmap_obj.title,
            "topic": roadmap_obj.topic,
            "target_outcome": roadmap_obj.target_outcome,
            "created_at": roadmap_obj.created_at.isoformat()
        }
    }

@app.get("/api/roadmaps")
async def list_user_roadmaps(
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    """List all saved roadmaps for the authenticated user."""
    statement = select(SavedRoadmap).where(SavedRoadmap.user_id == current_user.id).order_by(SavedRoadmap.created_at.desc())
    roadmaps = session.exec(statement).all()
    return [
        {
            "id": r.id,
            "title": r.title,
            "topic": r.topic,
            "target_outcome": r.target_outcome,
            "created_at": r.created_at.isoformat()
        }
        for r in roadmaps
    ]

@app.get("/api/roadmaps/{roadmap_id}")
async def get_user_roadmap(
    roadmap_id: int,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    """Get full details of a specific saved roadmap for the authenticated user."""
    statement = select(SavedRoadmap).where(
        SavedRoadmap.id == roadmap_id,
        SavedRoadmap.user_id == current_user.id
    )
    roadmap_obj = session.exec(statement).first()
    if not roadmap_obj:
        raise HTTPException(status_code=404, detail="Roadmap not found in your private space")
    
    try:
        parsed_json = json.loads(roadmap_obj.json_data)
    except Exception:
        parsed_json = {}

    return {
        "id": roadmap_obj.id,
        "title": roadmap_obj.title,
        "topic": roadmap_obj.topic,
        "target_outcome": roadmap_obj.target_outcome,
        "markdown": roadmap_obj.markdown_content,
        "json_data": parsed_json,
        "created_at": roadmap_obj.created_at.isoformat()
    }

@app.delete("/api/roadmaps/{roadmap_id}")
async def delete_user_roadmap(
    roadmap_id: int,
    current_user: User = Depends(get_current_user),
    session: Session = Depends(get_session)
):
    """Delete a roadmap from the user's private database space."""
    statement = select(SavedRoadmap).where(
        SavedRoadmap.id == roadmap_id,
        SavedRoadmap.user_id == current_user.id
    )
    roadmap_obj = session.exec(statement).first()
    if not roadmap_obj:
        raise HTTPException(status_code=404, detail="Roadmap not found in your private space")
    
    session.delete(roadmap_obj)
    session.commit()
    return {"status": "success", "message": "Roadmap deleted from your private space"}




from utils.runtime_config import set_runtime_config, get_runtime_config, clear_runtime_config, is_configured
import httpx

class ConfigPayload(BaseModel):
    api_key: str
    base_url: str
    model_name: str

@app.get("/status")
async def status_check():
    """Simple status check endpoint."""
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}

@app.get("/api/config")
async def get_config():
    """Get status of the OpenAI credentials config."""
    cfg = get_runtime_config()
    api_key = cfg.get("OPENAI_API_KEY")
    masked_key = None
    if api_key:
        masked_key = f"{api_key[:6]}...{api_key[-4:]}" if len(api_key) > 10 else "configured"
    
    from utils.runtime_config import _runtime_config
    source = "user" if _runtime_config.get("OPENAI_API_KEY") else ("env" if settings.OPENAI_API_KEY else "none")
    
    return {
        "is_configured": bool(cfg.get("OPENAI_API_KEY") and cfg.get("OPENAI_BASE_URL") and cfg.get("OPENAI_MODEL_NAME")),
        "model_name": cfg.get("OPENAI_MODEL_NAME") or settings.OPENAI_MODEL_NAME or "gpt-4o",
        "base_url": cfg.get("OPENAI_BASE_URL") or settings.OPENAI_BASE_URL or "https://api.openai.com/v1",
        "searxng_url": settings.SEARXNG_URL or "http://localhost:8080",
        "api_key_preview": masked_key,
        "source": source
    }

@app.post("/api/config")
async def set_config(payload: ConfigPayload):
    """Validate and save OpenAI credentials overrides."""
    base_url = payload.base_url.strip()
    api_key = payload.api_key.strip()
    model_name = payload.model_name.strip()
    
    if not (base_url.startswith("http://") or base_url.startswith("https://")):
        raise HTTPException(status_code=400, detail="Base URL must start with http:// or https://")
        
    url = f"{base_url.rstrip('/')}/chat/completions"
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json"
    }
    test_body = {
        "model": model_name,
        "messages": [{"role": "user", "content": "ping"}],
        "max_tokens": 1
    }
    
    try:
        async with httpx.AsyncClient(timeout=10) as client:
            resp = await client.post(url, json=test_body, headers=headers)
            if resp.status_code != 200:
                try:
                    err_json = resp.json()
                    err_detail = err_json.get("error", {}).get("message") or resp.text
                except Exception:
                    err_detail = resp.text
                raise HTTPException(
                    status_code=400,
                    detail=f"Validation failed (HTTP {resp.status_code}): {err_detail}"
                )
    except httpx.RequestError as exc:
        raise HTTPException(
            status_code=400,
            detail=f"Connection to endpoint failed: {str(exc)}"
        )
        
    set_runtime_config(api_key, base_url, model_name)
    return {"status": "success", "message": "Credentials validated and saved successfully."}

@app.delete("/api/config")
async def clear_config():
    """Clear runtime config overrides and revert to env defaults."""
    clear_runtime_config()
    return {"status": "success", "message": "Runtime config cleared, reverted to env defaults."}

from fastapi.responses import StreamingResponse

@app.post("/api/generate")
async def generate_roadmap_api(
    requirement: UserRequirement,
    current_user: Optional[User] = Depends(get_optional_current_user)
):
    """Direct REST API endpoint to generate a roadmap from requirements, streams NDJSON for UI sync."""
    if not is_configured():
        raise HTTPException(
            status_code=400,
            detail="OpenAI credentials are not configured. Please supply them in configuration settings.",
        )
    
    async def event_generator():
        try:
            logging.info("REST API request received: %s", requirement.model_dump_json())

            # Step 1: Discover creators
            yield json.dumps({"step_index": 0, "message": "Discovering YouTube creators..."}) + "\n"
            creators = await discover_creators(requirement)
            if not creators:
                yield json.dumps({"error": "No relevant YouTube creators were found for this topic."}) + "\n"
                return

            # Step 2: Discover courses
            yield json.dumps({"step_index": 1, "message": "Finding creator-led courses..."}) + "\n"
            courses = await find_courses(requirement, creators)
            if not courses:
                yield json.dumps({"error": "No eligible creator-led courses were found for this topic."}) + "\n"
                return

            # Step 3: Validate reviews
            yield json.dumps({"step_index": 2, "message": "Validating community reviews..."}) + "\n"
            reviews = await validate_reviews(courses)

            # Step 4: Rank courses
            yield json.dumps({"step_index": 3, "message": "Ranking course candidates..."}) + "\n"
            rankings = await rank_courses(requirement, courses, reviews)
            if not rankings:
                yield json.dumps({"error": "Could not rank any valid course candidates."}) + "\n"
                return

            # Step 5: Build roadmap
            selected_ranking = rankings[0]
            selected_course = next(
                course for course in courses if course.title == selected_ranking.course_title
            )

            # Extract syllabus for top-ranked course
            yield json.dumps({"step_index": 4, "message": f"Extracting detailed syllabus for '{selected_course.title}'..."}) + "\n"
            selected_course = await extract_course_syllabus(selected_course)

            syllabus_topics = selected_course.syllabus_topics or (
                [selected_course.detailed_syllabus] if selected_course.detailed_syllabus else []
            )
            yield json.dumps({
                "step_index": 4,
                "message": f"Selected Course Syllabus: '{selected_course.title}'",
                "selected_course": {
                    "title": selected_course.title,
                    "instructor": selected_course.instructor,
                    "provider": selected_course.provider,
                    "url": selected_course.url,
                    "syllabus_topics": syllabus_topics,
                    "detailed_syllabus": selected_course.detailed_syllabus,
                }
            }) + "\n"

            yield json.dumps({"step_index": 5, "message": "Building custom roadmap & searching topicwise resources..."}) + "\n"

            roadmap = await build_roadmap(
                requirement=requirement,
                selected_course=selected_course,
                ranking=selected_ranking,
            )

            markdown = roadmap_to_markdown(roadmap)

            # Step 6: Save outputs
            timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
            markdown_path = save_markdown(f"roadmap_{timestamp}.md", markdown)
            json_path = markdown_path.with_suffix(".json")
            json_path.write_text(json.dumps(roadmap.model_dump(), indent=2), encoding="utf-8")

            saved_id = None
            if current_user and current_user.id:
                try:
                    db_session = next(get_session())
                    saved_obj = SavedRoadmap(
                        user_id=current_user.id,
                        title=f"{requirement.topic} Learning Roadmap",
                        topic=requirement.topic,
                        target_outcome=requirement.target_outcome,
                        markdown_content=markdown,
                        json_data=json.dumps(roadmap.model_dump())
                    )
                    db_session.add(saved_obj)
                    db_session.commit()
                    saved_id = saved_obj.id
                except Exception as exc:
                    logging.error("Failed to auto-save roadmap to user database: %s", exc)

            yield json.dumps({
                "status": "success",
                "markdown": markdown,
                "roadmap": roadmap.model_dump(),
                "markdown_path": str(markdown_path),
                "json_path": str(json_path),
                "saved_id": saved_id,
            }) + "\n"
        except Exception as e:
            logging.error(f"Error generating roadmap: {e}")
            yield json.dumps({"error": str(e)}) + "\n"

    return StreamingResponse(event_generator(), media_type="application/x-ndjson")


# Agent tool definition
async def generate_learning_roadmap(
    topic: str,
    current_level: str = "beginner",
    target_outcome: str = "Build production-ready projects",
    weekly_hours: Optional[int] = None,
    preferred_language: str = "English",
) -> AsyncGenerator[Union[CustomReasoningStepEvent, str], None]:
    """Generates a personalized topic-based learning roadmap for a topic.

    Args:
        topic: The topic or subject you want to learn (e.g., 'FastAPI', 'Machine Learning').
        current_level: Your current knowledge level (e.g., 'beginner', 'intermediate', 'advanced').
        target_outcome: What outcome you want to achieve (e.g., 'Build production-ready projects', 'Pass an exam').
        weekly_hours: (Optional) Available learning hours per week.
        preferred_language: Preferred language for learning resources.

    Returns:
        The complete generated topic-based learning roadmap in markdown format.
    """
    requirement = UserRequirement(
        topic=topic,
        current_level=current_level.lower(),
        target_outcome=target_outcome,
        weekly_hours=weekly_hours,
        preferred_language=preferred_language,
    )

    if not is_configured():
        yield "An error occurred: OpenAI credentials are not configured. Please open the Settings modal (gear icon in sidebar) to configure your API key, base URL, and model name."
        return

    try:
        logging.info("Agent tool invoked with requirements: %s", requirement.model_dump_json())

        # Step 1: Discover creators
        yield CustomReasoningStepEvent(
            created_at=int(time.time()),
            extra_data={
                "reasoning_steps": [
                    {
                        "title": "🔍 Discovering YouTube creators for this topic...",
                        "reasoning": f"Querying YouTube and analyzing results to identify top-quality creators for '{topic}'...",
                        "action": "Search YouTube creators",
                        "result": "In progress",
                    }
                ]
            }
        )
        creators = await discover_creators(requirement)
        if not creators:
            yield "No relevant YouTube creators were found for this topic."
            return

        # Step 2: Discover courses
        creator_names = ", ".join([c.name for c in creators])
        yield CustomReasoningStepEvent(
            created_at=int(time.time()),
            extra_data={
                "reasoning_steps": [
                    {
                        "title": "📚 Finding course candidates led by creators...",
                        "reasoning": f"Identified creators: {creator_names}. Querying YouTube playlists and channel pages for structured courses...",
                        "action": "Discover courses",
                        "result": "In progress",
                    }
                ]
            }
        )
        courses = await find_courses(requirement, creators)
        if not courses:
            yield "No eligible creator-led courses were found for this topic."
            return

        # Step 3: Validate reviews
        yield CustomReasoningStepEvent(
            created_at=int(time.time()),
            extra_data={
                "reasoning_steps": [
                    {
                        "title": "💬 Gathering reviews on Reddit...",
                        "reasoning": f"Found {len(courses)} course candidates. Searching Reddit communities to gather reviews and validation evidence...",
                        "action": "Search Reddit reviews",
                        "result": "In progress",
                    }
                ]
            }
        )
        reviews = await validate_reviews(courses)

        # Step 4: Rank courses
        yield CustomReasoningStepEvent(
            created_at=int(time.time()),
            extra_data={
                "reasoning_steps": [
                    {
                        "title": "🏆 Ranking courses based on criteria...",
                        "reasoning": "Finished gathering reviews. Ranking course candidates using standard weighted rubric...",
                        "action": "Rank courses",
                        "result": "In progress",
                    }
                ]
            }
        )
        rankings = await rank_courses(requirement, courses, reviews)
        if not rankings:
            yield "Could not rank any valid course candidates."
            return

        # Step 5: Build roadmap
        selected_ranking = rankings[0]
        selected_course = next(
            course for course in courses if course.title == selected_ranking.course_title
        )

        selected_course = await extract_course_syllabus(selected_course)

        syllabus_summary = (
            ", ".join(selected_course.syllabus_topics[:5])
            if selected_course.syllabus_topics
            else (selected_course.detailed_syllabus[:100] if selected_course.detailed_syllabus else "Full course curriculum")
        )

        yield CustomReasoningStepEvent(
            created_at=int(time.time()),
            extra_data={
                "reasoning_steps": [
                    {
                        "title": f"📜 Selected Syllabus: '{selected_course.title}'",
                        "reasoning": f"Top ranked course selected: '{selected_ranking.course_title}'. Selected syllabus topics: {syllabus_summary}. Proceeding to topicwise resource search...",
                        "action": "Display selected syllabus",
                        "result": "Syllabus selected",
                    }
                ]
            }
        )

        yield CustomReasoningStepEvent(
            created_at=int(time.time()),
            extra_data={
                "reasoning_steps": [
                    {
                        "title": "🗺️ Building personalized topic-by-topic roadmap...",
                        "reasoning": f"Structuring topic-by-topic learning roadmap and querying YouTube resources for each topic...",
                        "action": "Build roadmap",
                        "result": "In progress",
                    }
                ]
            }
        )
        roadmap = await build_roadmap(
            requirement=requirement,
            selected_course=selected_course,
            ranking=selected_ranking,
        )

        markdown = roadmap_to_markdown(roadmap)

        # Step 6: Save outputs
        yield CustomReasoningStepEvent(
            created_at=int(time.time()),
            extra_data={
                "reasoning_steps": [
                    {
                        "title": "💾 Saving learning roadmap files...",
                        "reasoning": "Roadmap successfully generated. Saving markdown and JSON files to output directory...",
                        "action": "Save output",
                        "result": "In progress",
                    }
                ]
            }
        )
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
        markdown_path = save_markdown(f"roadmap_{timestamp}.md", markdown)

        json_path = markdown_path.with_suffix(".json")
        json_path.write_text(
            json.dumps(roadmap.model_dump(), indent=2),
            encoding="utf-8",
        )

        yield markdown

    except Exception as e:
        logging.error("Error in generate_learning_roadmap tool: %s", str(e), exc_info=True)
        yield f"An error occurred while generating the roadmap: {str(e)}"


from agno.db.sqlite import SqliteDb

# Build the roadmap agent to be exposed via AgentOS
roadmap_agent = build_agent(
    name="pathy-roadmap-agent",
    instructions=[
        "You are Pathy, a friendly learning assistant that helps users build custom, personalized topic-based roadmaps.",
        "Your primary capability is generating custom roadmaps using the `generate_learning_roadmap` tool.",
        "When the user asks for a roadmap or wants to learn something, ask clarifying questions if they haven't provided details like their current level, target outcome, or language preference.",
        "If you have enough details, invoke the `generate_learning_roadmap` tool with the user's requirements.",
        "Once the tool returns the markdown roadmap, display the entire roadmap to the user. Do not shorten or truncate it.",
    ],
    tools=[generate_learning_roadmap],
    db=SqliteDb(db_file="sessions.db"),
)

# Pass your custom FastAPI app to AgentOS
agent_os = AgentOS(
    name="Pathy Roadmap OS",
    description="AgentOS endpoint for Pathy Roadmap AI",
    agents=[roadmap_agent],
    base_app=app,
)

# Get the combined app with both AgentOS and custom routes
app = agent_os.get_app()

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Serve the compiled React SPA (production only — skipped if dist/ missing)
# ---------------------------------------------------------------------------
import os as _os
from pathlib import Path as _Path

_static_dir = _Path(__file__).parent / "static"
if _static_dir.is_dir():
    from fastapi.staticfiles import StaticFiles
    from fastapi.responses import FileResponse

    app.mount("/assets", StaticFiles(directory=str(_static_dir / "assets")), name="assets")

    @app.middleware("http")
    async def spa_middleware(request, call_next):
        path = request.url.path
        if path == "/" or (
            not path.startswith("/api")
            and not path.startswith("/status")
            and not path.startswith("/assets")
            and not path.startswith("/ag/")
            and not path.startswith("/docs")
            and not path.startswith("/openapi.json")
        ):
            file_path = _static_dir / path.lstrip("/")
            if path != "/" and file_path.is_file():
                return FileResponse(str(file_path))
            return FileResponse(str(_static_dir / "index.html"))
        return await call_next(request)

if __name__ == "__main__":
    import uvicorn
    host = _os.getenv("HOST", "0.0.0.0")
    port = int(_os.getenv("PORT", "7777"))
    uvicorn.run(app, host=host, port=port)


