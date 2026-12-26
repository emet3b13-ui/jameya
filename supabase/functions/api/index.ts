// جمعية تك — دالة السيرفر
// كل تغيير في الجمعية بيمر من هنا: بنتأكد مين اللي بيسأل ودوره إيه،
// وبعدين بنشغّل نفس محرك الأفعال اللي في المتصفح على نسخة الجمعية في قاعدة البيانات.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { ENGINE } from "./engine.mjs";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json" } });

const SUPABASE_URL = Deno.env.get("SUPABASE_URL") || Deno.env.get("SB_URL") || "";
const ANON = Deno.env.get("SUPABASE_ANON_KEY") || Deno.env.get("SB_PUBLISHABLE_KEY") || Deno.env.get("SUPABASE_PUBLISHABLE_KEY") || "";
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || Deno.env.get("SB_SECRET_KEY") || Deno.env.get("SUPABASE_SECRET_KEY") || "";

const admin = createClient(SUPABASE_URL, SERVICE, { auth: { persistSession: false } });

function code6() {
  const a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 6; i++) s += a[Math.floor(Math.random() * a.length)];
  return s;
}
function token24() {
  const b = new Uint8Array(18);
  crypto.getRandomValues(b);
  return Array.from(b).map((x) => x.toString(16).padStart(2, "0")).join("");
}

async function currentUser(req: Request) {
  const auth = req.headers.get("Authorization") || "";
  if (!auth.startsWith("Bearer ")) return null;
  const client = createClient(SUPABASE_URL, ANON, {
    global: { headers: { Authorization: auth } },
    auth: { persistSession: false },
  });
  const { data, error } = await client.auth.getUser();
  if (error || !data?.user) return null;
  return data.user;
}

async function loadSettings() {
  const { data } = await admin.from("app_settings").select("admin_email,features,role_perms").eq("id", 1).maybeSingle();
  return {
    adminEmail: String(data?.admin_email || "").toLowerCase(),
    features: (data?.features as any) || {},
    rolePerms: (data?.role_perms as any) || {},
  };
}
/* أدمن التطبيق: بيتسجل أول مرة بيدخل، والمقارنة بين إيميل الحساب المسجل
   والإيميل اللي في جدول الإعدادات — الجدولين مقفولين على المتصفح تمامًا. */
async function ensureAppAdmin(user: any) {
  const settings = await loadSettings();
  const email = String(user?.email || "").toLowerCase();
  if (!settings.adminEmail || email !== settings.adminEmail) return false;
  const { data } = await admin.from("app_admins").select("user_id").eq("user_id", user.id).maybeSingle();
  if (!data) await admin.from("app_admins").insert({ user_id: user.id, email });
  return true;
}
async function isAppAdmin(userId: string) {
  const { data } = await admin.from("app_admins").select("user_id").eq("user_id", userId).maybeSingle();
  return !!data;
}

async function getProfile(userId: string) {
  const { data } = await admin.from("profiles").select("name,phone,instapay").eq("id", userId).maybeSingle();
  return data || { name: "", phone: "", instapay: "" };
}

async function myMemberId(circleId: string, userId: string) {
  const { data } = await admin
    .from("circle_members")
    .select("member_id")
    .eq("circle_id", circleId)
    .eq("user_id", userId)
    .maybeSingle();
  return data?.member_id || null;
}

/* ===== إيصالات الدفع =====
   الصورة بتترفع على bucket خاص (receipts) بالـservice role بس، ومفيش أي صلاحية
   للمتصفح عليه. القراءة بتمر على الدالة اللي بتتأكد مين له حق يشوف الإيصال،
   وبترجع لينك موقّع قصير الأجل. */
