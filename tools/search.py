from __future__ import annotations

import asyncio
import logging
import re
from typing import Any
from urllib.parse import quote

import httpx
from youtube_search import YoutubeSearch

from utils.console import console
from utils.settings import settings

JINA_SEARCH = "https://s.jina.ai/"
JINA_READER = "https://r.jina.ai/"
_YT_ID = re.compile(r"(?:v=|\/|be\/|embed\/)([a-zA-Z0-9_-]{11})")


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
    h = {"Accept": accept, "X-Return-Format": "markdown", "User-Agent": "Pathy-RoadMap-AI/0.1"}
    if settings.JINA_AI_KEY:
        h["Authorization"] = f"Bearer {settings.JINA_AI_KEY}"
    return h


async def web_search(
    query: str,
    max_results: int = 5,
    include_domains: list[str] | None = None,
    exclude_domains: list[str] | None = None,
    min_score: float = 0.0,
    time_range: str | None = "year",
) -> list[dict[str, Any]]:
    console.print(f"[dim]  → Searching: '{query}'...[/dim]")

    parts = [query]
    if include_domains:
        parts.append("(" + " OR ".join(f"site:{d}" for d in include_domains) + ")")
    if exclude_domains:
        parts.extend(f"-site:{d}" for d in exclude_domains)

    is_youtube = bool(include_domains and "youtube.com" in include_domains)

    # 1. Try SearXNG if SEARXNG_URL is configured in settings/.env
    if settings.SEARXNG_URL:
        try:
            base_url = settings.SEARXNG_URL.rstrip("/")
            search_endpoint = base_url if base_url.endswith("/search") else f"{base_url}/search"
            async with httpx.AsyncClient(timeout=15, follow_redirects=True) as client:
                if is_youtube:
                    clean_query = re.sub(r"\s*site:youtube\.com\b", "", query, flags=re.IGNORECASE).strip()
                    params = {
                        "q": clean_query or query,
                        "format": "json",
                        "engines": "youtube",
                        "pageno": 1,
                    }
                else:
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
                    if is_youtube:
                        raw_url = clean_yt_url(raw_url)

                    content_text = (i.get("content") or i.get("description") or i.get("snippet") or "").strip()

                    author = i.get("author")
                    length = i.get("length")
                    meta_parts = []
                    if author:
                        meta_parts.append(f"Author: {author}")
                    if length:
                        meta_parts.append(f"Duration: {length}")
                    if meta_parts:
                        meta_str = " | ".join(meta_parts)
                        content_text = f"{meta_str}\n{content_text}".strip() if content_text else meta_str

                    out.append({
                        "title": i.get("title", "Untitled"),
                        "url": raw_url,
                        "content": content_text[:1500],
                        "score": score_val,
                    })
                    if len(out) >= max_results:
                        break

                # Safety: If score threshold returned fewer than min(3, max_results), fill with next top results
                if len(out) < min(3, max_results) and items:
                    seen_urls = {r["url"] for r in out}
                    for i in items:
                        raw_url = i.get("url") or i.get("link") or ""
                        if is_youtube:
                            raw_url = clean_yt_url(raw_url)
                        if raw_url in seen_urls:
                            continue

                        raw_score = i.get("score")
                        score_val = float(raw_score) if raw_score is not None else 0.0
                        content_text = (i.get("content") or i.get("description") or i.get("snippet") or "").strip()

                        author = i.get("author")
                        length = i.get("length")
                        meta_parts = []
                        if author:
                            meta_parts.append(f"Author: {author}")
                        if length:
                            meta_parts.append(f"Duration: {length}")
                        if meta_parts:
                            meta_str = " | ".join(meta_parts)
                            content_text = f"{meta_str}\n{content_text}".strip() if content_text else meta_str

                        out.append({
                            "title": i.get("title", "Untitled"),
                            "url": raw_url,
                            "content": content_text[:1500],
                            "score": score_val,
                        })
                        seen_urls.add(raw_url)
                        if len(out) >= max_results:
                            break
                return out
        except Exception as e:
            logging.warning("SearXNG search notice (%s), trying provider fallback.", e)

    # 2. Fallback to YoutubeSearch library for youtube.com queries if SearXNG is unavailable
    if is_youtube:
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

    # 3. Fallback to Jina Search
    try:
        async with httpx.AsyncClient(timeout=30, follow_redirects=True) as client:
            r = await client.get(f"{JINA_SEARCH}{quote(' '.join(parts), safe='')}", headers=_headers())
            r.raise_for_status()
    except httpx.HTTPStatusError as e:
        if e.response.status_code in (402, 422, 429):
            return []
        raise

    if "application/json" not in r.headers.get("content-type", ""):
        return [{"title": "Jina Search Result", "url": "", "content": r.text[:6000], "score": 0.5}]

    items = (r.json().get("data") or r.json().get("results") or r.json().get("items") or [])
    out = []
    for i in items:
        raw_score = i.get("score")
        score_val = float(raw_score) if raw_score is not None else 0.5
        if score_val < min_score:
            continue

        raw_url = i.get("url") or i.get("link") or ""
        if is_youtube:
            raw_url = clean_yt_url(raw_url)
        out.append({
            "title": i.get("title", "Untitled"),
            "url": raw_url,
            "content": (i.get("description") or i.get("content") or i.get("snippet") or "")[:1500],
            "score": score_val,
        })
        if len(out) >= max_results:
            break
    return out


async def read_page(url: str, max_characters: int = 15000) -> str:
    console.print(f"[dim]  → Reading: {url}...[/dim]")
    try:
        async with httpx.AsyncClient(timeout=30, follow_redirects=True) as client:
            r = await client.get(
                f"{JINA_READER}{quote(url, safe=':/?=&%')}",
                headers=_headers(accept="text/plain"),
            )
            r.raise_for_status()
            text = r.text
            if len(text.strip()) > 300:
                return text[:max_characters]
    except Exception as e:
        logging.warning("Jina Reader notice for %s: %s", url, e)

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