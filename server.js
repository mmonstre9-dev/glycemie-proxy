import express from "express";
import fetch from "node-fetch";

const app = express();
app.use(express.json());

// Autorise ton site à l'appeler (CORS)
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type,Authorization");
  if (req.method === "OPTIONS") return res.sendStatus(200);
  next();
});

// Redirige tout vers l’API LibreView EU
app.all("/*", async (req, res) => {
  try {
    const target = "https://api-eu.libreview.io" + req.originalUrl;
    const r = await fetch(target, {
      method: req.method,
      headers: {
        "Content-Type": "application/json",
        "Authorization": req.headers.authorization || ""
      },
      body: req.method === "POST" ? JSON.stringify(req.body) : undefined
    });
    const text = await r.text();
    res.status(r.status).type("application/json").send(text);
  } catch (e) {
    res.status(500).json({ error: "proxy_error", details: e.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Proxy running on port", PORT));
