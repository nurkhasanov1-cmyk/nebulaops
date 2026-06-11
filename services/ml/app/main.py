from math import exp

import numpy as np
from fastapi import FastAPI

from .models import ScoreResponse, SignalRequest

app = FastAPI(title="NebulaOps ML", version="0.1.0")


def sigmoid(value: float) -> float:
    return 1 / (1 + exp(-value))


def score_signal(payload: SignalRequest) -> ScoreResponse:
    vector = np.array(
        [
            payload.cpu / 100,
            payload.memory / 100,
            min(payload.latencyMs / 1000, 1),
            min(payload.failedJobs / 20, 1),
        ]
    )
    weights = np.array([1.25, 1.05, 1.55, 1.8])
    raw_score = float(np.dot(vector, weights) - 1.25)
    score = round(sigmoid(raw_score) * 100)

    return ScoreResponse(
        model="numpy-risk-scorer-v1",
        score=score,
        confidence=0.89,
        explanation="Logistic risk estimate across compute pressure, latency, and job failure signals.",
    )


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "nebulaops-ml"}


@app.get("/models")
def models() -> list[dict[str, str]]:
    return [
        {
            "name": "numpy-risk-scorer-v1",
            "stage": "production",
            "runtime": "FastAPI",
        }
    ]


@app.post("/score", response_model=ScoreResponse)
def score(payload: SignalRequest) -> ScoreResponse:
    return score_signal(payload)
