import asyncio
import json
import logging
from datetime import datetime

import typer
from rich import box
from rich.align import Align
from rich.markdown import Markdown
from rich.panel import Panel
from rich.rule import Rule
from rich.table import Table
from rich.text import Text

from agents.courses import extract_course_syllabus, find_courses
from agents.creators import discover_creators
from agents.ranking import rank_courses
from agents.reviews import validate_reviews
from agents.roadmap import build_roadmap
from utils.console import console, save_markdown, status
from utils.logging import setup_logging
from utils.models import CourseCandidate, FinalRoadmap, UserRequirement

app = typer.Typer(
    add_completion=False,
    pretty_exceptions_show_locals=False,
)


def render_banner() -> None:
    banner_text = Text()
    banner_text.append(" PATHY ROADMAP AI ", style="bold bright_cyan")
    banner_text.append("│ ", style="dim white")
    banner_text.append("AI Learning Pathway Generator\n", style="bold magenta")
    banner_text.append("Autonomous research → YouTube Creators → Community Reviews → Personal Roadmap", style="dim white")

    console.print()
    console.print(
        Panel(
            Align.center(banner_text),
            box=box.ROUNDED,
            border_style="bright_blue",
            padding=(1, 2),
        )
    )
    console.print()


def heading(text: str) -> None:
    console.print(Panel.fit(text, style="bold cyan"))


def ask_requirement() -> UserRequirement:
    render_banner()

    console.print(Panel("[bold bright_white]📋 Step 1: Define Your Learning Goal[/bold bright_white]", box=box.SIMPLE, border_style="cyan"))

    topic = typer.prompt("  🎯 What topic do you want to learn?").strip()
    current_level = typer.prompt(
        "  📊 Your current level (beginner/intermediate/advanced)",
        default="beginner",
    ).strip()
    target_outcome = typer.prompt(
        "  🏆 What is your target outcome?",
        default="Build production-ready projects",
    ).strip()
    preferred_language = typer.prompt(
        "  🌐 Preferred learning language",
        default="English",
    ).strip()

    req = UserRequirement(
        topic=topic,
        current_level=current_level.lower(),
        target_outcome=target_outcome,
        preferred_language=preferred_language,
    )

    # Show Summary Card
    summary_table = Table(show_header=False, box=box.SIMPLE, pad_edge=False)
    summary_table.add_column("Key", style="bold cyan")
    summary_table.add_column("Value", style="bold white")
    summary_table.add_row("Topic:", req.topic)
    summary_table.add_row("Level:", req.current_level.capitalize())
    summary_table.add_row("Target Outcome:", req.target_outcome)
    summary_table.add_row("Language:", req.preferred_language)

    console.print()
    console.print(
        Panel(
            summary_table,
            title="[bold green]✓ Requirement Summary[/bold green]",
            box=box.ROUNDED,
            border_style="green",
        )
    )
    console.print()
    return req


def print_rankings(rankings) -> None:
    if not rankings:
        return

    table = Table(
        title="🏆 Ranked Course Candidates",
        box=box.ROUNDED,
        show_lines=True,
        header_style="bold bright_cyan",
        border_style="bright_blue",
    )
    table.add_column("Rank", justify="center", style="bold yellow", width=8)
    table.add_column("Course Title", style="bold white")
    table.add_column("Score", justify="center", style="bold green", width=12)
    table.add_column("Decision Rationale", width=55)

    medals = ["🥇 1st", "🥈 2nd", "🥉 3rd"]

    for index, item in enumerate(rankings[:3], start=1):
        rank_str = medals[index - 1] if index <= 3 else f"#{index}"
        score_style = "bold green" if item.score >= 8.0 else ("bold yellow" if item.score >= 6.0 else "bold red")
        table.add_row(
            rank_str,
            item.course_title,
            f"[{score_style}]{item.score:.1f} / 10[/{score_style}]",
            item.decision_reason,
        )

    console.print()
    console.print(table)
    console.print()


