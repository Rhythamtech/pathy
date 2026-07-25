from __future__ import annotations

from unittest.mock import AsyncMock, patch
import pytest
import httpx

from tools.search import search_yt_videos, web_search
from utils.settings import settings


@pytest.mark.asyncio
async def test_search_yt_videos_ytdlp_mocked():
    mock_extract_info = {
        "entries": [
            {
                "id": "abc123xyz89",
                "title": "Loop Engineering Tutorial",
                "channel": "Loop Tech",
                "uploader": "Loop Tech",
                "uploader_id": "looptech_channel",
                "description": "Learn Loop Engineering step by step.",
            }
        ]
    }
    with patch("tools.search.YoutubeDL") as MockYDL:
        mock_instance = MockYDL.return_value
        mock_instance.__enter__.return_value = mock_instance
        mock_instance.extract_info.return_value = mock_extract_info

        res = search_yt_videos("Loop Engineering", limit=1)
        assert len(res) == 1
        assert res[0]["title"] == "Loop Engineering Tutorial"
        assert res[0]["url"] == "https://youtu.be/abc123xyz89"
        assert res[0]["channel"] == "Loop Tech"
        assert res[0]["uploader_id"] == "looptech_channel"



@pytest.mark.asyncio
async def test_web_search_youtube_engine_and_score_filter():
    mock_yt_results = [
        {
            "title": "Python for AI - Full Beginner Course",
            "url": "https://youtu.be/ygXn5nV5qFc",
            "channel": "Dave Ebbelaar",
            "uploader": "Dave Ebbelaar",
            "content": "Channel: Dave Ebbelaar",
            "score": 0.9,
        },
        {
            "title": "Complete Python with GenAI",
            "url": "https://youtu.be/YTIUkfslDiQ",
            "channel": "Career247",
            "uploader": "Career247",
            "content": "Channel: Career247",
            "score": 0.9,
        },
    ]

    with patch("tools.search.search_yt_videos", return_value=mock_yt_results):
        results = await web_search(
            query="Python with Gen AI",
            max_results=2,
            include_domains=["youtube.com"],
        )

    assert len(results) == 2
    assert results[0]["title"] == "Python for AI - Full Beginner Course"
    assert results[0]["url"] == "https://youtu.be/ygXn5nV5qFc"
    assert results[0]["channel"] == "Dave Ebbelaar"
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
