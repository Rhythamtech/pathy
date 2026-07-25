from __future__ import annotations

import asyncio
import logging
import re
from typing import Any

import httpx
from tinyfish import AsyncTinyFish
from youtube_search import YoutubeSearch
from yt_dlp import YoutubeDL

from utils.console import console
from utils.settings import settings

_YT_ID = re.compile(r"(?:v=|\/|be\/|embed\/)([a-zA-Z0-9_-]{11})")


def _get_tinyfish_client() -> AsyncTinyFish:
    if settings.TINYFISH_API_KEY:
        return AsyncTinyFish(api_key=settings.TINYFISH_API_KEY)
    return AsyncTinyFish()


def search_yt_videos(query: str, limit: int = 10) -> list[dict[str, Any]]:
    """Search YouTube videos and creator channels using yt-dlp flat extraction."""
    clean_query = re.sub(r"\s*\(?site:youtube\.com\)?\b", "", query, flags=re.IGNORECASE).strip()
    clean_query = re.sub(r"\s+", " ", clean_query).strip() or query

    ydl_opts = {
        "quiet": True,
        "extract_flat": True,
        "no_warnings": True,
    }
    try:
        with YoutubeDL(ydl_opts) as ydl:
            res = ydl.extract_info(f"ytsearch{limit}:{clean_query}", download=False)

        videos = []
        if res and "entries" in res:
            for e in res.get("entries", []):
                if not e:
                    continue
                v_id = e.get("id")
                ch = e.get("channel") or e.get("uploader") or ""
                url = f"https://youtu.be/{v_id}" if v_id else (e.get("url") or "")
                title = e.get("title") or "Untitled"

                content_parts = []
                if ch:
                    content_parts.append(f"Channel: {ch}")
                if e.get("uploader_id"):
                    content_parts.append(f"Uploader ID: {e.get('uploader_id')}")
                if e.get("description"):
                    content_parts.append(f"Description: {e.get('description')}")

                videos.append({
                    "title": title,
                    "video_id": v_id,
                    "url": url,
                    "channel": ch,
                    "uploader": e.get("uploader"),
                    "channel_id": e.get("channel_id"),
                    "uploader_id": e.get("uploader_id"),
                    "content": "\n".join(content_parts) if content_parts else title,
                    "score": 0.9,
                })
        return videos
    except Exception as e:
        logging.warning("yt_dlp search notice for '%s': %s", query, e)
        return []


def clean_yt_url(raw_url: str) -> str:
    """Normalize raw YouTube links into valid, canonical watch URLs."""
    if not raw_url:
        return ""
    m = _YT_ID.search(raw_url)
    if m:
        return f"https://www.youtube.com/watch?v={m.group(1)}"
    if raw_url.startswith("/"):
        return f"https://www.youtube.com{raw_url}"
    if not raw_url.startswith("http"):
        return f"https://www.youtube.com/{raw_url}"
    return raw_url


def _headers(accept: str = "application/json") -> dict[str, str]:
    return {"Accept": accept, "User-Agent": "Pathy-RoadMap-AI/0.1"}


