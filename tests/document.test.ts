import test from "node:test";
import assert from "node:assert/strict";
import JSZip from "jszip";
import {
  chunkSections,
  cleanExtractedText,
  detectLanguage,
  extractTopTopics,
  processUploadedDocument,
  resolveFileType,
} from "../src/services/document.service";

test("detectLanguage identifies English and Urdu scripts accurately", () => {
  assert.equal(detectLanguage("Quantum superposition enables qubits to hold linear combinations."), "en");
  assert.equal(
    detectLanguage("مصنوعی ذہانت جدید سائنسی تحقیق اور تعلیم میں اہم کردار ادا کر رہی ہے۔"),
    "ur"
  );
});

test("resolveFileType validates supported extensions", () => {
  assert.equal(resolveFileType("notes.pdf"), "PDF");
  assert.equal(resolveFileType("lecture.DOCX"), "DOCX");
  assert.equal(resolveFileType("slides.pptx"), "PPTX");
  assert.equal(resolveFileType("outline.txt"), "TXT");
  assert.equal(resolveFileType("image.png"), null);
});

test("chunkSections splits oversized text while preserving page references", () => {
  const longContent = Array.from({ length: 1000 }, (_, i) => `word${i}`).join(" ");
  const chunks = chunkSections(
    [{ pageOrSlide: "Page 7", sectionTitle: "Chapter 2", content: longContent }],
    300
  );
  assert.ok(chunks.length >= 3);
  assert.equal(chunks[0]?.pageOrSlide, "Page 7");
  assert.ok(chunks[0]?.sectionTitle.includes("Part 1"));
});

test("processUploadedDocument extracts TXT, detects Urdu, and extracts top topics", async () => {
  const txt = cleanExtractedText(
    "مصنوعی ذہانت اور ڈیٹا سائنس جدید تحقیق کے بنیادی ستون ہیں۔ مصنوعی ذہانت طلبہ کی مدد کرتی ہے۔"
  );
  const res = await processUploadedDocument({
    title: "Urdu Sample",
    fileName: "sample.txt",
    fileType: "TXT",
    buffer: Buffer.from(txt, "utf-8"),
  });
  assert.equal(res.language, "ur");
  assert.ok(res.wordCount >= 10);
  assert.ok(res.sections.length >= 1);
  assert.ok(extractTopTopics(txt, "ur").length >= 1);
});

test("processUploadedDocument extracts PPTX slide text with slide citations", async () => {
  const zip = new JSZip();
  zip.file(
    "ppt/slides/slide1.xml",
    `<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:t>Raft Consensus Leader Election</a:t></p:sld>`
  );
  zip.file(
    "ppt/slides/slide2.xml",
    `<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:t>Quorum Log Replication Safety</a:t></p:sld>`
  );
  const buffer = await zip.generateAsync({ type: "nodebuffer" });

  const res = await processUploadedDocument({
    title: "Raft Slides",
    fileName: "raft.pptx",
    fileType: "PPTX",
    buffer,
  });
  assert.equal(res.fileType, "PPTX");
  assert.equal(res.pageCount, 2);
  assert.equal(res.sections[0]?.pageOrSlide, "Slide 1");
  assert.equal(res.sections[1]?.pageOrSlide, "Slide 2");
  assert.ok(res.extractedText.includes("Leader Election"));
});