def print_selected_syllabus(course: CourseCandidate) -> None:
    if not course:
        return

    table = Table(
        title=f"📜 Selected Course Syllabus — {course.title}",
        box=box.ROUNDED,
        show_lines=True,
        header_style="bold bright_cyan",
        border_style="bright_blue",
    )
    table.add_column("No.", justify="center", style="bold yellow", width=6)
    table.add_column("Syllabus Topic / Module", style="bold white")

    topics = course.syllabus_topics
    if topics:
        for idx, topic in enumerate(topics, start=1):
            table.add_row(str(idx), topic)
    elif course.detailed_syllabus:
        table.add_row("1", course.detailed_syllabus)
    else:
        table.add_row("1", "Full course curriculum as specified by instructor")

    console.print()
    console.print(table)
    console.print()


def print_planned_syllabus(draft_topics: list, course_title: str) -> None:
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


def roadmap_to_markdown(roadmap: FinalRoadmap) -> str:
    lines = [
        f"# {roadmap.title}",
        "",
        "## Selected Course",
        f"**[{roadmap.selected_course}]({roadmap.selected_course_url})**",
        "",
        roadmap.selected_course_reason,
        "",
        f"> {roadmap.evidence_note}",
        "",
        "## Topic-by-Topic Roadmap",
        "",
    ]

    for topic in roadmap.topics:
        lines.extend(
            [
                f"### Topic {topic.topic_number}: {topic.topic}",
                "",
                f"**Goal:** {topic.learning_goal}",
                "",
                f"**Primary course focus:** {topic.primary_course_focus}",
                "",
                (
                    f"**One YouTube resource:** "
                    f"[{topic.youtube_resource.video_title}]"
                    f"({topic.youtube_resource.video_url}) "
                    f"by {topic.youtube_resource.creator}"
                ),
                "",
                f"**Why this resource:** {topic.youtube_resource.selection_reason}",
                "",
                f"**Practical work:** {topic.practical_work}",
                "",
                f"**Done when:** {topic.completion_criteria}",
                "",
            ]
        )

    return "\n".join(lines)


async def _run_pipeline(requirement: UserRequirement) -> None:
    console.print(Rule("[bold bright_cyan]Starting Research Pipeline[/bold bright_cyan]", style="bright_blue"))
    console.print()

    # Step 1: Discover creators
    with status("[bold cyan][1/5][/bold cyan] Discovering YouTube creators..."):
        logging.info("Starting creator discovery...")
        creators = await discover_creators(requirement)
        logging.info("Discovered creators: %s", [c.name for c in creators])
    creator_names = ", ".join(f"[bold white]{c.name}[/bold white]" for c in creators)
    console.print(f"  [bold green]✔ [1/5][/bold green] Found top creators: {creator_names}")

    # Step 2: Discover courses
    with status("[bold cyan][2/5][/bold cyan] Researching creator-led courses and cohorts..."):
        logging.info("Starting course discovery...")
        courses = await find_courses(requirement, creators)
        logging.info("Discovered courses: %s", [c.title for c in courses])

    if not courses:
        logging.warning("No eligible creator-led courses were found.")
        console.print("  [bold red]✖ [2/5] No eligible creator-led courses were found.[/bold red]")
        raise typer.Exit(code=1)

    course_names = ", ".join(f"[bold white]{c.title}[/bold white]" for c in courses)
    console.print(f"  [bold green]✔ [2/5][/bold green] Discovered course candidates: {course_names}")

    # Step 3: Validate reviews
    with status("[bold cyan][3/5][/bold cyan] Checking public reviews on Reddit..."):
        logging.info("Starting review validation...")
        reviews = await validate_reviews(courses)
        logging.info("Validated reviews: %s", [r.course_title for r in reviews])
    console.print("  [bold green]✔ [3/5][/bold green] Validated community feedback and Reddit reviews")

    # Step 4: Rank courses
    with status("[bold cyan][4/5][/bold cyan] Ranking course candidates using weighted rubric..."):
        logging.info("Starting course ranking...")
        rankings = await rank_courses(requirement, courses, reviews)
        logging.info("Ranked course scores: %s", [{r.course_title: r.score} for r in rankings])
    console.print("  [bold green]✔ [4/5][/bold green] Completed course evaluation and ranking")

    if not rankings:
        logging.error("Could not rank any valid course candidates.")
        console.print("  [bold red]✖ [4/5] Could not rank any valid course candidates.[/bold red]")
        raise typer.Exit(code=1)

    print_rankings(rankings)

    selected_ranking = rankings[0]
    logging.info("Top ranked course: %s with score %s", selected_ranking.course_title, selected_ranking.score)
    selected_course = next(
        course
        for course in courses
        if course.title == selected_ranking.course_title
    )

    # Extract syllabus for selected top-ranked course after ranking
    with status("[bold cyan][4.5/5][/bold cyan] Extracting syllabus for top-ranked course..."):
        logging.info("Extracting syllabus for selected course '%s'...", selected_course.title)
        selected_course = await extract_course_syllabus(selected_course)

    print_selected_syllabus(selected_course)

    # Step 5: Build roadmap
    with status("[bold cyan][5/5][/bold cyan] Building personalized roadmap & selecting YouTube resources..."):
        logging.info("Building roadmap and picking topic resources...")
        roadmap = await build_roadmap(
            requirement=requirement,
            selected_course=selected_course,
            ranking=selected_ranking,
        )
        logging.info("Roadmap successfully built: %s", roadmap.title)
    console.print("  [bold green]✔ [5/5][/bold green] Generated week-by-week roadmap and video tutorials")
    console.print()
    print_planned_syllabus(roadmap.topics, selected_course.title)

    markdown = roadmap_to_markdown(roadmap)

    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    markdown_path = save_markdown(f"roadmap_{timestamp}.md", markdown)
    logging.info("Saved roadmap markdown to %s", markdown_path)

    json_path = markdown_path.with_suffix(".json")
    json_path.write_text(
        json.dumps(roadmap.model_dump(), indent=2),
        encoding="utf-8",
    )
    logging.info("Saved research JSON to %s", json_path)

    # Display Roadmap in Rich Markdown Panel
    console.print(Rule("[bold bright_green]Generated Learning Roadmap[/bold bright_green]", style="green"))
    console.print()
    console.print(
        Panel(
            Markdown(markdown),
            box=box.ROUNDED,
            border_style="bright_cyan",
            padding=(1, 2),
        )
    )
    console.print()

    # Success Summary Card
    out_table = Table(show_header=False, box=box.SIMPLE, pad_edge=False)
    out_table.add_column("Type", style="bold cyan")
    out_table.add_column("File Path", style="bold green")
    out_table.add_row("Markdown Roadmap:", str(markdown_path))
    out_table.add_row("Research Data JSON:", str(json_path))

    console.print(
        Panel(
            out_table,
            title="[bold green]✨ Roadmap Generation Complete![/bold green]",
            box=box.ROUNDED,
            border_style="green",
        )
    )
    console.print()


