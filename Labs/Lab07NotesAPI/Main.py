"""Lab 7: a tiny RESTful Notes API that shows off Lessons 5-7.

Run:   uvicorn Main:app --reload      (from this folder)
Docs:  http://127.0.0.1:8000/docs     (auto-generated OpenAPI / Swagger UI, Lesson 6)

What to look for:
- Noun-based, versioned URIs: /v1/notes, /v1/notes/{noteId}            (Lesson 7)
- Proper status codes: 200, 201, 204, 304, 400, 404, 429               (Lesson 5)
- Pagination with limit/offset and sensible defaults                    (Lessons 6-7)
- Idempotency-Key header on POST so retries don't create duplicates     (Lessons 6-7)
- ETag + If-None-Match → 304 Not Modified                               (Lesson 5)
- A deliberately tiny rate limit so you can trigger 429                 (Lessons 5-6)

Everything is stored in memory: restart the server and the notes are gone.
"""
import hashlib
import time
from collections import deque

from fastapi import FastAPI, Header, HTTPException, Query, Request, Response
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

RATE_LIMIT_REQUESTS = 20
RATE_LIMIT_WINDOW_SECONDS = 10
DEFAULT_PAGE_LIMIT = 5
MAX_PAGE_LIMIT = 50

app = FastAPI(title="Notes API (System Design Lab 7)", version="1.0")

notesById: dict[int, dict] = {}
idempotencyResults: dict[str, int] = {}
requestTimesByClient: dict[str, deque] = {}
nextNoteId = 1


class NoteInput(BaseModel):
    title: str = Field(min_length=1, max_length=100)
    body: str = Field(default="", max_length=2000)


def computeEtag(note: dict) -> str:
    return '"' + hashlib.sha256(repr(sorted(note.items())).encode()).hexdigest()[:16] + '"'


def findNoteOr404(noteId: int) -> dict:
    note = notesById.get(noteId)
    if note is None:
        raise HTTPException(status_code=404, detail=f"Note {noteId} not found")
    return note


@app.middleware("http")
async def rateLimit(request: Request, callNext):
    """Sliding-window rate limit per client IP. Exceed it and you get 429 + Retry-After."""
    clientKey = request.client.host if request.client else "unknown"
    now = time.monotonic()
    recentTimes = requestTimesByClient.setdefault(clientKey, deque())
    while recentTimes and now - recentTimes[0] > RATE_LIMIT_WINDOW_SECONDS:
        recentTimes.popleft()
    if len(recentTimes) >= RATE_LIMIT_REQUESTS:
        retryAfter = int(RATE_LIMIT_WINDOW_SECONDS - (now - recentTimes[0])) + 1
        return JSONResponse(
            status_code=429,
            content={"detail": "Too many requests, slow down"},
            headers={"Retry-After": str(retryAfter)},
        )
    recentTimes.append(now)
    return await callNext(request)


@app.post("/v1/notes", status_code=201)
def createNote(noteInput: NoteInput, response: Response, idempotencyKey: str | None = Header(default=None, alias="Idempotency-Key")):
    """Create a note. Send an Idempotency-Key header to make retries safe."""
    global nextNoteId
    if idempotencyKey and idempotencyKey in idempotencyResults:
        existingNote = notesById[idempotencyResults[idempotencyKey]]
        response.headers["Location"] = f"/v1/notes/{existingNote['id']}"
        response.headers["Idempotent-Replay"] = "true"
        return existingNote
    note = {"id": nextNoteId, "title": noteInput.title, "body": noteInput.body}
    notesById[nextNoteId] = note
    if idempotencyKey:
        idempotencyResults[idempotencyKey] = nextNoteId
    nextNoteId += 1
    response.headers["Location"] = f"/v1/notes/{note['id']}"
    return note


@app.get("/v1/notes")
def listNotes(
    limit: int = Query(default=DEFAULT_PAGE_LIMIT, ge=1, le=MAX_PAGE_LIMIT),
    offset: int = Query(default=0, ge=0),
):
    """List notes, one page at a time."""
    allNotes = [notesById[noteId] for noteId in sorted(notesById)]
    pageItems = allNotes[offset : offset + limit]
    nextOffset = offset + limit if offset + limit < len(allNotes) else None
    return {"items": pageItems, "limit": limit, "offset": offset, "total": len(allNotes), "nextOffset": nextOffset}


@app.get("/v1/notes/{noteId}")
def readNote(noteId: int, response: Response, ifNoneMatch: str | None = Header(default=None, alias="If-None-Match")):
    """Read one note. Send If-None-Match with the ETag you got before to receive 304."""
    note = findNoteOr404(noteId)
    etag = computeEtag(note)
    if ifNoneMatch == etag:
        return Response(status_code=304, headers={"ETag": etag})
    response.headers["ETag"] = etag
    return note


@app.put("/v1/notes/{noteId}")
def replaceNote(noteId: int, noteInput: NoteInput):
    """Replace a note. Idempotent: sending the same PUT twice leaves the same result."""
    note = findNoteOr404(noteId)
    note.update(title=noteInput.title, body=noteInput.body)
    return note


@app.delete("/v1/notes/{noteId}", status_code=204)
def deleteNote(noteId: int):
    """Delete a note. Returns 204 No Content (and 404 if it's already gone)."""
    findNoteOr404(noteId)
    del notesById[noteId]
    return Response(status_code=204)


@app.get("/v1/boom")
def boom():
    """Deliberately crashes so you can see a 500 Internal Server Error."""
    raise RuntimeError("Something broke on the server. Check the terminal for the traceback.")
