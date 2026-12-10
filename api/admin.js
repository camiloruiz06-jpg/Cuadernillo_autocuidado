import { redis, isAdmin, hvals, clean, newId, ensureSeed, CATS, noStore, noDb } from "./_lib.js";

export default async function handler(req, res) {
  noStore(res);
  if (req.method !== "POST") return res.status(405).end();
  if (!process.env.ADMIN_PASSWORD) return res.status(503).json({ error: "Falta la variable ADMIN_PASSWORD en Vercel (o falta hacer Redeploy después de crearla)." });
  if (!isAdmin(req)) return res.status(401).json({ error: "Contraseña incorrecta" });
  if (!redis) return noDb(res);
  const b = req.body || {};
  const id = clean(b.id, 40);
  try {
    switch (b.accion) {
      case "pendientes": {
        const p = await hvals("pendientes");
        return res.json({ pendientes: p.sort((a, c) => (a.creado || 0) - (c.creado || 0)) });
      }
      case "aprobar": {
        const raw = await redis.hget("pendientes", id);
        if (!raw) return res.status(404).json({ error: "No existe" });
        const p = typeof raw === "string" ? JSON.parse(raw) : raw;
        p.aprobado = Date.now();
        await redis.hset("publicados", { [id]: JSON.stringify(p) });
        await redis.hdel("pendientes", id);
        return res.json({ ok: true });
      }
      case "descartar":
        await redis.hdel("pendientes", id);
        return res.json({ ok: true });
      case "retirar":
        await redis.hdel("publicados", id);
        return res.json({ ok: true });
      case "guardarConsejo": {
        await ensureSeed();
        const t = {
          id: id || newId("t"),
          cat: CATS.includes(b.cat) ? b.cat : CATS[0],
          titulo: clean(b.titulo, 70),
          texto: clean(b.texto, 400),
          orden: Number.isFinite(+b.orden) ? +b.orden : Date.now(),
        };
        if (!t.titulo || !t.texto) return res.status(400).json({ error: "Faltan datos" });
        await redis.hset("consejos", { [t.id]: JSON.stringify(t) });
        return res.json({ ok: true, consejo: t });
      }
      case "borrarConsejo":
        await redis.hdel("consejos", id);
        return res.json({ ok: true });
      case "guardarCreador": {
        const labores = (Array.isArray(b.labores) ? b.labores : []).map((l) => clean(l, 140)).filter(Boolean).slice(0, 12);
        await redis.set("creador", { bio: clean(b.bio, 900), labores });
        return res.json({ ok: true });
      }
      default:
        return res.status(400).json({ error: "Acción desconocida" });
    }
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Error del servidor" });
  }
}
