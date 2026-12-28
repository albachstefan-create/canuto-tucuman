export async function onRequestGet({ env }) {
  const kv = env.CANUTO_CLICKS;
  if (!kv) {
    return Response.json({ clicks: {}, mode: "local" });
  }
  const raw = await kv.get("counts", "json");
  return Response.json({ clicks: raw || {}, mode: "global" }, {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function onRequestPost({ request, env }) {
  const kv = env.CANUTO_CLICKS;
  if (!kv) {
    return Response.json({ ok: false, mode: "local" });
  }
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }
  const id = String(body?.id || "").slice(0, 160);
  if (!id) {
    return Response.json({ ok: false }, { status: 400 });
  }

  const counts = (await kv.get("counts", "json")) || {};
  counts[id] = (Number(counts[id]) || 0) + 1;
  await kv.put("counts", JSON.stringify(counts));
  return Response.json({ ok: true, id, count: counts[id] });
}
