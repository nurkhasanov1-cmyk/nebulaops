package telemetry

import (
	"math"
	"math/rand"
	"time"
)

type Event struct {
	Node      string    `json:"node"`
	Load      float64   `json:"load"`
	LatencyMS int       `json:"latencyMs"`
	Risk      float64   `json:"risk"`
	Timestamp time.Time `json:"ts"`
	Tags      []string  `json:"tags"`
}

func Generate(seed int64) Event {
	rng := rand.New(rand.NewSource(seed))
	nodes := []string{"edge-a1", "edge-b4", "gpu-router-2", "feature-cache-7"}
	load := 35 + rng.Float64()*58
	latency := 24 + rng.Intn(90)
	risk := math.Min(1, (load/100)*0.68+float64(latency)/500)

	return Event{
		Node:      nodes[rng.Intn(len(nodes))],
		Load:      math.Round(load*100) / 100,
		LatencyMS: latency,
		Risk:      math.Round(risk*100) / 100,
		Timestamp: time.Now().UTC(),
		Tags:      []string{"worker", "synthetic", "edge"},
	}
}
