import assert from "node:assert/strict"
import test from "node:test"
import { formatLatestTemperatureSpeech } from "../../src/adapters/http/alexa-skill-router"

const MINUTE_MS = 60 * 1000

test("includes measurement distance in latest temperature speech", () => {
  const now = 1_700_000_000_000

  const speech = formatLatestTemperatureSpeech(
    {
      id: "latest",
      temperature: 21.75,
      date: now - 15 * MINUTE_MS,
    },
    now,
  )

  assert.equal(
    speech,
    "The pool is 21.8 degrees. Last measurement was 15 minutes ago.",
  )
})