const BUCKET = "receipts";
function dataUrlToBytes(s: string) {
  const m = /^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=\s]+)$/.exec(String(s || ""));
  if (!m) return null;
  let bin = "";
  try { bin = atob(m[2].replace(/\s/g, "")); } catch { return null; }
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const ext = m[1] === "png" ? "png" : m[1] === "webp" ? "webp" : "jpg";
  return { bytes, mime: "image/" + (ext === "jpg" ? "jpeg" : ext), ext };
}
async function uploadProof(circleId: string, key: string, dataUrl: string) {
  const d = dataUrlToBytes(dataUrl);
  if (!d) return { error: "الصورة مش مقروءة" } as any;
  if (!d.bytes.length) return { error: "الصورة فاضية" } as any;
  if (d.bytes.length > 400 * 1024) return { error: "الصورة كبيرة — جرب صورة أصغر" } as any;
  const safe = String(key || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 48) || crypto.randomUUID();
  const path = circleId + "/" + safe + "." + d.ext;
  const { error } = await admin.storage.from(BUCKET).upload(path, d.bytes, { contentType: d.mime, upsert: true });
  if (error) return { error: "الصورة ماترفعتش" } as any;
  return { path } as any;
}
function isCircleAdmin(doc: any, mid: string) {
  return doc && (doc.adminId === mid || (doc.admins || []).some((a: any) => a.mid === mid));
}

async function loadCircle(circleId: string) {
  const { data } = await admin.from("circles").select("id,owner_id,doc,version,status,name").eq("id", circleId).maybeSingle();
  return data;
}

