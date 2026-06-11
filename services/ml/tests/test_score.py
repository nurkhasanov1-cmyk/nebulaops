from app.main import score_signal
from app.models import SignalRequest


def test_score_signal_stays_in_range() -> None:
    payload = SignalRequest(cpu=90, memory=75, latencyMs=420, failedJobs=4)
    result = score_signal(payload)

    assert result.model == "numpy-risk-scorer-v1"
    assert 0 <= result.score <= 100
    assert result.confidence > 0.8
