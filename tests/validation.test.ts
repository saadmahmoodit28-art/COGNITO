import test from "node:test";
import assert from "node:assert/strict";
import { z } from "zod";
import { toGeminiResponseSchema, validateMcqItem } from "../src/services/ai.service";
import {
  batchSentencesForTts,
  buildAudioCacheHash,
  EdgeNeuralTtsProvider,
  splitIntoSentences,
} from "../src/services/tts.service";

test("validateMcqItem enforces 4 unique options and rejects 'all of the above' fillers", () => {
  assert.equal(
    validateMcqItem({
      options: ["Alpha", "Beta", "Gamma", "Delta"],
      correctAnswer: "Beta",
    }),
    true
  );

  assert.equal(
    validateMcqItem({
      options: ["Alpha", "Beta", "Gamma", "All of the above"],
      correctAnswer: "Alpha",
    }),
    false
  );

  assert.equal(
    validateMcqItem({
      options: ["Alpha", "Alpha", "Gamma", "Delta"],
      correctAnswer: "Alpha",
    }),
    false
  );
});

test("TTS sentence splitter handles both English punctuation and Urdu danda (۔)", () => {
  const sentences = splitIntoSentences("First sentence. Second question? تیسرا جملہ۔ چوتھا جملہ۔");
  assert.equal(sentences.length, 4);
  const batches = batchSentencesForTts(sentences, 45);
  assert.ok(batches.length >= 2);
});

test("EdgeNeuralTtsProvider resolves verified Urdu & English neural voices and stable cache hashes", () => {
  const provider = new EdgeNeuralTtsProvider();
  assert.equal(provider.getVoiceId("ur"), "ur-PK-UzmaNeural");
  assert.equal(provider.getVoiceId("en"), "en-US-AriaNeural");

  const h1 = buildAudioCacheHash("Hello world", "en", "en-US-AriaNeural");
  const h2 = buildAudioCacheHash("Hello world", "en", "en-US-AriaNeural");
  const h3 = buildAudioCacheHash("Hello world!", "en", "en-US-AriaNeural");
  assert.equal(h1, h2);
  assert.notEqual(h1, h3);
});

test("toGeminiResponseSchema strips additionalProperties and $schema recursively", () => {
  const sample = z.object({
    summary: z.string().min(10),
    keyTerms: z
      .array(
        z.object({
          term: z.string(),
          definition: z.string(),
        })
      )
      .min(1),
  });
  const cleaned = toGeminiResponseSchema(sample) as Record<string, unknown>;
  const serialized = JSON.stringify(cleaned);
  assert.equal(serialized.includes("additionalProperties"), false);
  assert.equal(serialized.includes("$schema"), false);
  assert.equal(cleaned.type, "object");
  assert.ok(cleaned.properties);
});