async function ensureInvite(circleId: string, userId: string) {
  const { data } = await admin.from("invites").select("token").eq("circle_id", circleId).eq("revoked", false).limit(1);
  if (data && data.length) return data[0].token as string;
  const token = token24();
  await admin.from("invites").insert({ circle_id: circleId, token, created_by: userId });
  return token;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return json({ error: "POST only" }, 405);

  let body: any;
  try { body = await req.json(); } catch { return json({ error: "JSON مش مقروء" }, 400); }
  const action = String(body.action || "");
  const user = await currentUser(req);

  // ---------- معاينة دعوة (من غير تسجيل دخول) ----------
  if (action === "invite_preview") {
    const token = String(body.token || "");
    if (!token) return json({ ok: false, code: "not_found", error: "اللينك مش كامل" });
    const { data: inv } = await admin.from("invites").select("circle_id,revoked").eq("token", token).maybeSingle();
    if (!inv) return json({ ok: false, code: "not_found", error: "الدعوة مش موجودة" });
    if (inv.revoked) return json({ ok: false, code: "revoked", error: "الدعوة اتقفلت" });
    const c = await loadCircle(inv.circle_id);
    if (!c) return json({ ok: false, code: "circle_missing", error: "الجمعية مش موجودة" });
    const doc = c.doc as any;
    const adminName = (doc.members || []).find((m: any) => m.id === doc.adminId)?.name || "";
    const active = (doc.members || []).filter((m: any) => m.status !== "left").length;
    /* المستهدف = اللي الأمين خطط له، والمتوقع على أساسه مش على عدد اللي انضموا بس */
    const target = Math.max(Number(doc.membersCount) || 0, active);
    return json({
      ok: true, circleId: c.id, name: doc.name, installment: doc.installment,
      members: active, target,
      payout: (Number(doc.installment) || 0) * Math.max(target - 1, 0),
      payoutNow: (Number(doc.installment) || 0) * Math.max(active - 1, 0),
      adminName, status: doc.status,
    });
  }

  if (!user) return json({ error: "لازم تسجل دخول الأول" }, 401);

  // ---------- حفظ البروفايل ----------
  if (action === "profile_save") {
    const row = {
      id: user.id,
      name: String(body.name || "").slice(0, 60),
      phone: String(body.phone || "").slice(0, 24),
      instapay: String(body.instapay || "").slice(0, 60),
    };
    const { error } = await admin.from("profiles").upsert(row);
    if (error) return json({ error: "البروفايل ماتحفظش" }, 500);
    return json({ ok: true, profile: row });
  }

  // ---------- كل البيانات بتاعتي ----------
  if (action === "my_state") {
    const appAdmin = await ensureAppAdmin(user);
    const settings = await loadSettings();
    const profile = await getProfile(user.id);
    const { data: mem } = await admin.from("circle_members").select("circle_id,member_id,role").eq("user_id", user.id);
    const ids = (mem || []).map((m: any) => m.circle_id);
    let circles: any[] = [];
    if (ids.length) {
      const { data: rows } = await admin.from("circles").select("id,doc,version,status,name,owner_id").in("id", ids);
      for (const r of rows || []) {
        const mid = (mem || []).find((m: any) => m.circle_id === r.id)?.member_id || null;
        let inviteToken: string | null = null;
        try {
          if (mid && ENGINE.permsOf(r.doc, mid).members) inviteToken = await ensureInvite(r.id, user.id);
        } catch (e) { inviteToken = null; }
        /* الخصوصية بتتطبق هنا قبل ما البيانات تسيب السيرفر، مش في الشاشة */
        let safeDoc = r.doc;
        try { if (mid) safeDoc = ENGINE.redactForRole(r.doc, mid); } catch (e) { safeDoc = r.doc; }
        circles.push({
          id: r.id, doc: safeDoc, version: r.version, status: r.status,
          memberId: mid, owner: r.owner_id === user.id, inviteToken,
        });
      }
    }
    const { data: reqs } = await admin.from("join_requests").select("id,circle_id,status,name").eq("user_id", user.id).eq("status", "pending");
    return json({ ok: true, profile, circles, myRequests: reqs || [], app: {
      admin: appAdmin, features: settings.features, rolePerms: settings.rolePerms,
    } });
  }

  // ---------- بصمة سريعة: نسخة كل جمعية عندي (للمزامنة القريبة) ----------
  if (action === "versions") {
    const { data: mem } = await admin.from("circle_members").select("circle_id").eq("user_id", user.id);
    const ids = (mem || []).map((m: any) => m.circle_id);
    if (!ids.length) return json({ ok: true, versions: [] });
    const { data: rows } = await admin.from("circles").select("id,version").in("id", ids);
    return json({ ok: true, versions: rows || [] });
  }

  // ---------- إنشاء جمعية ----------
  if (action === "circle_create") {
    const settings0 = await loadSettings();
    if (settings0.features && settings0.features.create_circle === false) return json({ error: "إنشاء الجمعيات مقفول من إدارة التطبيق" }, 403);
    const profile = await getProfile(user.id);
    const meMember = {
      id: "mem-" + String(user.id).replace(/-/g, "").slice(0, 10),
      name: profile.name || String(body.name || "").slice(0, 60) || "أنا",
      phone: profile.phone || "", instapay: profile.instapay || "",
      kind: (profile.instapay || "").includes("@") ? "ipa" : "phone",
      role: "admin", position: 1, status: "active", lateness: 0, credit: 0,
      joinedAt: new Date().toISOString().slice(0, 10), userId: user.id,
    };
    const circleId = crypto.randomUUID();
    const doc = ENGINE.newCircleDoc(meMember, {
      id: circleId,
      name: String(body.name || "").slice(0, 60) || "جمعية جديدة",
      installment: Number(body.installment) || 0,
      membersCount: Number(body.membersCount) || 3,
      dueDay: Number(body.dueDay) || 25,
      orderMode: body.orderMode === "draw" ? "draw" : "manual",
      inviteCode: code6(),
    });
    const { error } = await admin.from("circles").insert({
      id: circleId, owner_id: user.id, name: doc.name, installment: doc.installment,
      due_day: doc.dueDay, status: doc.status, invite_code: doc.inviteCode, doc, version: 1,
    });
    if (error) return json({ error: "الجمعية ماتعملتش" }, 500);
    await admin.from("circle_members").insert({ circle_id: circleId, member_id: meMember.id, user_id: user.id, role: "owner" });
    const token = await ensureInvite(circleId, user.id);
    return json({ ok: true, circleId, doc, memberId: meMember.id, inviteToken: token, version: 1 });
  }

  // ---------- استيراد جمعيات الجهاز ----------
  if (action === "circle_import") {
    const docs = Array.isArray(body.docs) ? body.docs : [];
    const meId = String(body.meId || "");
    const out: any[] = [];
    for (const raw of docs.slice(0, 50)) {
      if (!raw || !Array.isArray(raw.members) || !raw.members.length) continue;
      const circleId = crypto.randomUUID();
      const doc = JSON.parse(JSON.stringify(raw));
      doc.id = circleId;
      try { ENGINE.migrateCircle(doc); } catch { /* تجاهل */ }
      if (!doc.adminId) doc.adminId = meId || doc.members[0].id;
      const myId = meId && doc.members.some((m: any) => m.id === meId) ? meId : doc.adminId;
      doc.inviteCode = code6();
      const { error } = await admin.from("circles").insert({
        id: circleId, owner_id: user.id, name: doc.name || "جمعية", installment: Number(doc.installment) || 0,
        due_day: Number(doc.dueDay) || 25, status: doc.status || "draft", invite_code: doc.inviteCode, doc, version: 1,
      });
      if (error) continue;
      await admin.from("circle_members").insert({ circle_id: circleId, member_id: myId, user_id: user.id, role: doc.adminId === myId ? "owner" : "member" });
      await ensureInvite(circleId, user.id);
      out.push({ localId: raw.id, circleId });
    }
    return json({ ok: true, imported: out.length, map: out });
  }

  // ---------- دعوة: انضمام ----------
  if (action === "invite_join") {
    const token = String(body.token || "");
    const { data: inv } = await admin.from("invites").select("id,circle_id,revoked").eq("token", token).maybeSingle();
    if (!inv || inv.revoked) return json({ error: "الدعوة مش صالحة" }, 404);
    const c = await loadCircle(inv.circle_id);
    if (!c) return json({ error: "الجمعية مش موجودة" }, 404);
    const existing = await myMemberId(c.id, user.id);
    if (existing) return json({ ok: true, already: true, circleId: c.id });

    const { data: pending } = await admin.from("join_requests").select("id").eq("circle_id", c.id).eq("user_id", user.id).eq("status", "pending").maybeSingle();
    if (pending) return json({ ok: true, pending: true, circleId: c.id, circleName: c.doc?.name });

    const name = String(body.name || "").slice(0, 40);
    const phone = String(body.phone || "").slice(0, 24);
    const instapay = String(body.instapay || "").slice(0, 60);
    if (!name || !phone || !instapay) return json({ error: "لازم الاسم والرقم وعنوان انستاباي" }, 400);

    const { data: jr, error } = await admin.from("join_requests").insert({ circle_id: c.id, user_id: user.id, name, phone, instapay }).select("id").single();
    if (error) return json({ error: "الطلب ماتسجّلش" }, 500);

    // نظهر الطلب للأمين جوه الجمعية نفسها
    const doc = c.doc as any;
    doc.joinRequests = doc.joinRequests || [];
    doc.joinRequests.push({ id: jr.id, name, phone, instapay, at: new Date().toISOString(), userId: user.id, status: "pending" });
    await admin.from("circles").update({ doc, version: (c.version || 1) + 1, updated_at: new Date().toISOString() }).eq("id", c.id);
    await admin.from("invites").update({ uses: (inv as any).uses ? (inv as any).uses + 1 : 1 }).eq("id", inv.id);
    return json({ ok: true, pending: true, circleId: c.id, circleName: doc.name, requestId: jr.id });
  }

  // ---------- دعوة: توليد/تجديد ----------
  if (action === "invite_create") {
    const circleId = String(body.circleId || "");
    const mid = await myMemberId(circleId, user.id);
    if (!mid) return json({ error: "إنت مش عضو" }, 403);
    const c = await loadCircle(circleId);
    if (!c) return json({ error: "الجمعية مش موجودة" }, 404);
    const state = { meId: mid, profile: {}, circles: [c.doc] };
    const perms = ENGINE.permsOf(c.doc, mid);
    if (!perms.members && c.owner_id !== user.id) return json({ error: "مش من حقك تدعو" }, 403);
    if (body.rotate) await admin.from("invites").update({ revoked: true }).eq("circle_id", circleId).eq("revoked", false);
    const token = await ensureInvite(circleId, user.id);
    return json({ ok: true, token });
  }

  // ---------- أي حركة جوه الجمعية ----------
  if (action === "circle_action") {
    const circleId = String(body.circleId || "");
    const opId = String(body.opId || "");
    const act = String(body.act || "");
    const payload = body.payload || {};
    if (!circleId || !act) return json({ error: "طلب ناقص" }, 400);

    const mid = await myMemberId(circleId, user.id);
    if (!mid) return json({ error: "إنت مش عضو في الجمعية دي" }, 403);

    /* إيصال الدفع: بيترفع قبل الحركة، ولو الحركة رجعت خطأ بنشيل الملف */
    let uploadedPath: string | null = null;
    if (act === "payment_claim" && payload && payload.proofData) {
      const up = await uploadProof(circleId, String(payload.proofKey || ("pf-" + crypto.randomUUID())), String(payload.proofData));
      if (up.path) { uploadedPath = up.path; payload.proofPath = up.path; }
      delete payload.proofData;
    }

    if (opId) {
      const { error: dupErr } = await admin.from("ops").insert({ circle_id: circleId, op_id: opId, actor: user.id });
      if (dupErr) {
        const c0 = await loadCircle(circleId);
        let d0 = c0?.doc;
        try { if (d0) d0 = ENGINE.redactForRole(d0, mid); } catch (e) {}
        return json({ ok: true, duplicate: true, doc: d0, version: c0?.version });
      }
    }

    for (let attempt = 0; attempt < 3; attempt++) {
      const c = await loadCircle(circleId);
      if (!c) return json({ error: "الجمعية مش موجودة" }, 404);
      const cfg = await loadSettings();
      const state = { meId: mid, profile: {}, circles: [c.doc], features: cfg.features, rolePerms: cfg.rolePerms };
      const res: any = ENGINE.apply(state, mid, circleId, act, payload);
      if (res.error) {
        if (uploadedPath) { try { await admin.storage.from(BUCKET).remove([uploadedPath]); } catch (e) { /* تجاهل */ } }
        return json({ error: res.error });
      }
      const doc = res.circle || c.doc;
      const { data: updated, error } = await admin
        .from("circles")
        .update({ doc, version: (c.version || 1) + 1, name: doc.name, status: doc.status, updated_at: new Date().toISOString() })
        .eq("id", circleId)
        .eq("version", c.version || 1)
        .select("version");
      if (error) return json({ error: "التغيير ماتحفظش" }, 500);
      if (!updated || !updated.length) continue; // حد تاني عدّل في نفس اللحظة — نجرب تاني على النسخة الجديدة

      if (act === "join_approve" && res.userId) {
        const { data: jr } = await admin.from("join_requests").select("id").eq("id", payload.jid).maybeSingle();
        await admin.from("circle_members").insert({ circle_id: circleId, member_id: res.memberId, user_id: res.userId, role: "member" });
        if (jr) await admin.from("join_requests").update({ status: "approved" }).eq("id", jr.id);
      }
      if (act === "join_reject") {
        await admin.from("join_requests").update({ status: "rejected" }).eq("id", payload.jid);
      }
      let back = doc;
      try { back = ENGINE.redactForRole(doc, mid); } catch (e) { back = doc; }
      return json({ ok: true, doc: back, version: (c.version || 1) + 1, result: res.result ?? null });
    }
    return json({ error: "النت فضل يتغير — جرب تاني" }, 409);
  }

  // ---------- لينك موقّع لصورة إيصال ----------
  if (action === "proof_url") {
    const circleId = String(body.circleId || "");
    const paymentId = String(body.paymentId || "");
    const mid = await myMemberId(circleId, user.id);
    if (!mid) return json({ error: "إنت مش عضو في الجمعية دي" }, 403);
    const c = await loadCircle(circleId);
    if (!c) return json({ error: "الجمعية مش موجودة" }, 404);
    const doc: any = c.doc;
    const pay = (doc.payments || []).find((p: any) => p.id === paymentId);
    if (!pay || !pay.proofPath) return json({ error: "مفيش صورة على الدفعة دي" }, 404);
    if (pay.payerId !== mid && pay.receiverId !== mid && !isCircleAdmin(doc, mid)) {
      return json({ error: "مش من حقك تشوف الإيصال ده" }, 403);
    }
    const { data, error } = await admin.storage.from(BUCKET).createSignedUrl(pay.proofPath, 600);
    if (error || !data) return json({ error: "مقدرناش نجيب الصورة" }, 500);
    return json({ ok: true, url: data.signedUrl, expires: 600 });
  }

  // ---------- رفع إيصال لدفعة مسجلة ----------
  if (action === "payment_proof") {
    const circleId = String(body.circleId || "");
    const paymentId = String(body.paymentId || "");
    const mid = await myMemberId(circleId, user.id);
    if (!mid) return json({ error: "إنت مش عضو في الجمعية دي" }, 403);
    const c = await loadCircle(circleId);
    if (!c) return json({ error: "الجمعية مش موجودة" }, 404);
    const doc: any = c.doc;
    const pay = (doc.payments || []).find((p: any) => p.id === paymentId);
    if (!pay) return json({ error: "الدفعة مش موجودة" }, 404);
    if (pay.status === "reversed") return json({ error: "الدفعة مرجوعة" }, 400);
    if (pay.payerId !== mid && !isCircleAdmin(doc, mid)) return json({ error: "مش من حقك" }, 403);
    const up = await uploadProof(circleId, String(body.proofKey || ("pf-" + crypto.randomUUID())), String(body.proofData || ""));
    if (!up.path) return json({ error: up.error || "الصورة ماترفعتش" }, 400);
    pay.proofPath = up.path;
    const { error } = await admin
      .from("circles")
      .update({ doc, version: (c.version || 1) + 1, updated_at: new Date().toISOString() })
      .eq("id", circleId)
      .eq("version", c.version || 1);
    if (error) return json({ error: "الصورة ماتحفظتش — جرب تاني" }, 500);
    return json({ ok: true, path: up.path });
  }

  // ---------- إدارة التطبيق ----------
  if (action === "admin_circles") {
    if (!(await isAppAdmin(user.id))) return json({ error: "ده لأدمن التطبيق بس" }, 403);
    const { data: rows } = await admin.from("circles").select("id,name,status,doc").order("created_at", { ascending: false }).limit(200);
    const list = (rows || []).map((r: any) => ({
      id: r.id, name: r.name, status: r.status,
      members: ((r.doc?.members) || []).filter((m: any) => m.status !== "left").length,
    }));
    return json({ ok: true, circles: list });
  }

  if (action === "admin_settings_set") {
    if (!(await isAppAdmin(user.id))) return json({ error: "ده لأدمن التطبيق بس" }, 403);
    const cur = await loadSettings();
    const features = body.features ? { ...cur.features, ...body.features } : cur.features;
    const rolePerms = body.rolePerms ? { ...cur.rolePerms, ...body.rolePerms } : cur.rolePerms;
    for (const k of Object.keys(features)) if (typeof features[k] !== "boolean") return json({ error: "قيمة غير صالحة: " + k }, 400);
    const { error } = await admin.from("app_settings").update({ features, role_perms: rolePerms, updated_at: new Date().toISOString() }).eq("id", 1);
    if (error) return json({ error: "الإعدادات ماتحفظتش" }, 500);
    return json({ ok: true, features, rolePerms });
  }

  /* معاينة: بيرجّع نسخة الجمعية بعين عضو عادي، بمعرّف جمعية مؤقت مش موجود
     في قاعدة البيانات خالص — فأي حركة تتبعت من وضع المعاينة بترجع «الجمعية مش موجودة». */
  if (action === "admin_preview") {
    if (!(await isAppAdmin(user.id))) return json({ error: "ده لأدمن التطبيق بس" }, 403);
    const circleId = String(body.circleId || "");
    const c = await loadCircle(circleId);
    if (!c) return json({ error: "الجمعية مش موجودة" }, 404);
    const doc = c.doc as any;
    const wantAdmin = body.as === "admin";
    const active = (doc.members || []).filter((m: any) => m.status !== "left");
    let viewer = null;
    if (wantAdmin) {
      viewer = active.find((m: any) => (doc.admins || []).some((a: any) => a.mid === m.id)) || null;
    }
    if (!viewer) viewer = active.find((m: any) => !(doc.admins || []).some((a: any) => a.mid === m.id)) || active[0] || null;
    if (!viewer) return json({ error: "الجمعية ملهاش أعضاء" }, 400);
    const previewId = "pv-" + crypto.randomUUID();
    const redacted = ENGINE.redactForRole(doc, viewer.id);
    redacted.id = previewId;
    return json({ ok: true, previewId, memberId: viewer.id, doc: redacted, name: doc.name });
  }

  return json({ error: "أمر مش معروف: " + action }, 400);
});