@app.command()
def start() -> None:
    setup_logging()
    logging.info("Starting Pathy RoadMap AI workflow.")

    from utils.runtime_config import is_configured, set_runtime_config
    if not is_configured():
        render_banner()
        console.print(Panel("[bold yellow]⚠️ OpenAI Credentials Required[/bold yellow]", box=box.ROUNDED, border_style="yellow"))
        console.print("Please provide OpenAI-compatible endpoint credentials:")
        api_key = typer.prompt("OPENAI_API_KEY", hide_input=True).strip()
        base_url = typer.prompt("OPENAI_BASE_URL", default="https://api.openai.com/v1").strip()
        model_name = typer.prompt("OPENAI_MODEL_NAME", default="gpt-4o").strip()

        # Validate endpoint
        import httpx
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
        with status("Validating endpoint credentials..."):
            try:
                with httpx.Client(timeout=10) as client:
                    resp = client.post(url, json=test_body, headers=headers)
                    if resp.status_code != 200:
                        try:
                            err_detail = resp.json().get("error", {}).get("message") or resp.text
                        except Exception:
                            err_detail = resp.text
                        console.print(f"\n[bold red]Validation failed (HTTP {resp.status_code}): {err_detail}[/bold red]")
                        raise typer.Exit(code=1)
            except Exception as e:
                console.print(f"\n[bold red]Connection to endpoint failed: {str(e)}[/bold red]")
                raise typer.Exit(code=1)

        set_runtime_config(api_key, base_url, model_name)
        console.print("[bold green]✔ Credentials validated and saved successfully.[/bold green]")
        console.print()

    requirement = ask_requirement()
    logging.info("User requirements: %s", requirement.model_dump_json())

    asyncio.run(_run_pipeline(requirement))


if __name__ == "__main__":
    app()
