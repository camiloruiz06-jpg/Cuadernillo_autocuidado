import { redis, ensureSeed, hvals, DEF_CREADOR, noDb } from "./_lib.js";

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).end();
  if (!redis) return noDb(res);
  try {
    await ensureSeed();
    const [consejos, publicados, creador] = await Promise.all([
      hvals("consejos"),
      hvals("publicados"),
      redis.get("creador"),
    ]);
    res.setHeader("Cache-Control", "s-maxage=10, stale-while-revalidate=60");
    res.json({
      consejos: consejos.sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0)),
      publicados: publicados.sort((a, b) => (b.aprobado || 0) - (a.aprobado || 0)),
      creador: creador || DEF_CREADOR,
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: "Error al leer los datos" });
  }
}