async def web_search(
    query: str,
    max_results: int = 5,
    include_domains: list[str] | None = None,
    exclude_domains: list[str] | None = None,
    min_score: float = 0.0,
    time_range: str | None = "year",
) -> list[dict[str, Any]]:
    console.print(f"[dim]  → Searching: '{query}'...[/dim]")

    is_youtube = bool(include_domains and "youtube.com" in include_domains)

    # 1. For YouTube queries, use yt-dlp search directly (SearXNG excluded for YT)
    if is_youtube:
        yt_results = await asyncio.to_thread(search_yt_videos, query, max_results)
        if yt_results:
            return yt_results

        # Fallback to YoutubeSearch library if yt_dlp yields no results
        clean_yt_query = re.sub(r"\s*\(?site:youtube\.com\)?\b", "", query, flags=re.IGNORECASE).strip()
        clean_yt_query = re.sub(r"\s+", " ", clean_yt_query).strip() or query
        try:
            results = await asyncio.to_thread(
                lambda: YoutubeSearch(clean_yt_query, max_results=max_results).to_dict()
            )
            if results:
                return [
                    {
                        "title": v.get("title", ""),
                        "url": clean_yt_url(v.get("id") or v.get("url_suffix") or ""),
                        "content": (
                            f"Channel: {v.get('channel', '')}\n"
                            f"Views: {v.get('views', '')}\n"
                            f"Duration: {v.get('duration', '')}\n"
                            f"Published: {v.get('publish_time', '')}\n"
                            f"Description: {v.get('long_desc', '') or ''}"
                        ),
                        "score": 0.5,
                    }
                    for v in results
                ]
        except Exception as e:
            logging.warning("YoutubeSearch fallback notice: %s", e)

    parts = [query]
    if include_domains:
        parts.append("(" + " OR ".join(f"site:{d}" for d in include_domains) + ")")
    if exclude_domains:
        parts.extend(f"-site:{d}" for d in exclude_domains)

    # 2. Try SearXNG for web search (non-YouTube) if SEARXNG_URL is configured
    if settings.SEARXNG_URL:
        try:
            base_url = settings.SEARXNG_URL.rstrip("/")
            search_endpoint = base_url if base_url.endswith("/search") else f"{base_url}/search"
            async with httpx.AsyncClient(timeout=15, follow_redirects=True) as client:
                params = {
                    "q": " ".join(parts),
                    "format": "json",
                    "engines": "google",
                    "pageno": 1,
                }
                if time_range:
                    params["time_range"] = time_range
                r = await client.get(search_endpoint, params=params, headers=_headers())
                r.raise_for_status()
                data = r.json()
                items = (data.get("results") or data.get("data") or data.get("items") or [])
                out = []
                for i in items:
                    raw_score = i.get("score")
                    score_val = float(raw_score) if raw_score is not None else 0.0
                    if score_val < min_score:
                        continue

                    raw_url = i.get("url") or i.get("link") or ""
                    content_text = (i.get("content") or i.get("description") or i.get("snippet") or "").strip()

                    out.append({
                        "title": i.get("title", "Untitled"),
                        "url": raw_url,
                        "content": content_text[:1500],
                        "score": score_val,
                    })
                    if len(out) >= max_results:
                        break

                if len(out) < min(3, max_results) and items:
                    seen_urls = {r["url"] for r in out}
                    for i in items:
                        raw_url = i.get("url") or i.get("link") or ""
                        if raw_url in seen_urls:
                            continue

                        raw_score = i.get("score")
                        score_val = float(raw_score) if raw_score is not None else 0.0
                        content_text = (i.get("content") or i.get("description") or i.get("snippet") or "").strip()

                        out.append({
                            "title": i.get("title", "Untitled"),
                            "url": raw_url,
                            "content": content_text[:1500],
                            "score": score_val,
                        })
                        seen_urls.add(raw_url)
                        if len(out) >= max_results:
                            break
                if out:
                    return out
        except Exception as e:
            logging.warning("SearXNG search notice (%s), trying provider fallback.", e)

    # 3. Fallback to TinyFish Search
    try:
        tf = _get_tinyfish_client()
        inc_domains = ",".join(include_domains) if include_domains else None
        exc_domains = ",".join(exclude_domains) if exclude_domains else None
        res = await tf.search.query(
            query=query,
            include_domains=inc_domains,
            exclude_domains=exc_domains,
        )
        if res.results:
            out = []
            for item in res.results:
                raw_url = item.url or ""
                if is_youtube:
                    raw_url = clean_yt_url(raw_url)
                out.append({
                    "title": item.title or "Untitled",
                    "url": raw_url,
                    "content": (item.snippet or "")[:1500],
                    "score": 0.5,
                })
                if len(out) >= max_results:
                    break
            if out:
                return out
    except Exception as e:
        logging.warning("TinyFish search fallback notice: %s", e)

    return []


async def read_page(url: str, max_characters: int = 15000) -> str:
    console.print(f"[dim]  → Reading: {url}...[/dim]")
    try:
        tf = _get_tinyfish_client()
        res = await tf.fetch.get_contents(urls=[url])
        if res.results and res.results[0].text:
            text = res.results[0].text
            if len(text.strip()) > 300:
                return text[:max_characters]
        if res.errors:
            for err in res.errors:
                err_msg = getattr(err, "error", str(err))
                err_url = getattr(err, "url", url)
                logging.warning("TinyFish fetch notice for %s: %s", err_url, err_msg)
    except Exception as e:
        logging.warning("TinyFish fetch notice for %s: %s", url, e)

    # Lightweight direct HTTP fallback
    try:
        async with httpx.AsyncClient(timeout=15, follow_redirects=True) as client:
            r = await client.get(url, headers={"User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)"})
            r.raise_for_status()
            raw_text = r.text
            clean = re.sub(r"<script[^>]*>.*?</script>", "", raw_text, flags=re.DOTALL | re.IGNORECASE)
            clean = re.sub(r"<style[^>]*>.*?</style>", "", clean, flags=re.DOTALL | re.IGNORECASE)
            clean = re.sub(r"<[^>]+>", " ", clean)
            clean = re.sub(r"\s+", " ", clean).strip()
            return clean[:max_characters]
    except Exception as e:
        logging.warning("Direct page read notice for %s: %s", url, e)

    return ""


def format_evidence(results: list[dict[str, Any]]) -> str:
    if not results:
        return "No evidence found."
    return "\n\n".join(
        f"SOURCE {i}\nTitle: {r['title']}\nURL: {r['url']}\nSnippet: {r['content']}"
        for i, r in enumerate(results, 1)
    )