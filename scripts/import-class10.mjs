import fs from "fs"; import path from "path"; import { fileURLToPath } from "url";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const env = {};
fs.readFileSync(path.join(root, ".env.local"), "utf8").split(/\r?\n/).forEach((l) => { const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/); if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, ""); });
const url = env.SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL, key = env.SUPABASE_SERVICE_ROLE_KEY;
const { createClient } = await import("@supabase/supabase-js");
const sb = createClient(url, key, { auth: { persistSession: false } });
const defs = JSON.parse(fs.readFileSync(path.join(root, "scripts/class10-defs.json"), "utf8"));
let n = 0;
for (const d of defs) {
  const { error } = await sb.from("online_test_defs").upsert(d, { onConflict: "slug" });
  if (error) { console.error("FAILED", d.slug, error.message); process.exit(1); }
  const { data: have } = await sb.from("online_test_settings").select("test_slug").eq("test_slug", d.slug).maybeSingle();
  if (!have) { const { error: e2 } = await sb.from("online_test_settings").insert({ test_slug: d.slug, is_open: false, updated_at: new Date().toISOString() }); if (e2) { console.error("SETTINGS", d.slug, e2.message); process.exit(1); } }
  n++;
}
console.log("done", n);
