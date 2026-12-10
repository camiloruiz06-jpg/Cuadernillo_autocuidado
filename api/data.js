import { redis, ensureSeed, hvals, DEF_CREADOR, DEF_TIPS } from "./_lib.js";

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).end();
  // Sin base de datos la página igual muestra los consejos de fábrica.
  if (!redis) return res.json({ consejos: DEF_TIPS, publicados: [], creador: DEF_CREADOR, sinBaseDeDatos: true });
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
    res.json({ consejos: DEF_TIPS, publicados: [], creador: DEF_CREADOR, sinBaseDeDatos: true });
  }
}
