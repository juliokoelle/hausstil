// Every TCP connection of the capture browser goes through this local SOCKS5 proxy. Chrome hands it host
// names unresolved; the proxy resolves each one once, refuses internal addresses and ports other than 80 and
// 443, and connects to exactly the addresses it checked. Redirect hops, DNS rebinding, workers, popups and
// websockets all meet this check. Request routing in Playwright cannot promise that: it lets redirect hops
// and requests without a frame through without asking. WebRTC can still send UDP; only a network rule stops that.
import { connect, createServer, isIP } from "node:net";
import type { AddressInfo, LookupFunction, Socket } from "node:net";
import { InternalAddressError, publicAddresses } from "../safe-url.ts";

export type Egress = {
  server: string; // socks5://127.0.0.1:<port>, for the browser
  refused: string[]; // internal host:port the page tried to reach
  close(): Promise<void>;
};

/** The addresses a host:port may be reached at; throws to refuse it. */
type Check = (host: string, port: number) => Promise<string[]>;

// The address first, so an internal host on any port counts as an internal attempt.
async function publicTarget(host: string, port: number): Promise<string[]> {
  const addresses = await publicAddresses(host);
  if (port !== 80 && port !== 443) throw new Error("Only standard web ports are allowed.");
  return addresses;
}

// Hands the socket the checked addresses, so it connects to them and never asks DNS again.
function pinned(addresses: string[]): LookupFunction {
  return (_host, options, callback) => {
    if (options.all) callback(null, addresses.map((address) => ({ address, family: isIP(address) })));
    else callback(null, addresses[0], isIP(addresses[0]));
  };
}

// A SOCKS5 reply (RFC 1928): 0 succeeded, 2 not allowed. Browsers ignore the bound address.
const reply = (code: number) => Buffer.from([5, code, 0, 1, 0, 0, 0, 0, 0, 0]);

// Exactly n bytes from the socket; whatever follows stays buffered for the tunnel.
function read(socket: Socket, n: number): Promise<Buffer> {
  if (n === 0) return Promise.resolve(Buffer.alloc(0));
  return new Promise((resolve, reject) => {
    const take = () => {
      const chunk = socket.read(n) as Buffer | null;
      if (chunk === null) return;
      stop();
      if (chunk.length === n) resolve(chunk);
      else reject(new Error("The SOCKS message was cut short."));
    };
    const closed = () => {
      stop();
      reject(new Error("The connection closed."));
    };
    const stop = () => {
      socket.off("readable", take);
      socket.off("close", closed);
    };
    socket.on("readable", take);
    socket.on("close", closed);
    take();
  });
}

// The greeting without authentication, then a CONNECT request for an IPv4 address, a name or an IPv6 address.
async function handshake(client: Socket): Promise<{ host: string; port: number }> {
  const [version, methods] = await read(client, 2);
  if (version !== 5) throw new Error("Only SOCKS5 is spoken here.");
  await read(client, methods);
  client.write(Buffer.from([5, 0]));
  const [, command, , type] = await read(client, 4);
  if (command !== 1) throw new Error("Only CONNECT is allowed.");
  let host: string;
  if (type === 1) host = [...(await read(client, 4))].join(".");
  else if (type === 3) host = (await read(client, (await read(client, 1))[0])).toString("latin1");
  else if (type === 4) host = (await read(client, 16)).toString("hex").match(/.{4}/g)!.join(":");
  else throw new Error("Unknown address type.");
  return { host, port: (await read(client, 2)).readUInt16BE(0) };
}

export async function startEgress(check: Check = publicTarget): Promise<Egress> {
  const refused: string[] = [];
  const sockets = new Set<Socket>();
  const track = (socket: Socket) => {
    sockets.add(socket);
    socket.on("close", () => sockets.delete(socket));
  };

  const tunnel = async (client: Socket) => {
    const { host, port } = await handshake(client);
    let addresses: string[];
    try {
      addresses = await check(host, port);
    } catch (e) {
      if (e instanceof InternalAddressError) refused.push(`${host}:${port}`);
      client.end(reply(2));
      return;
    }
    const upstream = connect({ host, port, lookup: pinned(addresses) });
    track(upstream);
    upstream.on("error", () => client.destroy());
    upstream.on("close", () => client.destroy());
    client.on("close", () => upstream.destroy());
    upstream.on("connect", () => {
      client.write(reply(0));
      client.pipe(upstream);
      upstream.pipe(client);
    });
  };

  const server = createServer((client) => {
    track(client);
    client.on("error", () => client.destroy());
    tunnel(client).catch(() => client.destroy());
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  return {
    server: `socks5://127.0.0.1:${(server.address() as AddressInfo).port}`,
    refused,
    close: () =>
      new Promise((resolve) => {
        for (const socket of sockets) socket.destroy();
        server.close(() => resolve());
      }),
  };
}
