import assert from "node:assert/strict";
import test from "node:test";
import { buildApp } from "../src/index.js";

test("summary endpoint returns command center metrics", async () => {
  const app = buildApp();
  const response = await app.inject({
    method: "GET",
    url: "/api/summary"
  });

  assert.equal(response.statusCode, 200);
  const payload = response.json();
  assert.equal(payload.fleetHealth, 96);
  assert.ok(payload.stack.includes("FastAPI"));
  await app.close();
});

test("score endpoint validates payloads", async () => {
  const app = buildApp();
  const response = await app.inject({
    method: "POST",
    url: "/api/score",
    payload: { cpu: 71, memory: 62, latencyMs: 280, failedJobs: 3 }
  });

  assert.equal(response.statusCode, 200);
  assert.ok(response.json().score > 0);
  await app.close();
});
