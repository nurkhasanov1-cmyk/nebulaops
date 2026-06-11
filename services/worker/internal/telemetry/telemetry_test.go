package telemetry

import "testing"

func TestGenerateProducesBoundedRisk(t *testing.T) {
	event := Generate(42)

	if event.Node == "" {
		t.Fatal("expected node")
	}

	if event.Risk < 0 || event.Risk > 1 {
		t.Fatalf("expected risk in range, got %f", event.Risk)
	}
}
