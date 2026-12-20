import { getStore } from "@netlify/blobs";
import { randomUUID } from "node:crypto";

export default async (request) => {
  if (request.method !== "POST") {
    return Response.json({ error: "Method not allowed." }, { status: 405 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const scores = body?.scores;

  if (
    !Array.isArray(scores) ||
    scores.length !== 12 ||
    scores.some((score) => !Number.isInteger(score) || score < 1 || score > 3)
  ) {
    return Response.json({ error: "Submit exactly 12 scores, each 1, 2, or 3." }, { status: 400 });
  }

  try {
    const store = getStore({
      name: "miss-multiverse-ballots",
      consistency: "strong"
    });

    const id = `ballot-${Date.now()}-${randomUUID()}`;

    await store.setJSON(id, {
      scores,
      submittedAt: new Date().toISOString()
    });

    return Response.json({ ok: true, message: "Ballot recorded." });
  } catch (error) {
    console.error("Vote storage error:", error);
    return Response.json(
      { error: "The server could not record your ballot." },
      { status: 500 }
    );
  }
};
