import { ID_RE, json, readJson } from "../../lib/util.js";

// تسجيل التقدم: إتمام محور، نتيجة اختبار، الحصول على الشهادة
export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ error: "db_not_bound" }, 500);
  let b;
  try { b = await readJson(request); } catch { return json({ error: "bad_request" }, 400); }

  const id = String(b.id || "");
  if (!ID_RE.test(id)) return json({ error: "invalid" }, 400);
  const now = new Date().toISOString();
  let stmt;

  if (b.event === "axis") {
    const step = Number(b.step);
    if (![1, 2, 3].includes(step)) return json({ error: "invalid" }, 400);
    stmt = env.DB.prepare(
      `UPDATE participants SET max_step = MAX(max_step, ?2), last_seen_at = ?3 WHERE id = ?1`
    ).bind(id, step, now);
  } else if (b.event === "quiz") {
    const score = Number(b.score), total = Number(b.total);
    if (!Number.isInteger(score) || !Number.isInteger(total) || total < 1 || total > 20 || score < 0 || score > total) {
      return json({ error: "invalid" }, 400);
    }
    stmt = env.DB.prepare(
      `UPDATE participants SET
         quiz_attempts = quiz_attempts + 1,
         first_score = COALESCE(first_score, ?2),
         best_score = MAX(COALESCE(best_score, 0), ?2),
         quiz_total = ?3,
         max_step = MAX(max_step, 4),
         last_seen_at = ?4
       WHERE id = ?1`
    ).bind(id, score, total, now);
  } else if (b.event === "certificate") {
    stmt = env.DB.prepare(
      `UPDATE participants SET certificate_at = COALESCE(certificate_at, ?2), max_step = 5, last_seen_at = ?2 WHERE id = ?1`
    ).bind(id, now);
  } else {
    return json({ error: "invalid" }, 400);
  }

  const r = await stmt.run();
  return json({ ok: true, updated: r.meta?.changes ?? null });
}
