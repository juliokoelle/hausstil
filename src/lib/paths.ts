// Every file inherit reads or writes is built from a hostname and a file name. Both pass here:
// a hostname must look like one ("..", "a/b" and empty names are refused), and a joined path
// must stay inside its folder, so no input can reach a file outside data/.
import path from "node:path";

const HOST = /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9-]{2,63}$/;

export function validHost(host: string): boolean {
  return HOST.test(host);
}

/** base + parts, or an error if the result would leave base. */
export function within(base: string, ...parts: string[]): string {
  const root = path.resolve(base);
  const full = path.resolve(root, ...parts);
  if (full !== root && !full.startsWith(root + path.sep)) throw new Error("Path leaves its folder");
  return full;
}

/** The folder for one host under base, after checking the host. */
export function hostDir(base: string, host: string): string {
  if (!validHost(host)) throw new Error(`Not a valid host: ${JSON.stringify(host).slice(0, 80)}`);
  return within(base, host);
}
