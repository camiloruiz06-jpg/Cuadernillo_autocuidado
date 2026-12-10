import { redis } from "./_lib.js";

// Diagnóstico sin datos sensibles: dice qué falta configurar en Vercel.
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const pass = process.env.ADMIN_PASSWORD || "";
  let baseDeDatos = redis ? "configurada" : "falta conectar Upstash for Redis";
  if (redis) {
    try { await redis.ping(); baseDeDatos = "ok"; } catch (e) { baseDeDatos = "no responde: " + String(e.message || e).slice(0, 120); }
  }
  const otras = Object.keys(process.env).filter((k) => /REDIS|KV_|UPSTASH/.test(k));
  res.json({
    baseDeDatos,
    variablesDeBaseDeDatosEncontradas: otras,
    contrasenaAdmin: pass ? (pass.length >= 4 ? "configurada" : "muy corta, usa al menos 4 caracteres") : "falta ADMIN_PASSWORD (o falta Redeploy)",
    entorno: process.env.VERCEL_ENV || "desconocido",
  });
}
