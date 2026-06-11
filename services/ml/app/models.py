from pydantic import BaseModel, Field


class SignalRequest(BaseModel):
    cpu: float = Field(ge=0, le=100)
    memory: float = Field(ge=0, le=100)
    latencyMs: float = Field(ge=0)
    failedJobs: int = Field(ge=0)


class ScoreResponse(BaseModel):
    model: str
    score: int
    confidence: float
    explanation: str
