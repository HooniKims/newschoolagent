import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { on, once } from "node:events";
import { mkdir, mkdtemp, rm } from "node:fs/promises";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const project = fileURLToPath(new URL("../", import.meta.url));
const timeout = () => AbortSignal.timeout(5000);
const state = hash => ({ type: "state", hash });

async function startWorker(t, password) {
  const stateRoot = join(project, ".wrangler");
  await mkdir(stateRoot, { recursive: true });
  const directory = await mkdtemp(join(stateRoot, "live-test-"));
  const useProcessGroup = process.platform !== "win32";
  let worker;
  let closed;

  t.after(async () => {
    try {
      if (worker?.pid && (useProcessGroup || (worker.exitCode === null && worker.signalCode === null))) {
        const stop = signal => {
          if (!useProcessGroup) return worker.kill(signal);
          try {
            process.kill(-worker.pid, signal);
          } catch (error) {
            if (error.code !== "ESRCH") throw error;
          }
        };
        stop("SIGTERM");
        const exited = await Promise.race([closed.then(() => true), delay(3000, false, { ref: false })]);
        if (!exited) stop("SIGKILL");
      }
      await closed;
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  worker = spawn(process.execPath, [
    join(project, "node_modules/wrangler/bin/wrangler.js"), "dev", "--local", "--ip", "127.0.0.1",
    "--port", "0", "--inspector-port", "0", "--persist-to", directory, "--var", "HOST_PASSWORD:" + password,
  ], {
    cwd: project,
    detached: useProcessGroup,
    env: { ...process.env, CI: "true", NO_COLOR: "1", WRANGLER_SEND_METRICS: "false" },
    stdio: ["ignore", "pipe", "pipe"],
  });

  // Use close so cleanup waits for Wrangler and its inherited pipes.
  closed = new Promise(resolve => worker.once("close", resolve));
  return new Promise((resolve, reject) => {
    let output = "";
    const timer = setTimeout(() => reject(new Error("Wrangler 시작 시간 초과\n" + output)), 20000);
    const collect = chunk => {
      output = (output + chunk.toString()).slice(-16000);
      const address = /Ready on (http:\/\/127\.0\.0\.1:\d+)/.exec(output)?.[1];
      if (address) {
        clearTimeout(timer);
        resolve(address);
      }
    };
    worker.stdout.on("data", collect);
    worker.stderr.on("data", collect);
    worker.once("error", error => {
      clearTimeout(timer);
      reject(error);
    });
    closed.then(code => {
      clearTimeout(timer);
      reject(new Error("Wrangler 종료 (" + (code ?? worker.exitCode) + ")\n" + output));
    });
  });
}

async function request(base, path, payload) {
  const options = { signal: timeout() };
  if (payload) {
    options.method = "POST";
    options.headers = { "content-type": "application/json" };
    options.body = JSON.stringify(payload);
  }

  const response = await fetch(base + path, options);
  return { status: response.status, body: await response.json() };
}

async function connect(t, base, path, expected = "open") {
  const socket = new WebSocket(base.replace(/^http:/, "ws:") + path);
  const events = new AbortController();
  const messages = on(socket, "message", { signal: events.signal });
  t.after(() => {
    events.abort();
    socket.close();
  });
  const waitFor = async event => {
    try {
      return await once(socket, event, { signal: timeout() });
    } catch (cause) {
      throw new Error("WebSocket " + event + " 이벤트 시간 초과 (" + path.split("?")[0] + ")", { cause });
    }
  };
  await waitFor(expected);
  return {
    send: data => socket.send(JSON.stringify(data)),
    close: () => socket.close(1000),
    closed: () => waitFor("close"),
    async read(label = "상태") {
      const signal = timeout();
      const expired = () => events.abort(new Error("WebSocket " + label + " 수신 시간 초과"));
      signal.addEventListener("abort", expired, { once: true });
      try {
        const { value: [event] } = await messages.next();
        return JSON.parse(event.data);
      } finally {
        signal.removeEventListener("abort", expired);
      }
    },
  };
}

test("로컬 실시간 수업의 인증, 방 분리, 재접속, 종료를 검증한다", { timeout: 45000 }, async t => {
  const password = randomUUID();
  const base = await startWorker(t, password);
  const create = (hash, credential = password) => request(base, "/api/class", { password: credential, hash });

  assert.equal((await create("#1", "wrong-password")).status, 403);
  assert.equal((await create("invalid")).status, 400);
  const initial = ["#1.1.p1", "#9.2.result"];
  const rooms = await Promise.all(initial.map(async hash => {
    const result = await create(hash);
    assert.equal(result.status, 200);
    assert.match(result.body.code, /^\d{4}$/);
    assert.ok(result.body.hostKey);
    return result.body;
  }));
  const [first, second] = rooms;
  assert.notEqual(first.code, second.code);
  const path = room => "/api/live/" + room.code;
  const checkRoom = room => request(base, "/api/class/" + room.code);
  const lookup = room => request(base, path(room) + "/state");
  const hostUrl = (room, key = room.hostKey) => path(room) + "?role=host&key=" + encodeURIComponent(key);
  const viewerUrl = room => path(room) + "?role=viewer";

  assert.deepEqual(await checkRoom(first), { status: 200, body: { ok: true } });
  assert.deepEqual(await lookup(first), { status: 200, body: { hash: initial[0] } });
  await connect(t, base, hostUrl(first, second.hostKey), "error");
  await connect(t, base, hostUrl(first, ""), "error");

  const host = await connect(t, base, hostUrl(first));
  const viewer = await connect(t, base, viewerUrl(first));
  const otherHost = await connect(t, base, hostUrl(second));
  const otherViewer = await connect(t, base, viewerUrl(second));
  assert.deepEqual(await host.read("첫 수업 강사 초기 상태"), state(initial[0]));
  assert.deepEqual(await viewer.read("첫 수업 참가자 초기 상태"), state(initial[0]));
  assert.deepEqual(await otherHost.read("둘째 수업 강사 초기 상태"), state(initial[1]));
  assert.deepEqual(await otherViewer.read("둘째 수업 참가자 초기 상태"), state(initial[1]));

  const revised = "#11.4.p1";
  viewer.send(state("#20"));
  viewer.send({ type: "end" });
  host.send(state(revised));
  assert.deepEqual(await viewer.read("첫 수업 상태 변경"), state(revised));
  assert.deepEqual(await lookup(first), { status: 200, body: { hash: revised } });
  assert.deepEqual(await lookup(second), { status: 200, body: { hash: initial[1] } });
  otherHost.send(state("#9.3.result"));
  assert.deepEqual(await otherViewer.read("둘째 수업 상태 변경"), state("#9.3.result"));

  const disconnected = viewer.closed();
  viewer.close();
  assert.equal((await disconnected)[0].code, 1000);

  const returning = await connect(t, base, viewerUrl(first));
  assert.deepEqual(await returning.read("참가자 재접속 초기 상태"), state(revised));
  host.send({ type: "end" });
  const [hostEnd, viewerEnd] = await Promise.all([host.read("강사 종료"), returning.read("참가자 종료")]);
  assert.deepEqual(hostEnd, { type: "ended" });
  assert.deepEqual(viewerEnd, { type: "ended" });
  assert.deepEqual(await checkRoom(first), { status: 404, body: { ok: false } });
  assert.deepEqual(await lookup(first), { status: 404, body: { ok: false } });
  const late = await connect(t, base, viewerUrl(first));
  assert.deepEqual(await late.read("종료 후 입장"), { type: "ended" });

  assert.deepEqual(await checkRoom(second), { status: 200, body: { ok: true } });
  otherHost.send(state("#10.1"));
  assert.deepEqual(await otherViewer.read("첫 수업 종료 후 둘째 수업 상태"), state("#10.1"));
});
