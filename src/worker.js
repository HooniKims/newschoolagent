const ROOM_LIFETIME = 24 * 60 * 60 * 1000;
const MAX_VIEWERS = 400;
const HASH_PATTERN = /^#[1-9]\d*(?:\.[1-9]\d*(?:\.(?:p[1-9]\d*|result))?)?$/;
const ENDED = JSON.stringify({ type: "ended" });

function json(data, status = 200) {
  return Response.json(data, { status, headers: { "cache-control": "no-store" } });
}

function validHash(hash) {
  return typeof hash === "string" && hash.length <= 64 && HASH_PATTERN.test(hash);
}

function sameText(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let difference = 0;
  for (let i = 0; i < a.length; i++) difference |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return difference === 0;
}

function stateMessage(hash) {
  return JSON.stringify({ type: "state", hash });
}

function isUpgrade(request) {
  return request.headers.get("upgrade")?.toLowerCase() === "websocket";
}

async function createRoom(request, env) {
  const body = await request.json().catch(() => null);
  if (!env.HOST_PASSWORD || !sameText(body?.password, env.HOST_PASSWORD)) {
    return json({ ok: false, message: "비밀번호가 맞지 않습니다." }, 403);
  }
  if (!validHash(body.hash)) return json({ ok: false, message: "발표 위치가 올바르지 않습니다." }, 400);

  for (let i = 0; i < 20; i++) {
    const code = String(1000 + crypto.getRandomValues(new Uint32Array(1))[0] % 9000);
    const hostKey = crypto.randomUUID();
    const room = env.ROOMS.get(env.ROOMS.idFromName(code));
    const result = await room.fetch("https://room/init", {
      method: "POST",
      body: JSON.stringify({ hostKey, hash: body.hash }),
    });
    if (result.ok) return json({ code, hostKey });
    if (result.status !== 409) return json({ ok: false, message: "수업을 열지 못했습니다." }, 503);
  }
  return json({ ok: false, message: "수업 코드를 만들지 못했습니다. 다시 시도해 주세요." }, 503);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;
    if (!pathname.startsWith("/api/")) return env.ASSETS.fetch(request);

    if (pathname === "/api/class") {
      return request.method === "POST" ? createRoom(request, env) : json({ ok: false }, 405);
    }

    const match = /^\/api\/(class\/(\d{4})|live\/(\d{4})(\/state)?)$/.exec(pathname);
    if (!match) return json({ ok: false }, 404);
    if (request.method !== "GET") return json({ ok: false }, 405);

    const code = match[2] || match[3];
    const room = env.ROOMS.get(env.ROOMS.idFromName(code));
    if (match[2]) return room.fetch("https://room/exists");
    if (match[4]) return room.fetch("https://room/state");
    if (!isUpgrade(request)) return json({ ok: false }, 426);
    return room.fetch(new Request("https://room/ws" + url.search, request));
  },
};

export class Room {
  constructor(ctx) {
    this.ctx = ctx;
  }

  async fetch(request) {
    const url = new URL(request.url);
    const initial = url.pathname === "/init" ? await request.json() : null;
    return this.ctx.blockConcurrencyWhile(async () => {
      const state = await this.currentRoom();

      if (initial) {
        if (state) return json({ ok: false }, 409);
        const expiresAt = Date.now() + ROOM_LIFETIME;
        await this.ctx.storage.setAlarm(expiresAt);
        await this.ctx.storage.put("room", { ...initial, expiresAt, ended: false });
        return json({ ok: true });
      }

      if (!state) return json({ ok: false }, 404);
      if (url.pathname === "/ws") return this.connect(url, state);
      if (state.ended) return json({ ok: false }, 404);
      if (url.pathname === "/exists") return json({ ok: true });
      if (url.pathname === "/state") return json({ hash: state.hash });
      return json({ ok: false }, 404);
    });
  }

  connect(url, state) {
    const role = url.searchParams.get("role");
    if (role !== "host" && role !== "viewer") return json({ ok: false }, 400);
    if (role === "host" && !sameText(url.searchParams.get("key"), state.hostKey)) {
      return json({ ok: false }, 403);
    }
    if (!state.ended && role === "viewer" && this.ctx.getWebSockets("viewer").length >= MAX_VIEWERS) {
      return json({ ok: false, message: "참여 인원이 가득 찼습니다." }, 429);
    }

    const [client, server] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(server, [role]);
    if (role === "host") server.serializeAttachment(state.hostKey);
    if (state.ended) this.endSocket(server);
    else server.send(stateMessage(state.hash));
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(socket, message) {
    if (!this.ctx.getTags(socket).includes("host") || typeof message !== "string") return;

    let data;
    try {
      data = JSON.parse(message);
    } catch {
      return;
    }
    if (data?.type !== "end" && !(data?.type === "state" && validHash(data.hash))) return;

    await this.ctx.blockConcurrencyWhile(async () => {
      const state = await this.currentRoom();
      if (!state || state.ended || socket.deserializeAttachment() !== state.hostKey) return;

      if (data.type === "end") {
        // Keep the code reserved until expiry so a reconnect can receive the end event.
        await this.ctx.storage.put("room", { ...state, ended: true });
        for (const peer of this.ctx.getWebSockets()) this.endSocket(peer);
        return;
      }

      await this.ctx.storage.put("room", { ...state, hash: data.hash });
      for (const viewer of this.ctx.getWebSockets("viewer")) {
        try { viewer.send(stateMessage(data.hash)); } catch { /* Viewer disconnected. */ }
      }
    });
  }

  async currentRoom() {
    const state = await this.ctx.storage.get("room");
    if (state && state.expiresAt <= Date.now()) {
      await this.expire();
      return null;
    }
    return state;
  }

  webSocketClose(socket, code, reason) {
    if (socket.readyState !== WebSocket.CLOSING || code === 1006) return;
    if (code === 1005) socket.close();
    else socket.close(code, reason);
  }

  endSocket(socket) {
    try { socket.send(ENDED); } catch { /* Socket already closed. */ }
    try { socket.close(1000, "ended"); } catch { /* Socket already closed. */ }
  }

  async expire() {
    for (const socket of this.ctx.getWebSockets()) this.endSocket(socket);
    await this.ctx.storage.deleteAlarm();
    await this.ctx.storage.delete("room");
  }

  async alarm() {
    await this.ctx.blockConcurrencyWhile(async () => {
      await this.currentRoom();
    });
  }
}
