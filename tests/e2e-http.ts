import assert from "node:assert/strict";

const BASE = "http://127.0.0.1:3000";

async function main() {
  // 1. Public landing page & StudySync absence check
  const homeRes = await fetch(`${BASE}/`);
  assert.equal(homeRes.status, 200, "Landing page should return 200");
  const homeHtml = await homeRes.text();
  assert.ok(homeHtml.includes("COGNITO"), "Landing page includes COGNITO");
  assert.ok(!homeHtml.toLowerCase().includes("studysync"), "Must never include StudySync");

  // 2. Unauthenticated route protection checks
  const unauthDash = await fetch(`${BASE}/dashboard`, { redirect: "manual" });
  assert.ok(
    unauthDash.status >= 300 && unauthDash.status < 400,
    `Unauthenticated /dashboard should redirect, got ${unauthDash.status}`
  );
  assert.ok(
    (unauthDash.headers.get("location") || "").includes("/login"),
    "Redirect location must point to /login"
  );

  const unauthApi = await fetch(`${BASE}/api/documents`);
  assert.equal(unauthApi.status, 401, "Unauthenticated API must return 401");

  // 3. Sign in via Auth.js credentials flow
  const csrfRes = await fetch(`${BASE}/api/auth/csrf`);
  assert.equal(csrfRes.status, 200);
  const csrfCookies = csrfRes.headers.getSetCookie();
  const { csrfToken } = (await csrfRes.json()) as { csrfToken: string };

  const loginBody = new URLSearchParams({
    csrfToken,
    email: "demo@cognito.ai",
    password: "Cognito2026!",
    json: "true",
  });

  const loginRes = await fetch(`${BASE}/api/auth/callback/credentials`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Cookie: csrfCookies.map((c) => c.split(";")[0]).join("; "),
    },
    body: loginBody.toString(),
    redirect: "manual",
  });

  const allCookies = [...csrfCookies, ...loginRes.headers.getSetCookie()];
  const cookieHeader = allCookies.map((c) => c.split(";")[0]).join("; ");
  assert.ok(
    cookieHeader.includes("authjs.session-token") || cookieHeader.includes("next-auth.session-token"),
    "Auth callback must issue session cookie"
  );

  // 4. Verify every authenticated page returns 200 without errors
  const routes = [
    "/dashboard",
    "/library",
    "/analysis",
    "/summaries",
    "/tutor",
    "/quiz",
    "/analytics",
    "/history",
    "/settings",
    "/design-system",
  ];
  for (const r of routes) {
    const res = await fetch(`${BASE}${r}`, {
      headers: { Cookie: cookieHeader },
      redirect: "manual",
    });
    assert.equal(res.status, 200, `Authenticated route ${r} expected 200, got ${res.status}`);
    const html = await res.text();
    assert.ok(!html.toLowerCase().includes("studysync"), `${r} must not contain StudySync`);
  }

  // 5. End-to-end document upload (Urdu text) -> verify language detection -> delete cleanup
  const uploadRes = await fetch(`${BASE}/api/documents`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookieHeader,
    },
    body: JSON.stringify({
      title: "E2E Urdu Verification Note",
      pastedText:
        "مصنوعی ذہانت جدید تعلیم میں اہم کردار ادا کرتی ہے اور طلبہ کو سیکھنے میں مدد دیتی ہے۔",
    }),
  });
  assert.equal(uploadRes.status, 201, "Document upload should succeed with 201");
  const { document } = (await uploadRes.json()) as {
    document: { id: string; language: string; status: string };
  };
  assert.equal(document.language, "ur", "Urdu text should auto-detect as 'ur'");
  assert.equal(document.status, "READY");

  const docDetailRes = await fetch(`${BASE}/api/documents/${document.id}`, {
    headers: { Cookie: cookieHeader },
  });
  assert.equal(docDetailRes.status, 200);

  // Verify Analytics & Settings APIs
  const analyticsRes = await fetch(`${BASE}/api/analytics?period=30d`, {
    headers: { Cookie: cookieHeader },
  });
  assert.equal(analyticsRes.status, 200);
  const analyticsData = (await analyticsRes.json()) as { counts: { documents: number } };
  assert.ok(analyticsData.counts.documents >= 1, "Analytics counts should reflect documents");

  const settingsRes = await fetch(`${BASE}/api/settings`, {
    headers: { Cookie: cookieHeader },
  });
  assert.equal(settingsRes.status, 200);

  // Verify TTS endpoint handles Urdu synthesis / clean fallback
  const ttsRes = await fetch(`${BASE}/api/tts`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Cookie: cookieHeader,
    },
    body: JSON.stringify({
      documentId: document.id,
      sourceKind: "FULL",
      language: "ur",
      translateBeforeSpeak: false,
    }),
  });
  assert.equal(ttsRes.status, 200, "TTS endpoint should succeed cleanly");
  const ttsJson = (await ttsRes.json()) as { sentences: string[]; asset: { voiceId: string } };
  assert.ok(ttsJson.sentences.length >= 1);
  assert.ok(ttsJson.asset.voiceId.length > 0);

  const delRes = await fetch(`${BASE}/api/documents/${document.id}`, {
    method: "DELETE",
    headers: { Cookie: cookieHeader },
  });
  assert.equal(delRes.status, 200, "Cleanup delete should return 200");

  console.log("ALL E2E HTTP, AUTH, UPLOAD, ANALYTICS, SETTINGS & TTS CHECKS PASSED");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
