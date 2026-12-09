import { Redis } from "@upstash/redis";
import { timingSafeEqual, randomBytes } from "node:crypto";

const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
export const redis = url && token ? new Redis({ url, token }) : null;

export const CATS = ["Cuerpo", "Mente", "Emociones", "Relaciones", "Descanso"];

const DEF_TIPS = [
  ["Cuerpo", "Bebe agua al despertar", "Antes del café o el celular, un vaso de agua. Tu cuerpo pasó horas sin hidratarse."],
  ["Cuerpo", "Muévete 20 minutos", "Camina, baila o estírate. No tiene que ser ejercicio intenso para que te cambie el día."],
  ["Cuerpo", "Come con calma", "Siéntate, deja la pantalla y saborea. Comer despacio también es cuidarse."],
  ["Mente", "Una cosa a la vez", "Elige la tarea más importante del día y termínala antes de abrir otra."],
  ["Mente", "Pausa de pantallas", "Una hora antes de dormir, deja el celular lejos de la cama."],
  ["Mente", "Escribe tres gracias", "Anota tres cosas buenas del día, aunque sean pequeñas. Entrena la mirada."],
  ["Emociones", "Nombra lo que sientes", "Decir “estoy triste” o “estoy cansado” le baja volumen a la emoción."],
  ["Emociones", "Habla contigo con ternura", "Si no se lo dirías a un amigo, tampoco te lo digas a ti."],
  ["Relaciones", "Di que no sin culpa", "Poner límites es una forma de respetarte a ti y a los demás."],
  ["Relaciones", "Llama a alguien que quieres", "Diez minutos de conversación real pueden sostenerte toda la semana."],
  ["Descanso", "Duerme a la misma hora", "Un horario estable le enseña a tu cuerpo cuándo apagarse."],
  ["Descanso", "Haz nada, a propósito", "Diez minutos sin producir nada. Descansar no se gana: se necesita."],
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
  if (await redis.set("seeded", "1", { nx: true })) {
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
