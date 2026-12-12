require("dotenv").config();
const express = require("express");
const path = require("path");
const rateLimit = require("express-rate-limit");
const { lookupProfile } = require("./src/tiktok");

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.disable("x-powered-by");
app.use((req, res, next) => {
  const origin = req.headers.origin;
  const allowed = (process.env.ALLOWED_ORIGINS || "*").split(",").map(v => v.trim());
  if (origin && (allowed.includes("*") || allowed.includes(origin))) {
    res.setHeader("Access-Control-Allow-Origin", allowed.includes("*") ? "*" : origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});
app.use(express.json({ limit: "20kb" }));
app.use(express.static(path.join(__dirname, "public")));
app.use("/api/", rateLimit({ windowMs: 60_000, limit: 12, standardHeaders: "draft-7", legacyHeaders: false }));

app.post("/api/lookup", async (req, res) => {
  const raw = String(req.body?.username || "").trim();
  const username = raw.replace(/^@/, "");
  if (!/^[A-Za-z0-9._]{2,24}$/.test(username)) {
    return res.status(400).json({ error: "Informe um @usuário válido (2 a 24 caracteres: letras, números, ponto ou sublinhado)." });
  }
  try {
    const profile = await lookupProfile(username);
    res.json({ ok: true, profile, checkedAt: new Date().toISOString() });
  } catch (err) {
    const status = err.status || 502;
    res.status(status).json({ error: err.publicMessage || "Não foi possível obter os dados públicos agora. Tente novamente mais tarde." });
  }
});

app.get("/api/health", (_req, res) => res.json({ ok: true, service: "TIKTOK OSINT PRO" }));
app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));

app.listen(PORT, () => console.log(`TIKTOK OSINT PRO disponível em http://localhost:${PORT}`));
