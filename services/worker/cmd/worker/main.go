package main

import (
	"bytes"
	"context"
	"encoding/json"
	"log"
	"net/http"
	"os"
	"os/signal"
	"strconv"
	"syscall"
	"time"

	"github.com/example/nebulaops/worker/internal/telemetry"
)

func main() {
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	intervalSeconds := readInt("EMIT_INTERVAL_SECONDS", 5)
	eventsURL := os.Getenv("API_EVENTS_URL")
	ticker := time.NewTicker(time.Duration(intervalSeconds) * time.Second)
	defer ticker.Stop()

	log.Printf("worker started interval=%ds events_url=%s", intervalSeconds, eventsURL)

	var seed int64 = time.Now().UnixNano()
	for {
		select {
		case <-ctx.Done():
			log.Print("worker stopped")
			return
		case <-ticker.C:
			event := telemetry.Generate(seed)
			seed++
			if err := emit(ctx, eventsURL, event); err != nil {
				log.Printf("emit failed: %v", err)
				continue
			}
			log.Printf("event node=%s load=%.2f latency=%d risk=%.2f", event.Node, event.Load, event.LatencyMS, event.Risk)
		}
	}
}

func readInt(key string, fallback int) int {
	value := os.Getenv(key)
	if value == "" {
		return fallback
	}

	parsed, err := strconv.Atoi(value)
	if err != nil || parsed <= 0 {
		return fallback
	}

	return parsed
}

func emit(ctx context.Context, url string, event telemetry.Event) error {
	body, err := json.Marshal(event)
	if err != nil {
		return err
	}

	if url == "" {
		log.Printf("event=%s", string(body))
		return nil
	}

	request, err := http.NewRequestWithContext(ctx, http.MethodPost, url, bytes.NewReader(body))
	if err != nil {
		return err
	}
	request.Header.Set("content-type", "application/json")

	response, err := http.DefaultClient.Do(request)
	if err != nil {
		return err
	}
	defer response.Body.Close()

	if response.StatusCode >= 300 {
		return &statusError{Code: response.StatusCode}
	}

	return nil
}

type statusError struct {
	Code int
}

func (s *statusError) Error() string {
	return "unexpected status " + strconv.Itoa(s.Code)
}
