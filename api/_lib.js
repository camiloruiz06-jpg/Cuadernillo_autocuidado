import { Redis } from "@upstash/redis";
import { timingSafeEqual, randomBytes } from "node:crypto";

const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
export const redis = url && token ? new Redis({ url, token }) : null;

export const CATS = ["Cuerpo", "Mente", "Emociones", "Relaciones", "Descanso"];

const DEF_TIPS = [
  ["Cuerpo", "Agua, agua y más agua", "Con el calor de La Arenosa, carga tu botella y toma antes de tener sed."],
  ["Cuerpo", "Camina con la brisa", "Sal al atardecer por el Gran Malecón o por tu barrio, cuando baja el sol y entra la brisa."],
  ["Cuerpo", "Come fruta de aquí", "Mango, guayaba, patilla o corozo: la fruta de temporada alimenta y refresca."],
  ["Mente", "Una cosa a la vez", "Elige la tarea más importante del día y termínala antes de abrir otra."],
  ["Mente", "Pausa de pantallas", "Una hora antes de dormir, deja el celular lejos de la cama."],
  ["Mente", "Escribe tres gracias", "Anota tres cosas buenas del día, aunque sean pequeñas. Entrena la mirada."],
  ["Emociones", "Nombra lo que sientes", "Decir “estoy triste” o “estoy cansado” le baja volumen a la emoción."],
  ["Emociones", "Baila lo que sientes", "Pon una cumbia o una champeta y suéltate cinco minutos. Moverte cambia el ánimo."],
  ["Relaciones", "Di que no sin culpa", "Poner límites es una forma de respetarte a ti y a los demás."],
  ["Relaciones", "Siéntate en la terraza", "Saca la silla a la terraza y conversa con tu familia o tus vecinos, sin celular."],
  ["Descanso", "Duerme a la misma hora", "Un horario estable le enseña a tu cuerpo cuándo apagarse."],
  ["Descanso", "Haz nada, a propósito", "Diez minutos en la hamaca sin producir nada. Descansar no se gana: se necesita."],
].map((t, i) => ({ id: "d" + i, cat: t[0], titulo: t[1], texto: t[2], orden: i }));

export const DEF_CREADOR = {
  bio: "Isaac Paguana es el creador de este cuadernillo. Cree que cuidarse no es un lujo sino una forma de cuidar a los demás, y desde su labor social acompaña a su comunidad para que nadie camine solo.",
  labores: [
    "Acompañamiento a jóvenes de su comunidad",
    "Espacios de conversación sobre salud emocional",
    "Iniciativas solidarias en su barrio",
  ],
  provisional: true,
};

export const newId = (p) => p + Date.now().toString(36) + randomBytes(3).toString("hex");
export const clean = (v, max) => String(v ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, max);

const parse = (v) => (typeof v === "string" ? JSON.parse(v) : v);
export async function hvals(key) {
  const h = (await redis.hgetall(key)) || {};
  return Object.values(h).map(parse);
}

export async function ensureSeed() {
  if (await redis.set("seed:v2", "1", { nx: true })) {
    const m = {};
    for (const t of DEF_TIPS) m[t.id] = JSON.stringify(t);
    await redis.hset("consejos", m);
  }
}

export function isAdmin(req) {
  const pass = process.env.ADMIN_PASSWORD || "";
  const got = String(req.headers["x-admin-key"] || "");
  if (pass.length < 6 || !got) return false;
  const a = Buffer.from(pass), b = Buffer.from(got);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function noStore(res) {
  res.setHeader("Cache-Control", "no-store");
}

export function noDb(res) {
  return res.status(503).json({ error: "Base de datos no configurada" });
}
