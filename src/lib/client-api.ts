// POST from the browser. Without access, the person is sent to the access page and comes back after.
export async function postJson(url: string, body: unknown): Promise<Response> {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  if (res.status === 401) {
    window.location.href = `/access?next=${encodeURIComponent(window.location.pathname + window.location.search)}`;
  }
  return res;
}
