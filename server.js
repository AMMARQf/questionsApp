// server.js
const express = require("express");
const fs = require("fs").promises;
const path = require("path");

const app = express();
const PORT = 3000;

const ROOT = __dirname;
const DATA_DIR = path.join(ROOT, "data");
const RESULTS_PATH = path.join(DATA_DIR, "results.json");

app.use(express.json({ limit: "100kb" }));
app.use(express.static(ROOT));

async function ensureResultsFile() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(RESULTS_PATH);
  } catch {
    await fs.writeFile(RESULTS_PATH, "[]", "utf8");
  }
}

app.get("/api/results", async (req, res) => {
  try {
    const raw = await fs.readFile(RESULTS_PATH, "utf8");
    const arr = JSON.parse(raw);
    res.json(arr);
  } catch (e) {
    res.status(500).json({ error: "Failed to read results.json" });
    console.log("Failed to read results.json");
  }
});

app.post("/api/results", async (req, res) => {
  try {
    const { name, score, maxScore = 5, date } = req.body || {};
    if (typeof name !== "string" || !name.trim()) {
      return res.status(400).json({ error: "name is required" });
    }
    const s = Number(score);
    const m = Number(maxScore);
    if (!Number.isFinite(s) || !Number.isFinite(m) || s < 0 || s > m) {
      return res.status(400).json({ error: "invalid score/maxScore" });
    }

    const record = {
      name: name.trim(),
      score: s,
      maxScore: m,
      date: date || new Date().toISOString(),
    };

    const raw = await fs.readFile(RESULTS_PATH, "utf8");
    const arr = JSON.parse(raw);
    arr.push(record);

    const tmp = RESULTS_PATH + ".tmp";
    await fs.writeFile(tmp, JSON.stringify(arr, null, 2), "utf8");
    await fs.rename(tmp, RESULTS_PATH);

    res.status(201).json({ ok: true, record });
  } catch (e) {
    res.status(500).json({ error: "Failed to append result" });
    console.log("Failed to append result");
  }
});

ensureResultsFile().then(() => {
  app.listen(PORT, () => {
    console.log(`http://localhost:${PORT}`);
  });
});
