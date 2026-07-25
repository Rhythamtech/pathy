import asyncio
import logging
from agno.tools.function import Function

from rich import box
from rich.table import Table

from agents.base import build_agent, response_content
from agents.resources import select_topic_resource
from utils.console import console
from utils.models import (
    CourseCandidate,
    FinalRoadmap,
    RankedCourse,
    RoadmapTopic,
    RoadmapTopicList,
    RoadmapWeek,
    RoadmapWeekList,
    UserRequirement,
)


def print_planned_syllabus(draft_topics: list[RoadmapTopic], course_title: str) -> None:
    table = Table(
        title=f"📋 Planned Topicwise Syllabus — {course_title}",
        box=box.ROUNDED,
        show_lines=True,
        header_style="bold bright_cyan",
        border_style="bright_blue",
    )
    table.add_column("Topic #", justify="center", style="bold yellow", width=10)
    table.add_column("Syllabus Topic / Module", style="bold white", width=30)
    table.add_column("Course Focus & Learning Goal", style="dim white")

    for topic_item in draft_topics:
        table.add_row(
            f"Topic {topic_item.topic_number}",
            topic_item.topic,
            f"[bold green]{topic_item.learning_goal}[/bold green]\nFocus: {topic_item.primary_course_focus}",
        )

    console.print()
    console.print(table)
    console.print("[bold cyan]🔍 Commencing topicwise YouTube resource search for each topic...[/bold cyan]")
    console.print()


async def build_roadmap(
    requirement: UserRequirement,
    selected_course: CourseCandidate,
    ranking: RankedCourse,
) -> FinalRoadmap:
    import json

    logging.info("Starting build_roadmap for selected course: '%s'", selected_course.title)
    planner = build_agent(
        name="Roadmap Planning Agent",
        output_schema=RoadmapTopicList,
        instructions=[
            "Create a practical, self-paced topic-by-topic learning roadmap.",
            "Use the selected course and its detailed syllabus as the primary learning spine.",
            "Organize the roadmap into clear, logical topics/modules so the user can learn at their own pace without weekly or time-bound constraints.",
            "Each section must cover a clearly scoped, comprehensive topic module from the syllabus.",
            "Do NOT drop or omit core syllabus topics from the selected course. Group related curriculum concepts into rich topic-focused modules rather than skipping concepts.",
            "Do not add YouTube resources yet.",
            "Include practical work and measurable completion criteria for each topic module.",
            'Return valid JSON only, with no Markdown fences and exactly this top-level shape: {"topics": [...]}.',
            'Since "youtube_resource" is a required field of TopicResource type but should not be selected yet, set it to a dummy object: {"topic": "", "video_title": "", "video_url": "", "creator": "", "selection_reason": ""}.',
        ],
    )

    logging.info("Running Roadmap Planning Agent...")
    draft_topics_resp = await response_content(
        planner,
        f"""Requirement:
{requirement.model_dump_json(indent=2)}

Selected course:
{selected_course.model_dump_json(indent=2)}

Why it won:
{ranking.model_dump_json(indent=2)}""",
    )

    if isinstance(draft_topics_resp, (RoadmapTopicList, RoadmapWeekList)):
        roadmap_topic_list = draft_topics_resp
    elif isinstance(draft_topics_resp, str):
        cleaned = draft_topics_resp.strip()
        if cleaned.startswith("```"):
            if cleaned.startswith("```json"):
                cleaned = cleaned[7:]
            elif cleaned.startswith("```"):
                cleaned = cleaned[3:]
            if cleaned.endswith("```"):
                cleaned = cleaned[:-3]
            cleaned = cleaned.strip()
        try:
            data = json.loads(cleaned)
        except Exception as e:
            logging.error("Failed to parse agent response as JSON: %s. Cleaned: %r", str(e), cleaned)
            raise ValueError(f"Failed to parse agent response as JSON: {e}. Cleaned content: {cleaned}") from e
        roadmap_topic_list = RoadmapTopicList.model_validate(data)
    elif isinstance(draft_topics_resp, dict):
        roadmap_topic_list = RoadmapTopicList.model_validate(draft_topics_resp)
    else:
        raise TypeError(f"Unexpected response type from Roadmap Planning Agent: {type(draft_topics_resp)} (value: {draft_topics_resp!r})")

    draft_topics = roadmap_topic_list.topics
    logging.info("Drafted roadmap with %d topics.", len(draft_topics))

    print_planned_syllabus(draft_topics, selected_course.title)

    # Select YouTube resources for all topics concurrently
    async def _select_resource(topic_item: RoadmapTopic):
        logging.info("Selecting YouTube resource for Topic %d topic: '%s'", topic_item.topic_number, topic_item.topic)
        console.print(f"[dim]  → Searching YouTube for Topic {topic_item.topic_number} resource: '{topic_item.topic}'...[/dim]")
        resource = await select_topic_resource(
            topic=topic_item.topic,
            requirement=requirement,
            selected_course=selected_course,
        )
        logging.info(
            "Selected resource for Topic %d topic '%s': '%s' by %s (%s)",
            topic_item.topic_number,
            topic_item.topic,
            resource.video_title,
            resource.creator,
            resource.video_url,
        )
        return topic_item, resource

    results = await asyncio.gather(*[_select_resource(topic_item) for topic_item in draft_topics])

    complete_topics: list[RoadmapTopic] = [
        RoadmapTopic(
            topic_number=topic_item.topic_number,
            topic=topic_item.topic,
            learning_goal=topic_item.learning_goal,
            primary_course_focus=topic_item.primary_course_focus,
            youtube_resource=resource,
            practical_work=topic_item.practical_work,
            completion_criteria=topic_item.completion_criteria,
        )
        for topic_item, resource in results
    ]

    logging.info("Finished building final roadmap with %d complete topics.", len(complete_topics))
    return FinalRoadmap(
        title=f"{requirement.topic} Learning Roadmap",
        selected_course=selected_course.title,
        selected_course_url=selected_course.url,
        selected_course_reason=ranking.decision_reason,
        evidence_note=(
            "Recommendation is based on bounded public research, official course "
            "information, and sampled independent community feedback."
        ),
        topics=complete_topics,
    )