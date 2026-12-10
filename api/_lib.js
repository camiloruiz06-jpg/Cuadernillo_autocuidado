import { Redis } from "@upstash/redis";
import { timingSafeEqual, randomBytes } from "node:crypto";

// Acepta los nombres de Vercel/Upstash, también con prefijo (p. ej. STORAGE_KV_REST_API_URL).
const findEnv = (suffixes) => {
  for (const sfx of suffixes) {
    if (process.env[sfx]) return process.env[sfx];
    const k = Object.keys(process.env).find((n) => n.endsWith("_" + sfx) && process.env[n]);
    if (k) return process.env[k];
  }
};
const url = findEnv(["KV_REST_API_URL", "UPSTASH_REDIS_REST_URL"]);
const token = findEnv(["KV_REST_API_TOKEN", "UPSTASH_REDIS_REST_TOKEN"]);
export const redis = url && token ? new Redis({ url, token }) : null;

export const CATS = ["Cuerpo", "Mente", "Emociones", "Relaciones", "Descanso"];

export const DEF_TIPS = [
  ["Cuerpo", "Agua, agua y más agua", "Con el calor de La Arenosa, carga tu botella y toma antes de tener sed."],
  ["Cuerpo", "Camina con la brisa", "Sal al atardecer por el Gran Malecón o por tu barrio, cuando baja el sol y entra la brisa."],
  ["Cuerpo", "Come fruta de aquí", "Mango, guayaba, patilla o corozo: la fruta de temporada alimenta y refresca."],
  ["Cuerpo", "Protégete del sol", "Entre las 10 y las 3 el sol pica duro: gorra, bloqueador y sombrita siempre que puedas."],
  ["Cuerpo", "Estírate al despertar", "Antes de salir de la cama, estira brazos, cuello y espalda dos minutos. El cuerpo lo agradece todo el día."],
  ["Mente", "Una cosa a la vez", "Elige la tarea más importante del día y termínala antes de abrir otra."],
  ["Mente", "Pausa de pantallas", "Una hora antes de dormir, deja el celular lejos de la cama."],
  ["Mente", "Escribe tres gracias", "Anota tres cosas buenas del día, aunque sean pequeñas. Entrena la mirada."],
  ["Mente", "El tinto, sin afán", "Tómate el tinto sentado, sin celular, mirando la calle. Cinco minutos de calma también cuentan."],
  ["Mente", "Aprende algo nuevo", "Una receta de la abuela, unos pasos de cumbia o una palabra en otro idioma. Aprender despierta la cabeza."],
  ["Emociones", "Nombra lo que sientes", "Decir “estoy triste” o “estoy cansado” le baja volumen a la emoción."],
  ["Emociones", "Baila lo que sientes", "Pon una cumbia o una champeta y suéltate cinco minutos. Moverte cambia el ánimo."],
  ["Emociones", "Llorar también es valiente", "Si necesitas llorar, hazlo. Sacar lo que pesa es una forma de cuidarte, no de ser débil."],
  ["Emociones", "Ríete un rato", "Busca al amigo más mamagallista o un video que te haga reír. La risa afloja el estrés."],
  ["Emociones", "Pide ayuda a tiempo", "Si la tristeza o la ansiedad no se van, habla con alguien de confianza o con un profesional. Pedir ayuda es de valientes."],
  ["Relaciones", "Di que no sin culpa", "Poner límites es una forma de respetarte a ti y a los demás."],
  ["Relaciones", "Siéntate en la terraza", "Saca la silla a la terraza y conversa con tu familia o tus vecinos, sin celular."],
  ["Relaciones", "Llama a tu gente", "Un mensaje de voz a la abuela o a ese amigo que no ves hace rato puede alegrarles el día a los dos."],
  ["Relaciones", "Haz un favor sin esperar nada", "Ayudar a un vecino o a alguien de tu comunidad también te llena a ti. Así se cuida la gente bonita."],
  ["Relaciones", "Aléjate de lo que te apaga", "Si una relación te hace sentir menos, toma distancia. Rodéate de quienes te suben el ánimo."],
  ["Descanso", "Duerme a la misma hora", "Un horario estable le enseña a tu cuerpo cuándo apagarse."],
  ["Descanso", "Haz nada, a propósito", "Diez minutos en la hamaca sin producir nada. Descansar no se gana: se necesita."],
  ["Descanso", "Refresca tu cuarto", "Abre la ventana cuando entre la brisa, usa ropa de cama fresca y apaga las luces fuertes antes de dormir."],
  ["Descanso", "Una siesta corta", "Si el calor de la tarde te tumba, una siesta de 20 minutos recarga sin quitarte el sueño de la noche."],
  ["Descanso", "Un día sin afanes", "Regálate un domingo lento: playa en Puerto Colombia, río o simplemente casa, sin agenda."],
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
  if (await redis.set("seed:v3", "1", { nx: true })) {
    const m = {};
    for (const t of DEF_TIPS) m[t.id] = JSON.stringify(t);
    await redis.hset("consejos", m);
  }
}

export function isAdmin(req) {
  const pass = (process.env.ADMIN_PASSWORD || "").trim();
  const got = String(req.headers["x-admin-key"] || "").trim();
  if (pass.length < 4 || !got) return false;
  const a = Buffer.from(pass), b = Buffer.from(got);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function noStore(res) {
  res.setHeader("Cache-Control", "no-store");
}

export function noDb(res) {
  return res.status(503).json({ error: "Falta conectar la base de datos (Upstash for Redis) en Vercel." });
}
