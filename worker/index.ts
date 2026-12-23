// Worker de Cloudflare: la web es estática y este código solo atiende /api/*.
//
//   /api/aircraft.json  los aviones que capta mi antena, con el formato de tar1090
//   /api/receiver.json  dónde está la antena, pero solo de forma aproximada
//   /api/estelas        sus últimos 10 minutos, para que la página no empiece vacía
//   /api/rank           rangos de Rocket League para RL Match Pulse, desde el servidor de la Pi
//   /api/hexdb/...      matrícula, ruta y aeropuertos de HexDB, que no deja leerse desde el navegador (sin CORS)
//
// Los datos salen de la Raspberry Pi por un túnel de Cloudflare que solo
// deja pasar aircraft.json (nunca receiver.json, que trae la posición
// exacta). Aquí se cachean 5 s, así que da igual cuánta gente mire la web:
// la Pi recibe como mucho una petición cada 5 s por centro de datos.
import { radar } from "../src/data/radar.ts";
import { normalize, publicFeed, trails, updateHistory, type History } from "./live.ts";

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  RADAR_ORIGIN?: string; // solo para pruebas en local
  ACCESS_ID?: string; // clave de Cloudflare Access: sin ella el túnel no deja entrar a nadie
  ACCESS_SECRET?: string;
}
type Ctx = { waitUntil(promise: Promise<unknown>): void };

const ORIGIN = "https://radar.roypara.com";
const PATH = "/adsbx/data/aircraft.json";
const HISTORY = "https://radar.internal/history";
const TTL = 5; // segundos

const edge = (globalThis as unknown as { caches?: { default: Cache } }).caches?.default;

const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      // Un fallo también se cachea 5 s, para no martillear una Pi caída.
      "cache-control": `public, s-maxage=${TTL}`, // para la caché del borde; al navegador le llega no-store (ver fresh)
    },
  });

// El historial vive en la caché del centro de datos (sin base de datos).
// shortcut: cada centro de datos tiene el suyo y dos peticiones a la vez
// pueden pisarse; basta para dibujar estelas, subir a Durable Objects si hiciera falta.
let memory: History = {};
async function readHistory(): Promise<History> {
  if (!edge) return memory;
  const hit = await edge.match(HISTORY);
  return hit ? ((await hit.json()) as History) : {};
}
function writeHistory(history: History, ctx: Ctx) {
  memory = history;
  ctx.waitUntil(edge?.put(HISTORY, new Response(JSON.stringify(history), { headers: { "cache-control": "max-age=900" } })) ?? Promise.resolve());
}

// Al servir desde su caché, Cloudflare reescribe max-age con el «Browser Cache
// TTL» de la zona (4 h): el navegador se quedaba con aviones viejos. Lo que
// sale hacia el navegador lleva siempre no-store; s-maxage solo vive en el borde.
function fresh(res: Response) {
  const out = new Response(res.body, res);
  out.headers.set("cache-control", "no-store");
  return out;
}

async function cached(request: Request, ctx: Ctx, make: () => Promise<Response>) {
  const hit = await edge?.match(request);
  if (hit) return fresh(hit);
  const res = await make();
  if (edge) ctx.waitUntil(edge.put(request, res.clone()));
  return fresh(res);
}

function fromPi(env: Env, path: string, timeout: number, headers: Record<string, string> = {}) {
  // La clave solo viaja a mi túnel, nunca a un origen de pruebas.
  const key = !env.RADAR_ORIGIN && env.ACCESS_ID && env.ACCESS_SECRET;
  return fetch((env.RADAR_ORIGIN ?? ORIGIN) + path, {
    redirect: "manual", // sin clave válida, Access manda a su página de entrada
    signal: AbortSignal.timeout(timeout),
    headers: key ? { ...headers, "cf-access-client-id": env.ACCESS_ID!, "cf-access-client-secret": env.ACCESS_SECRET! } : headers,
  });
}

// El servidor valida, cachea y limita por IP (carpeta server/ de Rocket-League-Live-Dashboard).
// Aquí solo se le pasa la consulta: el resto de rutas de la Pi no se alcanzan.
async function rank(request: Request, env: Env) {
  try {
    const ip = request.headers.get("cf-connecting-ip") ?? "";
    const res = await fromPi(env, "/rank" + new URL(request.url).search, 34000, { "x-client-ip": ip });
    // Cualquier otra cosa es del túnel o de Access, no del servidor.
    if ([200, 400, 404, 429, 502].includes(res.status) && res.headers.get("content-type")?.startsWith("application/json")) return fresh(res);
  } catch {
    // caído o demasiado lento
  }
  return fresh(reply({ error: "offline" }, 503));
}

async function aircraft(env: Env, ctx: Ctx) {
  let raw: unknown;
  try {
    const res = await fromPi(env, PATH, 4000);
    if (!res.ok) throw new Error(String(res.status));
    raw = await res.json();
  } catch {
    return reply({ error: "offline" }, 503);
  }
  const list = normalize(raw, radar.center, radar.range);
  writeHistory(updateHistory(await readHistory(), list, Date.now() / 1000), ctx);
  return reply(publicFeed(raw));
}

// HexDB dejó de mandar Access-Control-Allow-Origin: el navegador recibe la
// respuesta pero no puede leerla. Se pide desde aquí, solo las rutas que usa la
// web, y se cachea un día en el borde (un 404 o un fallo, una hora).
const HEXDB = /^\/api\/hexdb\/(aircraft|route\/iata|route\/icao|airport\/icao)\/([0-9a-z]{2,10})$/i;
async function hexdb(path: string) {
  try {
    const res = await fetch(`https://hexdb.io/api/v1/${path}`, { signal: AbortSignal.timeout(5000) });
    const ttl = res.ok ? 86400 : 3600;
    return new Response(res.ok ? await res.text() : JSON.stringify({ error: "not found" }), {
      status: res.ok ? 200 : 404,
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": `public, s-maxage=${ttl}` },
    });
  } catch {
    return new Response(JSON.stringify({ error: "offline" }), {
      status: 503,
      headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, s-maxage=60" },
    });
  }
}

export default {
  async fetch(request: Request, env: Env, ctx: Ctx): Promise<Response> {
    const { pathname } = new URL(request.url);
    if (!pathname.startsWith("/api/")) return env.ASSETS.fetch(request);
    if (request.method !== "GET" && request.method !== "HEAD") return reply({ error: "method" }, 405);

    if (pathname === "/api/aircraft.json") return cached(request, ctx, () => aircraft(env, ctx));
    // Como el receiver.json de tar1090, pero con el centro aproximado del radar.
    if (pathname === "/api/receiver.json") return fresh(reply({ lat: radar.center[0], lon: radar.center[1], refresh: TTL * 1000 }));
    if (pathname === "/api/estelas") {
      return cached(request, ctx, async () => reply({ tracks: trails(await readHistory(), Date.now() / 1000) }));
    }
    if (pathname === "/api/rank") return rank(request, env);
    const hex = HEXDB.exec(pathname);
    if (hex) {
      const path = `${hex[1]}/${hex[2].toUpperCase()}`; // sin la query y en mayúsculas: una sola entrada de caché por avión o vuelo
      return cached(new Request(new URL(`/api/hexdb/${path}`, request.url)), ctx, () => hexdb(path));
    }
    return reply({ error: "not found" }, 404);
  },
};
