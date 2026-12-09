import { GOVS, ID_RE, json, clean, readJson } from "../../lib/util.js";

// تسجيل مشارك جديد عند شاشة الدخول
export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ error: "db_not_bound" }, 500);
  let b;
  try { b = await readJson(request); } catch { return json({ error: "bad_request" }, 400); }

  const id = String(b.id || "");
  const name = clean(b.name, 80);
  const doctor = clean(b.doctor, 80);
  const gov = clean(b.governorate, 30);

  if (!ID_RE.test(id) || name.length < 2 || doctor.length < 2 || !GOVS.includes(gov) || b.consent !== true) {
    return json({ error: "invalid" }, 400);
  }

  const now = new Date().toISOString();
  await env.DB.prepare(
    `INSERT OR IGNORE INTO participants (id, name, doctor, governorate, consent_at, started_at, last_seen_at, user_agent)
     VALUES (?1, ?2, ?3, ?4, ?5, ?5, ?5, ?6)`
  ).bind(id, name, doctor, gov, now, clean(request.headers.get("user-agent"), 200)).run();

  return json({ ok: true });
}
