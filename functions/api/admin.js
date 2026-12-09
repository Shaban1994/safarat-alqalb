import { json } from "../../lib/util.js";

function same(a, b) {
  const x = new TextEncoder().encode(a), y = new TextEncoder().encode(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < Math.max(x.length, y.length); i++) diff |= (x[i] || 0) ^ (y[i] || 0);
  return diff === 0;
}

// عرض البيانات للإدارة فقط (كلمة السر في متغير ADMIN_PASSWORD)
export async function onRequestGet({ request, env }) {
  if (!env.ADMIN_PASSWORD) return json({ error: "admin_password_not_set" }, 500);
  if (!env.DB) return json({ error: "db_not_bound" }, 500);
  const pw = request.headers.get("x-admin-password") || "";
  if (!same(pw, env.ADMIN_PASSWORD)) {
    await new Promise((r) => setTimeout(r, 800));
    return json({ error: "unauthorized" }, 401);
  }
  const { results } = await env.DB.prepare(
    `SELECT id, name, doctor, governorate, started_at, last_seen_at, max_step,
            quiz_attempts, first_score, best_score, quiz_total, certificate_at
     FROM participants ORDER BY started_at DESC LIMIT 20000`
  ).all();
  return json({ rows: results });
}
