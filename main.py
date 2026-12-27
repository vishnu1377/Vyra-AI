
from pathlib import Path
from typing import Literal

import httpx
from fastapi import FastAPI, HTTPException
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

BASE_DIR = Path(__file__).resolve().parents[2]
FRONTEND_DIR = BASE_DIR / "frontend"

OLLAMA_URL = "http://localhost:11434/api/chat"
MODEL_NAME = "qwen3.5:4b"

app = FastAPI(title="AI Chatbot API", version="2.0.0")


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=20000)


class ChatRequest(BaseModel):
    messages: list[ChatMessage] = Field(min_length=1, max_length=40)


class ChatResponse(BaseModel):
    reply: str


@app.get("/api/health")
async def health():
    try:
        async with httpx.AsyncClient(timeout=5) as client:
            result = await client.get("http://localhost:11434/api/tags")
            result.raise_for_status()

        return {
            "status": "ok",
            "ollama_connected": True,
            "model": MODEL_NAME
        }

    except httpx.HTTPError:
        return {
            "status": "error",
            "ollama_connected": False,
            "model": MODEL_NAME
        }


@app.post("/api/chat", response_model=ChatResponse)
async def chat(payload: ChatRequest):

    conversation = [
        {"role": message.role, "content": message.content}
        for message in payload.messages
    ]

    try:
        async with httpx.AsyncClient(timeout=180) as client:
            result = await client.post(
                OLLAMA_URL,
                json={
                    "model": MODEL_NAME,
                    "messages": [
                        {
                            "role": "system",
                            "content": (
                                "You are a helpful, clear, friendly AI assistant."
                            )
                        },
                        *conversation
                    ],
                    "stream": False,
                    "options": {
                        "temperature": 0.7
                    }
                }
            )

            result.raise_for_status()
            data = result.json()

        reply = data.get("message", {}).get("content")

        if not reply:
            raise HTTPException(
                status_code=502,
                detail="The AI returned an empty response."
            )

        return ChatResponse(reply=reply)

    except httpx.ConnectError as exc:
        raise HTTPException(
            status_code=503,
            detail="Cannot connect to Ollama. Make sure Ollama is running."
        ) from exc

    except httpx.TimeoutException as exc:
        raise HTTPException(
            status_code=504,
            detail="Ollama took too long to respond."
        ) from exc

    except httpx.HTTPStatusError as exc:
        raise HTTPException(
            status_code=502,
            detail=f"Ollama returned HTTP {exc.response.status_code}."
        ) from exc


@app.get("/", include_in_schema=False)
async def index():
    return FileResponse(FRONTEND_DIR / "index.html")


app.mount("/", StaticFiles(directory=FRONTEND_DIR), name="frontend")
