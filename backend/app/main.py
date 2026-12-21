from __future__ import annotations

from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .api import prepare, router


@asynccontextmanager
async def lifespan(app: FastAPI):
    prepare()
    yield


app = FastAPI(
    title="MANGAN-AI API",
    version="1.0.0",
    description=(
        "Prototype decision-support API for manganese prospectivity, "
        "production forecasting, equipment risk, and scenario optimization."
    ),
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router)


@app.get("/")
def root() -> dict[str, str]:
    return {"service": "MANGAN-AI", "docs": "/docs", "api": "/api/dashboard"}
