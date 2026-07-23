from datetime import datetime
import asyncio
import logging

from agents.base import build_agent, response_content
from tools.search import read_page, web_search
from utils.models import (
    CourseCandidate,
    CourseCandidateList,
    CourseSyllabus,
    CourseURL,
    CourseURLList,
    Creator,
    UserRequirement,
    PageSummary,
)
from utils.settings import settings


async def _summarize_page(url: str, text: str) -> str:
    agent = build_agent(
        name="Page Summarizer",
        output_schema=PageSummary,
        instructions=[
            "Determine if this page contains a course/bootcamp/cohort.",
            "If it does, extract the title, instructor, price, and launch/update dates.",
            "If it does not, set is_course to False.",
        ]
    )
    prompt = f"URL: {url}\n\nContent:\n{text[:15000]}"
    try:
        summary = await response_content(agent, prompt)
        if isinstance(summary, PageSummary):
            if not summary.is_course:
                return ""
            return f"Official URL: {url}\nCourse Summary:\n{summary.model_dump_json(indent=2)}"
    except Exception as e:
        logging.warning("Summarization failed for %s: %s", url, e)
    return ""


async def _web_course_block(query: str) -> str:
    results = await web_search(query, max_results=5)
    if not results:
        return "No results found."
    blocks = []
    for r in results:
        desc = r.get("content", "")
        blocks.append(
            f"Title: {r['title']}\nURL: {r['url']}\nSnippet: {desc}"
        )
    return "\n\n---\n\n".join(blocks)


async def find_courses(
    requirement: UserRequirement,
    creators: list[Creator],
) -> list[CourseCandidate]:
    if not creators:
        raise ValueError("Creator discovery returned no creators.")

    queries = [f"{c.name} {requirement.topic} course cohort bootcamp for {requirement.current_level} in {requirement.preferred_language} {datetime.now().year}." 
                for c in creators[:3]]

    raw = await asyncio.gather(*[_web_course_block(q) for q in queries], return_exceptions=True)
    search_context = "\n\n======\n\n".join(
        f"Search query: {q}\n\n{r}"
        for q, r in zip(queries, raw)
        if not isinstance(r, Exception)
    )

    url_agent = build_agent(
        name="Course URL Extractor",
        output_schema=CourseURLList,
        instructions=[
            "Extract official course landing page URLs from the provided search results.",
            "Skip social media, reviews, and YouTube.",
            "Exclude Udemy, Coursera, and other generic marketplaces. Favor the creator's own website.",
            "Only return direct official course/syllabus URLs. Max 3.",
        ],
    )
    urls_resp = await response_content(
        url_agent,
        f"""Requirement:
{requirement.model_dump_json(indent=2)}

Creators: {[c.model_dump() for c in creators]}

Web Search results:
{search_context}

Extract official course landing page URLs only.""",
    )
    candidate_urls = urls_resp.urls

    evidence_parts: list[str] = []
    if candidate_urls:
        def get_url_str(u: str | CourseURL) -> str:
            return u if isinstance(u, str) else getattr(u, "url", str(u))

        pages = await asyncio.gather(
            *[read_page(get_url_str(item), max_characters=15000) for item in candidate_urls],
            return_exceptions=True,
        )
        
        # Summarize pages concurrently
        summarize_tasks = []
        for item, page in zip(candidate_urls, pages):
            url_val = get_url_str(item)
            if isinstance(page, str) and page.strip():
                summarize_tasks.append(_summarize_page(url_val, page))
        
        if summarize_tasks:
            summaries = await asyncio.gather(*summarize_tasks, return_exceptions=True)
            for summary in summaries:
                if isinstance(summary, str) and summary:
                    evidence_parts.append(summary)

    agent = build_agent(
        name="Course Research Agent",
        output_schema=CourseCandidateList,
        instructions=[
            "Find creator-led courses, cohorts, or bootcamps with a YouTube creator link.",
            "Exclude Udemy, DataCamp, Coursera, and generic marketplaces.",
            "Prefer programs launched/updated in the last 6–8 months.",
            "Use official page content for price, dates, instructor.",
            "CRITICAL: Return AT MOST ONE course candidate per instructor. Choose only the single best course matching the requirement for each instructor.",
            "Never invent facts or URLs.",
            f"Return at most {settings.max_courses} candidates.",
        ],
    )
    response = await response_content(
        agent,
        f"""Requirement:
{requirement.model_dump_json(indent=2)}

Creators: {[c.model_dump() for c in creators]}

Official pages:
{"\n\n---\n\n".join(evidence_parts)}

Extract only verifiable eligible candidates.""",
    )

    # Deduplicate: choose only one course per instructor
    unique_courses: list[CourseCandidate] = []
    seen_instructors: set[str] = set()
    for c in response.courses:
        inst = (c.instructor or c.title or "").strip().lower()
        if inst and inst not in seen_instructors:
            seen_instructors.add(inst)
            unique_courses.append(c)
        elif not inst:
            unique_courses.append(c)

    return unique_courses


async def extract_course_syllabus(course: CourseCandidate) -> CourseCandidate:
    """Extract syllabus topics and detailed syllabus for the selected top-ranked course after ranking."""
    if not course or not course.url:
        logging.warning("No URL available to extract syllabus for %s", getattr(course, "title", "course"))
        return course

    logging.info("Extracting detailed syllabus for selected top-ranked course: '%s' (%s)", course.title, course.url)
    try:
        page_text = await read_page(course.url, max_characters=20000)
    except Exception as e:
        logging.warning("Failed to fetch course page for syllabus extraction (%s): %s", course.url, e)
        return course

    if not isinstance(page_text, str) or not page_text.strip():
        logging.warning("Empty page content retrieved for syllabus extraction of %s", course.url)
        return course

    agent = build_agent(
        name="Course Syllabus Extractor",
        output_schema=CourseSyllabus,
        instructions=[
            "Thoroughly analyze the provided official course page content.",
            "Extract ALL syllabus topics, modules, and learning units into `syllabus_topics`.",
            "Provide a thorough module-by-module breakdown in `detailed_syllabus` so no curriculum concepts are missed.",
            "Do not invent topics not present on the page.",
        ],
    )
    prompt = f"Course Title: {course.title}\nInstructor: {course.instructor}\nURL: {course.url}\n\nOfficial Page Content:\n{page_text[:15000]}"
    try:
        extracted = await response_content(agent, prompt)
        if isinstance(extracted, CourseSyllabus):
            if extracted.syllabus_topics:
                course.syllabus_topics = extracted.syllabus_topics
            if extracted.detailed_syllabus:
                course.detailed_syllabus = extracted.detailed_syllabus
        elif isinstance(extracted, dict):
            if "syllabus_topics" in extracted:
                course.syllabus_topics = extracted["syllabus_topics"]
            if "detailed_syllabus" in extracted:
                course.detailed_syllabus = extracted["detailed_syllabus"]
    except Exception as e:
        logging.warning("Failed to extract syllabus for %s: %s", course.title, e)

    return course