import { test } from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { connect, createServer } from "node:net";
import type { AddressInfo, Socket } from "node:net";
import { startEgress } from "./egress.ts";

// At least n bytes from the socket; it is paused again afterwards, so nothing is lost before the next read.
function bytes(socket: Socket, n: number): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    let got = Buffer.alloc(0);
    const onData = (chunk: Buffer) => {
      got = Buffer.concat([got, chunk]);
      if (got.length < n) return;
      socket.pause();
      socket.off("data", onData);
      socket.off("close", onClose);
      resolve(got);
    };
    const onClose = () => reject(new Error(`Closed after ${got.length} bytes.`));
    socket.on("data", onData);
    socket.on("close", onClose);
    socket.resume();
  });
}

// Ask for a tunnel the way Chrome does: no authentication, then CONNECT to a name or an address.
async function open(server: string, address: Buffer, port: number): Promise<{ code: number; socket: Socket }> {
  const socket = connect(Number(new URL(server).port), "127.0.0.1");
  await once(socket, "connect");
  socket.write(Buffer.from([5, 1, 0]));
  assert.deepEqual([...(await bytes(socket, 2))], [5, 0]);
  socket.write(Buffer.concat([Buffer.from([5, 1, 0]), address, Buffer.from([port >> 8, port & 255])]));
  return { code: (await bytes(socket, 10))[1], socket };
}

const named = (host: string) => Buffer.concat([Buffer.from([3, host.length]), Buffer.from(host)]);
const ipv4 = (ip: string) => Buffer.from([1, ...ip.split(".").map(Number)]);
const ipv6 = (last: number) => Buffer.from([4, ...Array<number>(15).fill(0), last]);

test("internal targets are refused and remembered, however the browser names them", async () => {
  const egress = await startEgress();
  try {
    const cases: [Buffer, number, string][] = [
      [ipv4("127.0.0.1"), 80, "127.0.0.1:80"],
      [ipv4("169.254.169.254"), 80, "169.254.169.254:80"],
      [ipv4("172.17.0.1"), 8000, "172.17.0.1:8000"], // the container host on another port
      [named("localhost"), 443, "localhost:443"],
      [named("172.17.0.1"), 443, "172.17.0.1:443"],
      [named("[::ffff:7f00:1]"), 443, "[::ffff:7f00:1]:443"],
      [ipv6(1), 443, "0000:0000:0000:0000:0000:0000:0000:0001:443"],
    ];
    for (const [address, port, seen] of cases) {
      const { code, socket } = await open(egress.server, address, port);
      socket.destroy();
      assert.equal(code, 2, seen);
      assert.ok(egress.refused.includes(seen), seen);
    }
  } finally {
    await egress.close();
  }
});

test("ports other than 80 and 443 are refused, without counting as an internal address", async () => {
  const egress = await startEgress();
  try {
    const { code, socket } = await open(egress.server, ipv4("8.8.8.8"), 8080);
    socket.destroy();
    assert.equal(code, 2);
    assert.deepEqual(egress.refused, []);
  } finally {
    await egress.close();
  }
});

test("an allowed target is tunnelled to exactly the checked address, and close() ends open tunnels", async () => {
  let peer: Socket | undefined;
  const echo = createServer((socket) => {
    peer = socket;
    socket.pipe(socket);
  });
  await new Promise<void>((resolve) => echo.listen(0, "127.0.0.1", resolve));
  const { port } = echo.address() as AddressInfo;
  const asked: string[] = [];
  // site.test never resolves in DNS: the tunnel only works because the proxy connects to what the check returned.
  const egress = await startEgress(async (host, p) => {
    asked.push(`${host}:${p}`);
    return ["127.0.0.1"];
  });
  try {
    const { code, socket } = await open(egress.server, named("site.test"), port);
    assert.equal(code, 0);
    socket.write("ping");
    assert.equal((await bytes(socket, 4)).toString(), "ping");
    assert.deepEqual(asked, [`site.test:${port}`]);
    const closed = once(socket, "close");
    await egress.close();
    await closed;
  } finally {
    await egress.close();
    peer?.destroy();
    await new Promise((resolve) => echo.close(resolve));
  }
});

test("anything that is not a SOCKS5 CONNECT is dropped", async () => {
  const egress = await startEgress();
  try {
    const http = connect(Number(new URL(egress.server).port), "127.0.0.1");
    await once(http, "connect");
    http.write("GET http://169.254.169.254/ HTTP/1.1\r\n\r\n");
    await once(http, "close");
    assert.deepEqual(egress.refused, []);
  } finally {
    await egress.close();
  }
});
