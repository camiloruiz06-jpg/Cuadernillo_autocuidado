import { redis, clean, newId, noStore, noDb } from "./_lib.js";

const MAX_POR_HORA = 5;
const MAX_PENDIENTES = 500;

export default async function handler(req, res) {
  noStore(res);
  if (req.method !== "POST") return res.status(405).end();
  if (!redis) return noDb(res);
  const b = req.body || {};
  // Campo trampa para bots: las personas no lo ven.
  if (b.web) return res.json({ ok: true });
  const texto = clean(b.texto, 600);
  if (texto.length < 5) return res.status(400).json({ error: "El mensaje es muy corto." });
  const ip = String(req.headers["x-forwarded-for"] || "anon").split(",")[0].trim();
  try {
    const k = "rl:" + ip;
    const n = await redis.incr(k);
    if (n === 1) await redis.expire(k, 3600);
    if (n > MAX_POR_HORA) return res.status(429).json({ error: "Has enviado varios mensajes seguidos. Intenta más tarde." });
    if ((await redis.hlen("pendientes")) >= MAX_PENDIENTES) return res.status(503).json({ error: "La bandeja está llena. Intenta más tarde." });
    const item = {
      id: newId("m"),
      nombre: clean(b.nombre, 40),
      tipo: b.tipo === "Experiencia" ? "Experiencia" : "Consejo",
      texto,
      creado: Date.now(),
    };
    await redis.hset("pendientes", { [item.id]: JSON.stringify(item) });
    res.json({ ok: true });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "No se pudo enviar." });
  }
}
