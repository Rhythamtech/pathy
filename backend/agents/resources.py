import json
import logging
import re
from datetime import datetime

from agents.base import build_agent, response_content
from tools.search import clean_yt_url, web_search
from utils.models import CourseCandidate, TopicResource, UserRequirement
from utils.settings import settings

_YT_ID = re.compile(r"(?:v=|\/|be\/|embed\/)([a-zA-Z0-9_-]{11})")


async def select_topic_resource(
    topic: str,
    requirement: UserRequirement,
    selected_course: CourseCandidate,
) -> TopicResource:
    # 1. Search YouTube for real video candidates
    search_query = f"{topic} {requirement.preferred_language} {requirement.topic}"
    logging.info("Searching YouTube for topic '%s' with query: '%s'", topic, search_query)
    
    candidates = await web_search(
        query=search_query,
        max_results=settings.max_resource_candidates or 5,
        include_domains=["youtube.com"],
    )

    if not candidates:
        fallback_query = f"{topic} tutorial {requirement.preferred_language}"
        logging.info("Broadening YouTube search query: '%s'", fallback_query)
        candidates = await web_search(
            query=fallback_query,
            max_results=5,
            include_domains=["youtube.com"],
        )

    valid_candidates = []
    for c in candidates:
        raw_url = c.get("url") or ""
        canonical_url = clean_yt_url(raw_url)
        if canonical_url and _YT_ID.search(canonical_url):
            valid_candidates.append({
                "title": c.get("title", "Untitled"),
                "url": canonical_url,
                "creator": c.get("channel") or c.get("uploader") or "YouTube Creator",
                "description": (c.get("content") or "")[:500],
            })

    if not valid_candidates:
        search_url = f"https://www.youtube.com/results?search_query={re.sub(r'\s+', '+', search_query)}"
        return TopicResource(
            topic=topic,
            video_title=f"{topic} Tutorial in {requirement.preferred_language}",
            video_url=search_url,
            creator="YouTube",
            selection_reason=f"Recommended search topic for {topic} in {requirement.preferred_language}.",
        )

    # 2. Ask LLM to select best candidate from real search results
    agent = build_agent(
        name="YouTube Resource Selector",
        output_schema=TopicResource,
        instructions=[
            "Review the list of REAL YouTube video candidates provided in the prompt.",
            "Select exactly ONE candidate that best fits the topic, user skill level, and language preference.",
            "You MUST output the exact `video_title`, `video_url`, and `creator` from one of the candidates provided.",
            "DO NOT invent or alter any video_url or video_title.",
        ],
    )

    prompt = f"""Learning topic: {topic}
Preferred language: {requirement.preferred_language}
Current skill level: {requirement.current_level}
Selected course: {selected_course.title}

REAL YouTube Video Candidates:
{json.dumps(valid_candidates, indent=2)}

Select the single best candidate from the real candidates list above and state your selection reason."""

    res = await response_content(agent, prompt)

    # 3. Post-validation safeguard: Ensure returned URL is a real candidate URL
    if isinstance(res, dict):
        res = TopicResource.model_validate(res)

    candidate_urls = {c["url"] for c in valid_candidates}

    if res.video_url in candidate_urls:
        return res

    # If LLM hallucinated a URL or outputted an invalid URL, match candidate or fallback
    best_match = valid_candidates[0]
    for c in valid_candidates:
        if c["title"].lower() in res.video_title.lower() or res.video_title.lower() in c["title"].lower():
            best_match = c
            break

    res.video_title = best_match["title"]
    res.video_url = best_match["url"]
    res.creator = best_match["creator"]
    return res