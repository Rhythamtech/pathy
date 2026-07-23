from __future__ import annotations

from unittest.mock import AsyncMock, patch
import pytest
import httpx

from tools.search import web_search
from utils.settings import settings


@pytest.mark.asyncio
async def test_web_search_youtube_engine_and_score_filter():
    mock_response = {
        "query": "Python with Gen AI",
        "results": [
            {
                "url": "https://www.youtube.com/watch?v=ygXn5nV5qFc",
                "title": "Python for AI - Full Beginner Course",
                "content": "",
                "author": "Dave Ebbelaar",
                "length": "5:15:31",
                "score": 1.0,
            },
            {
                "url": "https://www.youtube.com/watch?v=YTIUkfslDiQ",
                "title": "Complete Python with GenAI",
                "content": "",
                "author": "Career247",
                "length": "3:51:50",
                "score": 0.5,
            },
            {
                "url": "https://www.youtube.com/watch?v=6GuyMZ-cSzE",
                "title": "Python Tutorial for AI",
                "content": "",
                "author": "codebasics",
                "length": "2:02:53",
                "score": 0.33,
            },
        ],
    }

    mock_resp = AsyncMock()
    mock_resp.raise_for_status = lambda: None
    mock_resp.json = lambda: mock_response

    mock_client = AsyncMock()
    mock_client.get = AsyncMock(return_value=mock_resp)
    mock_client.__aenter__ = AsyncMock(return_value=mock_client)
    mock_client.__aexit__ = AsyncMock(return_value=None)

    with patch("httpx.AsyncClient", return_value=mock_client):
        results = await web_search(
            query="Python with Gen AI",
            max_results=2,
            include_domains=["youtube.com"],
            min_score=0.5,
        )

    # Verify httpx get call params
    call_args = mock_client.get.call_args
    assert call_args is not None
    params = call_args.kwargs.get("params")
    assert params["engines"] == "youtube"
    assert params["format"] == "json"
    assert params["pageno"] == 1
    assert params["time_range"] == "year"

    # Verify score >= 0.5 filtering
    assert len(results) == 2
    assert results[0]["score"] == 1.0
    assert results[1]["score"] == 0.5
    assert "Dave Ebbelaar" in results[0]["content"]


@pytest.mark.asyncio
async def test_web_search_google_engine_and_score_filter():
    mock_response = {
        "query": "Python with Gen AI paid courses",
        "results": [
            {
                "title": "Learn Python with Generative AI",
                "url": "https://engineering.jhu.edu/ExecEd/course/learn-python",
                "content": "Course description...",
                "score": 2.25,
            },
            {
                "title": "AI Agents and Agentic AI",
                "url": "https://www.coursera.org/learn/ai-agents-python",
                "content": "Coursera course...",
                "score": 0.5,
            },
            {
                "title": "AI Programming with Python",
                "url": "https://www.udacity.com/course/ai-programming",
                "content": "Udacity nanodegree...",
                "score": 0.38,
            },
        ],
    }

    mock_resp = AsyncMock()
    mock_resp.raise_for_status = lambda: None
    mock_resp.json = lambda: mock_response

    mock_client = AsyncMock()
    mock_client.get = AsyncMock(return_value=mock_resp)
    mock_client.__aenter__ = AsyncMock(return_value=mock_client)
    mock_client.__aexit__ = AsyncMock(return_value=None)

    with patch("httpx.AsyncClient", return_value=mock_client):
        results = await web_search(
            query="Python with Gen AI paid courses",
            max_results=2,
            min_score=0.5,
        )

    call_args = mock_client.get.call_args
    assert call_args is not None
    params = call_args.kwargs.get("params")
    assert params["engines"] == "google"
    assert params["format"] == "json"
    assert params["pageno"] == 1
    assert params["time_range"] == "year"

    assert len(results) == 2
    assert results[0]["score"] == 2.25
    assert results[1]["score"] == 0.5
