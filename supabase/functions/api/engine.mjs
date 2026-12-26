
var APP = {
  name: "جمعية تك",
  tagline: "دفتر الجمعية",
  store: "jameya.v1",
  demoStore: "jameya.demo.v1",
  oldBackup: "jameya.v21.backup",
  modeKey: "jameya.mode",
  version: 26
};

/* ============================ أدوات ============================ */
var MONTHS = ["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];

function money(n){ return (Math.round(Number(n) || 0)).toLocaleString("en-US"); }
function uid(p){ return p + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
function esc(s){
  return String(s == null ? "" : s).replace(/[&<>"']/g, function(ch){
    return ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" })[ch];
  });
}
function D(v){
  if (v instanceof Date) return v;
  var s = String(v == null ? "" : v);
  var m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
  var d = new Date(s);
  return isNaN(d.getTime()) ? new Date() : d;
}
function iso(d){ var x = D(d); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); }
function dstr(d){ var x = D(d); return x.getDate() + " " + MONTHS[x.getMonth()]; }
function mstr(d){ var x = D(d); return MONTHS[x.getMonth()] + " " + x.getFullYear(); }
function addDays(d, n){ var x = D(d); x.setDate(x.getDate() + n); return x; }
function addMonths(d, n){ var x = D(d); var day = x.getDate(); x.setDate(1); x.setMonth(x.getMonth() + n); x.setDate(Math.min(day, 28)); return x; }
function startOfDay(d){ var x = D(d); x.setHours(0, 0, 0, 0); return x; }
/* المقارنة ببداية اليوم: يوم الاستحقاق نفسه مش متأخر، حتى بعد الظهر */
function dayDiff(a, b){ return Math.round((startOfDay(a) - startOfDay(b)) / 86400000); }
function daysAgo(d){ return dayDiff(new Date(), d); }
function daysLeft(d){ return dayDiff(d, new Date()); }
function todayISO(){ return iso(new Date()); }
function nowISO(){ return new Date().toISOString(); }
function normDigits(s){
  return String(s == null ? "" : s)
    .replace(/[\u0660-\u0669]/g, function(d){ return String(d.charCodeAt(0) - 0x0660); })
    .replace(/[\u06F0-\u06F9]/g, function(d){ return String(d.charCodeAt(0) - 0x06F0); });
}
/* مبلغ صالح؟ أكبر من صفر، ويقبل الأرقام العربية */
function parseAmount(v){
  var s = normDigits(v).replace(/[,\s\u00A0]/g, "").replace(/[٫.]/g, ".");
  if (!/^\d+(\.\d+)?$/.test(s)) return NaN;
  var n = Number(s);
  return isFinite(n) ? n : NaN;
}
/* مبلغ صحيح: أرقام صحيحة بالجنيه، أكبر من صفر، وفي حدود الجمعية */
function amountOK(n){
  n = Number(n);
  return isFinite(n) && n > 0 && Math.round(n) === n && n <= 1000000;
}
function daysWord(n){ n = Math.abs(Number(n) || 0); return n === 1 ? "يوم" : n === 2 ? "يومين" : n <= 10 ? n + " أيام" : n + " يوم"; }
function membersWord(n){ n = Number(n) || 0; return n === 1 ? "عضو واحد" : n === 2 ? "عضوين" : n + " أعضاء"; }
function paymentsWord(n){ n = Number(n) || 0; return n === 1 ? "دفعة واحدة" : n === 2 ? "دفعتين" : n + " دفعات"; }
function monthsWord(n){ n = Number(n) || 0; return n === 1 ? "شهر واحد" : n === 2 ? "شهرين" : n + " شهور"; }

function b64e(str){
  var bytes = new TextEncoder().encode(str), bin = "";
  for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function b64d(str){
  var s = String(str || "").replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  var bin = atob(s), bytes = new Uint8Array(bin.length);
  for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

/* toast: بتاعة الشاشة — متشالة من نسخة السيرفر */
/* openSheet: بتاعة الشاشة — متشالة من نسخة السيرفر */
/* closeSheet: بتاعة الشاشة — متشالة من نسخة السيرفر */
/* copyText: بتاعة الشاشة — متشالة من نسخة السيرفر */
/* fallbackCopy: بتاعة الشاشة — متشالة من نسخة السيرفر */

var ICONS = {
  home: '<path d="M3 10.6 12 3l9 7.6V20a1 1 0 0 1-1 1h-5v-6.5H9V21H4a1 1 0 0 1-1-1z"/>',
  bell: '<path d="M18 15.5V10a6 6 0 1 0-12 0v5.5L4.5 18h15z"/><path d="M10 21h4"/>',
  user: '<circle cx="12" cy="8" r="3.6"/><path d="M4.5 21c1.2-4 4-6 7.5-6s6.3 2 7.5 6"/>',
  grid: '<rect x="3" y="3" width="7.6" height="7.6" rx="2"/><rect x="13.4" y="3" width="7.6" height="7.6" rx="2"/><rect x="3" y="13.4" width="7.6" height="7.6" rx="2"/><rect x="13.4" y="13.4" width="7.6" height="7.6" rx="2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  check: '<path d="m4 12.5 5.5 5.5L20 6.5"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M15 5.5A2.5 2.5 0 0 0 12.5 3H6a3 3 0 0 0-3 3v6.5A2.5 2.5 0 0 0 5.5 15"/>',
  cash: '<rect x="2.5" y="6" width="19" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.6v4.8M18 9.6v4.8"/>',
  send: '<path d="M21 3 10.5 13.5"/><path d="M21 3l-7 18-3.5-7.5L3 10z"/>',
  card: '<rect x="2.5" y="5" width="19" height="14" rx="3"/><path d="M2.5 10h19"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  print: '<path d="M7 9V4h10v5"/><rect x="4" y="9" width="16" height="7" rx="2"/><path d="M7 16h10v4H7z"/>',
  download: '<path d="M12 4v10.5"/><path d="m7.5 10.5 4.5 4.5 4.5-4.5"/><path d="M5 20h14"/>',
  upload: '<path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"/>',
  whatsapp: '<path d="M20 11.6a8 8 0 0 1-11.9 7L4 20l1.5-4A8 8 0 1 1 20 11.6z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/>',
  users: '<circle cx="9" cy="8" r="3.2"/><path d="M2.5 20c1-3.4 3.4-5.2 6.5-5.2s5.5 1.8 6.5 5.2"/><path d="M16.5 5.2a3.2 3.2 0 0 1 0 6.1M18 14.9c2 .6 3.3 2.2 4 5.1"/>',
  doc: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>',
  shield: '<path d="M12 3l7 3v6c0 4.5-3 7.6-7 9-4-1.4-7-4.5-7-9V6z"/>',
  eye: '<path d="M2.5 12S6 5.6 12 5.6 21.5 12 21.5 12 18 18.4 12 18.4 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.7"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  arrow: '<path d="M9 5l7 7-7 7"/>'
};
/* ic: بتاعة الشاشة — متشالة من نسخة السيرفر */

/* ============================ التخزين ============================ */
var MODE = "real";
var S = null;
/* storeKey: بتاعة الشاشة — متشالة من نسخة السيرفر */
function emptyState(){ return { v: APP.version, meId: null, profile: { name: "", phone: "", instapay: "" }, circles: [], view: {} }; }
var __saveWarned = false;
/* save: بتاعة الشاشة — متشالة من نسخة السيرفر */
/* saveOrWarn: بتاعة الشاشة — متشالة من نسخة السيرفر */
/* loadStore: بتاعة الشاشة — متشالة من نسخة السيرفر */

/* ترقية بيانات النسخة القديمة (v21 وما قبلها) من غير ما يتمسح حاجة.
   جمعية «جمعية الشغل» الوهمية تروح مكان تخزين لوحدها، وجمعيات المستخدم الحقيقية تفضل في jameya.v1 */
/* migrateV21: بتاعة الشاشة — متشالة من نسخة السيرفر */

function migrate(){
  S.v = APP.version;
  if (!S.profile) S.profile = { name: "", phone: "", instapay: "" };
  if (!S.view) S.view = {};
  S.circles = (S.circles || []).filter(Boolean);
  S.circles.forEach(migrateCircle);
}

function migrateCircle(c){
  c.members = c.members || [];
  c.rounds = c.rounds || [];
  c.installments = c.installments || [];
  c.payments = c.payments || [];
  c.credits = c.credits || [];
  c.notifications = c.notifications || [];
  c.audit = c.audit || [];
  c.events = c.events || [];
  c.reminders = c.reminders || [];
  c.orderRequests = c.orderRequests || [];
  c.joinRequests = c.joinRequests || [];
  c.exitRequests = c.exitRequests || [];
  c.admins = c.admins || [];
  if (!c.visibility) c.visibility = Object.assign({}, VIS_DEFAULT);
  Object.keys(VIS_DEFAULT).forEach(function(k){ if (typeof c.visibility[k] !== "boolean") c.visibility[k] = VIS_DEFAULT[k]; });
  if (!c.agreement) c.agreement = { version: 1, acceptedBy: [], clause: "", versions: [] };
  if (!Array.isArray(c.agreement.versions)) c.agreement.versions = [];
  if (!Array.isArray(c.agreement.acceptedBy)) c.agreement.acceptedBy = [];
  if (c.draw === undefined) c.draw = null;

  // نصوص الاتفاق اللي اتوافق عليها فعلاً بتتحفظ بنصها القديم
  var curV = c.agreement.version || 1;
  var hasSnap = c.agreement.versions.some(function(x){ return x && x.version === curV; });
  if (!hasSnap && c.agreement.acceptedBy.length) {
    c.agreement.versions.push({ version: curV, at: c.agreement.acceptedBy[0].at || nowISO(), clause: c.agreement.clause || "", terms: legacyAgreementTerms(c), byMid: c.adminId, legacy: true });
  }

  c.members.forEach(function(m){
    if (m.status === undefined) m.status = "active";
    if (m.lateness === undefined) m.lateness = 0;
    if (m.credit === undefined) m.credit = 0;
    if (m.name === "أنت") m.name = "محمود";
  });

  c.payments.forEach(function(p){
    if (!p.method) p.method = p.reference ? "transfer" : "cash";
    if (!p.claimedBy) p.claimedBy = p.payerId;
    if (p.status === "partial") p.status = "confirmed";
    if (p.confirmedAmount == null && p.status === "confirmed") p.confirmedAmount = p.claimedAmount;
  });

  // أقساط: الحالة الفعلية بتتحسب من الدفعات، والمجموع بيتجمع من جديد
  c.installments.forEach(function(i){
    var conf = c.payments.filter(function(p){ return p.installmentId === i.id && p.status === "confirmed"; });
    var total = conf.reduce(function(a, p){ return a + (Number(p.confirmedAmount) || 0); }, 0);
    if (i.status === "partial") i.status = "due";
    if (i.status === "claimed" || i.status === "late") i.status = "due";
    if (i.status !== "waived" && total > 0) i.confirmedTotal = total;
    if (i.confirmedTotal == null) i.confirmedTotal = 0;
    if (i.status !== "waived" && i.confirmedTotal >= (i.amount || 0) && i.amount > 0) {
      i.paidAt = i.paidAt || (conf.length ? (conf[conf.length - 1].confirmedAt || conf[conf.length - 1].claimedAt) : null);
    }
    if (i.status !== "waived" && !i.waivedReason && i.selfSettled) { i.status = "waived"; i.waivedReason = "دوره — مابيدفعش لنفسه"; }
  });

  // قسط صاحب الدور في أي دور = «دوره» ومابيدفعش لنفسه
  c.rounds.forEach(function(r){
    c.installments.forEach(function(i){
      if (i.roundNo !== r.no) return;
      if (r.beneficiaryId === i.memberId && i.status !== "waived" && (i.confirmedTotal || 0) === 0) {
        i.status = "waived"; i.waivedReason = "دوره — مابيدفعش لنفسه"; i.selfSettled = true;
      }
    });
  });

  // كل قسط لازم يكون له مستلم صح
  c.installments.forEach(function(i){
    var r = c.rounds.find(function(x){ return x.no === i.roundNo; });
    if (r) i.receiverId = r.beneficiaryId;
  });

  syncRounds(c, true);
}

/* نصوص الاتفاق في النسخة 21 — بتتحفظ للجمعيات اللي وافقت عليها، ومابتتغيرش */
function legacyAgreementTerms(c){
  var total = money(c.installment * Math.max((c.members || []).filter(function(m){ return m.status !== "left"; }).length - 1, 0));
  return [
    "الجمعية دي اتفاق بين " + membersWord(c.membersCount) + ". القسط " + money(c.installment) + " ج.م كل شهر، ميعاده يوم " + c.dueDay + " من الشهر، ومدة الجمعية " + (c.rounds.length || c.membersCount) + " شهور.",
    "كل عضو بياخد " + total + " ج.م مرة واحدة في دوره. الترتيب اللي في التطبيق هو اللي بيمشي، وأي تغيير فيه بعد أول استلام محتاج موافقة كل الأعضاء.",
    "الفلوس بتتحول من عضو لعضو على انستاباي على طول. التطبيق ده دفتر بس: مابيمسكش فلوس، مابيدفعش حد، ومابياخدش رسوم ولا غرامات.",
    "القسط بيتحسب مدفوع لما اللي بياخد الدور يقول «استلمت» — تحويل أو كاش. محدش يقدر لوحده يقول إنه دفع ويقفل القسط على نفسه.",
    "التأخير بيتسجل ومش بيتمسح. لو سجلت دفعة ومحدش أكدها بتفضل «مستنية تأكيد»، وبعد 7 أيام الأمين بيراجعها، وبعد 14 يوم تبقى «متنازع عليها».",
    "اللي استلم دوره وعليه أقساط لسه: بيتعهد إنه يسدد الباقي كله أو يتفق على تسوية مكتوبة، والاتفاق ده لازم يحصل قبل أي خروج من الجمعية، وبيتكتب في المحضر.",
    "ولحد ما يحصل السداد أو التسوية، استلامه بيتعلّق في أي جمعية تانية في التطبيق، والتعليق بيتشال أول ما يسدد أو يتفق على التسوية.",
    "لو عضو عايز يخرج نص الطريق: بييجي عضو جديد ياخد مكانه ودوره، والأرقام بتاعة اللي خرج (دفع واستلم والصافي) بتفضل مسجلة زي ما هي. مفيش رقم بيتمسح ومفيش حساب بيتبني من الأول.",
    "مفيش حذف لأي حركة: كل حاجة بتتسجل باسم صاحبها وبتاريخها، والسجل هو اللي بيتكلم لو حصل خلاف."
  ];
}

/* ============================ استعلامات ============================ */
function me(){ return S.meId; }
function circleById(id){ return (S.circles || []).find(function(c){ return c.id === id; }) || null; }
function memberById(c, id){ return (c && c.members || []).find(function(m){ return m.id === id; }) || null; }
function meIn(c){ return memberById(c, S.meId); }
function activeMembers(c){
  return (c.members || []).filter(function(m){ return m.status !== "left"; })
    .slice().sort(function(a, b){ return (a.position || 99) - (b.position || 99); });
}
function leftMembers(c){ return (c.members || []).filter(function(m){ return m.status === "left"; }); }
function roundOf(c, no){ return (c.rounds || []).find(function(r){ return r.no === no; }) || null; }
function roundByBenef(c, mid){ return (c.rounds || []).find(function(r){ return r.beneficiaryId === mid; }) || null; }
function currentRound(c){
  if (!c) return null;
  return (c.rounds || []).find(function(r){ return r.status === "collecting"; }) ||
         (c.rounds || []).find(function(r){ return r.status === "upcoming"; }) || null;
}
function receivedCount(c){ return (c.rounds || []).filter(function(r){ return r.status === "received"; }).length; }
function installmentsOf(c, mid){ return (c.installments || []).filter(function(i){ return i.memberId === mid; }).sort(function(a, b){ return a.roundNo - b.roundNo; }); }
function roundInstallments(c, no){ return (c.installments || []).filter(function(i){ return i.roundNo === no; }); }
function lastPayment(c, iid){
  return (c.payments || []).filter(function(p){ return p.installmentId === iid && p.status !== "reversed"; }).slice(-1)[0] || null;
}
function openClaim(c, iid){
  return (c.payments || []).filter(function(p){ return p.installmentId === iid && p.status === "claimed"; }).slice(-1)[0] || null;
}
/* الفلوس اللي كل واحد بيدفعها في الشهر = القسط × (عدد الأعضاء - 1) */
function payoutOf(c){ return Math.max((Number(c.installment) || 0) * (activeMembers(c).length - 1), 0); }
/* العدد المستهدف للجمعية (اللي الأمين خطط له) وتحصيل الشهر المتوقع على أساسه */
function plannedCount(c){ return Math.max(Number(c.membersCount) || 0, activeMembers(c).length); }
function expectedCollect(c){ return Math.max((Number(c.installment) || 0) * (plannedCount(c) - 1), 0); }
function expectedRound(c){ return payoutOf(c); }

/* حالة القسط الفعلية */
function instState(c, i){
  if (!i) return "due";
  if (i.hidden) return "hidden";
  if (i.status === "waived") return "waived";
  var amt = Number(i.amount) || 0, got = Number(i.confirmedTotal) || 0;
  if (amt > 0 && got >= amt) return "confirmed";
  var cl = openClaim(c, i.id);
  if (cl) {
    var d = daysAgo(cl.claimedAt);
    if (d >= 14) return "problem";
    return "claimed";
  }
  if (got > 0) return "partial";
  return daysAgo(i.dueDate) > 0 ? "late" : "due";
}
var STLABEL = { due: "مستحق", claimed: "مستني تأكيد", problem: "فيها مشكلة", partial: "مدفوع جزئي", confirmed: "مدفوع", late: "متأخر", waived: "دوره", hidden: "—" };
var STCLASS = { due: "t-due", claimed: "t-wait", problem: "t-late", partial: "t-wait", confirmed: "t-ok", late: "t-late", waived: "t-ok", hidden: "t-due" };
function stTag(c, i){
  var s = instState(c, i);
  return '<span class="tag ' + STCLASS[s] + '">' + STLABEL[s] + "</span>";
}
function waitNote(c, i){
  var cl = openClaim(c, i.id);
  if (!cl) return "";
  var d = daysAgo(cl.claimedAt);
  if (d >= 7) return "بقالها " + daysWord(d) + " من غير تأكيد · الأمين بيراجعها";
  return d > 0 ? "بقالها " + daysWord(d) : "اتسجلت النهاردة";
}
function remainingOfInst(c, i){
  var st = instState(c, i);
  if (st === "confirmed" || st === "waived" || st === "hidden") return 0;
  return Math.max((Number(i.amount) || 0) - (Number(i.confirmedTotal) || 0), 0);
}
function remainingOf(c, mid){
  return installmentsOf(c, mid).reduce(function(a, i){ return a + remainingOfInst(c, i); }, 0);
}
function paidOf(c, mid){
  return installmentsOf(c, mid).reduce(function(a, i){
    if (instState(c, i) === "waived") return a;
    return a + Math.min(Number(i.confirmedTotal) || 0, Number(i.amount) || 0);
  }, 0);
}
function receivedOf(c, mid){
  return (c.payments || []).filter(function(p){ return p.receiverId === mid && p.status === "confirmed"; })
    .reduce(function(a, p){ return a + (Number(p.confirmedAmount) || 0); }, 0);
}
function inflightOf(c, mid){
  return installmentsOf(c, mid).reduce(function(a, i){
    if (instState(c, i) !== "claimed") return a;
    var cl = openClaim(c, i.id);
    return a + (cl ? Number(cl.claimedAmount) || 0 : 0);
  }, 0);
}
/* التأخير من التواريخ الحقيقية، مش رقم ثابت */
function latenessOf(c, mid){
  var count = 0, days = 0;
  installmentsOf(c, mid).forEach(function(i){
    if (i.status === "waived") return;
    var paidAt = i.paidAt;
    if (!paidAt) {
      var conf = (c.payments || []).filter(function(p){ return p.installmentId === i.id && p.status === "confirmed"; });
      if (conf.length && (Number(i.confirmedTotal) || 0) >= (Number(i.amount) || 0)) paidAt = conf[conf.length - 1].confirmedAt || conf[conf.length - 1].claimedAt;
    }
    if (!paidAt) return;
    var d = dayDiff(paidAt, i.dueDate);
    if (d > 0) { count++; days += d; }
  });
  return { count: count, days: days };
}
function creditsOf(c, mid){
  return (c.credits || []).filter(function(x){ return x.payerId === mid && !x.reversedAt; });
}
function myDueInstallment(c){
  if (!c || !S.meId) return null;
  var cur = currentRound(c);
  var maxNo = cur ? cur.no : 999;
  return installmentsOf(c, S.meId).filter(function(i){
    var st = instState(c, i);
    return (st === "due" || st === "late" || st === "partial") && i.roundNo <= maxNo;
  })[0] || null;
}
function nextDueOf(c, mid){
  return installmentsOf(c, mid).filter(function(i){
    var st = instState(c, i);
    return st === "due" || st === "late" || st === "partial";
  })[0] || null;
}
function paymentsToMe(c){ return (c.payments || []).filter(function(p){ return p.receiverId === S.meId && p.status === "claimed"; }); }
function unreadCount(){
  var n = 0;
  (S.circles || []).forEach(function(c){ n += (c.notifications || []).filter(function(x){ return x.toId === S.meId && !x.read; }).length; });
  return n;
}
function adminEntry(c, mid){ return ((c && c.admins) || []).find(function(a){ return a.mid === mid; }) || null; }
function isOwner(c){ return !!(c && c.adminId === S.meId); }
function isAdmin(c){ return isOwner(c) || !!adminEntry(c, S.meId); }
function permsOf(c, mid){
  if (!c) return {};
  if (c.adminId === mid) { var all = {}; PERM_ROWS.forEach(function(r){ all[r[0]] = true; }); return all; }
  var e = adminEntry(c, mid);
  return e ? Object.assign({}, PERM_DEFAULT, e.perms || {}) : {};
}
function canDo(c, perm){ return !!permsOf(c, S.meId)[perm]; }
function canManageAdmin(c, mid){
  if (isOwner(c)) return true;
  if (!mid || mid === c.adminId) return false;
  var e = adminEntry(c, mid);
  return !!e && canDo(c, "appoint") && e.appointedBy === S.meId;
}
function visOf(c){ if (!c.visibility) c.visibility = Object.assign({}, VIS_DEFAULT); return c.visibility; }
function canSee(c, k){ if (!c) return true; if (isAdmin(c)) return true; return visOf(c)[k] !== false; }
function mlabel(c, m){
  if (!m) return "—";
  if (m.id === S.meId) return m.name + " (أنت)";
  return canSee(c, "showNames") ? m.name : "عضو " + m.position;
}
function methodLabel(p){ return p && p.method === "cash" ? "كاش" : "تحويل"; }
function isCash(p){ return !!(p && p.method === "cash"); }
function addrHTML(a){
  var s = String(a == null ? "" : a);
  return '<span dir="ltr" style="unicode-bidi:isolate">' + esc(s) + "</span>";
}

var VIS_DEFAULT = { showNames: true, showPhones: false, showInstapay: false, showAmounts: false, showLate: false, showMemberList: true };
var VIS_ROWS = [
  ["showMemberList", "قايمة الأعضاء", "لو قفلتها، العضو بيشوف دوره وكشفه بس، مش كل الأعضاء."],
  ["showNames", "الأعضاء يشوفوا بعض بالأسماء", "لو قفلتها، بيظهروا «عضو ٣» بدل الاسم."],
  ["showPhones", "أرقام الموبايل", "لو قفلتها، الأرقام بتختفي من القايمة والكشوف."],
  ["showInstapay", "عناوين انستاباي", "لو قفلتها، العناوين بتختفي من القايمة والكشوف."],
  ["showAmounts", "المبالغ المدفوعة", "لو قفلتها، العضو بيشوف حالته بس مش أرقام غيره."],
  ["showLate", "مين متأخر", "لو قفلتها، تأخير الأعضاء بيتخفي عن الأعضاء."]
];
var PERM_DEFAULT = { confirm: true, members: true, order: false, visibility: false, close: false, appoint: false };
var PERM_ROWS = [
  ["confirm", "تأكيد الدفعات", "يأكد استلام التحويلات والكاش بدل المستلم بعد 7 أيام."],
  ["members", "إضافة وإزالة الأعضاء", "يضيف عضو، يوافق على طلبات الانضمام، ويعلّق دور متأخر."],
  ["order", "تغيير الترتيب", "يطلب تغيير ترتيب الاستلام (بعد أول استلام محتاج موافقة الأعضاء)."],
  ["visibility", "تحكم في اللي الأعضاء بيشوفوه", "يفتح ويقفل ظهور الأسماء والأرقام والمبالغ."],
  ["close", "إغلاق الجمعية والملخص", "يقفل الجمعية ويطلع ملخصها."],
  ["appoint", "تعيين أمناء تانيين", "يعيّن أمناء جداد. مقفول افتراضيًا."]
];

/* تنبيهات من التواريخ الحقيقية: قسط قرب أو اتأخر، مرة واحدة في اليوم لكل قسط */
function generateReminders(){
  if (!S.meId) return;
  var changed = false;
  S.circles.forEach(function(c){
    var inst = myDueInstallment(c);
    if (!inst) return;
    var st = instState(c, inst);
    var left = daysLeft(inst.dueDate);
    if (st !== "late" && left > 3) return;
    var day = todayISO();
    var exists = (c.notifications || []).some(function(n){
      return n.toId === S.meId && n.instId === inst.id && String(n.at).slice(0, 10) === day;
    });
    if (exists) return;
    var rec = memberById(c, inst.receiverId);
    var title = st === "late" ? "قسط متأخر " + daysWord(daysAgo(inst.dueDate)) : (left > 0 ? "فاضل " + daysWord(left) + " على القسط" : "القسط مستحق النهاردة");
    notify(c, S.meId, title, "قسطك " + money(inst.amount) + " ج.م" + (rec ? " بيحوّل لـ " + rec.name : "") + " · مستحق " + dstr(inst.dueDate) + ".");
    var last = c.notifications[c.notifications.length - 1];
    if (last) last.instId = inst.id;
    changed = true;
  });
  if (changed) save();
}

/* ============================ السجل والتنبيهات ============================ */
function notify(c, toId, title, body){
  c.notifications.push({ id: uid("n"), toId: toId, at: nowISO(), title: title, body: body, read: false });
}
function audit(c, action, detail, ref){
  c.audit.push({ id: uid("aud"), at: nowISO(), actorId: S.meId, action: action, detail: detail || "", ref: ref || null });
}
function logEvent(c, action, detail){
  c.events.push({ id: uid("ev"), at: nowISO(), actorId: S.meId, action: action, detail: detail || "" });
}

/* قفل الدور: لما كل أقساط الدور تتأكد، الدور يبقى «اتقبض» واللي بعده بيتحصّل لوحده */
function syncRounds(c, silent){
  var rounds = (c.rounds || []).slice().sort(function(a, b){ return a.no - b.no; });
  var newly = null;
  rounds.forEach(function(r){
    var list = roundInstallments(c, r.no);
    if (!list.length) return;
    var done = list.every(function(i){
      var st = instState(c, i);
      return st === "confirmed" || st === "waived";
    });
    if (done && r.status !== "received") {
      r.status = "received";
      r.receivedAt = r.receivedAt || nowISO();
      newly = r;
    }
  });
  var firstOpen = true;
  rounds.forEach(function(r){
    if (r.status === "received") return;
    r.status = firstOpen ? "collecting" : "upcoming";
    firstOpen = false;
  });
  if (newly && !silent) {
    var ben = memberById(c, newly.beneficiaryId);
    logEvent(c, "قفل الدور", "دور " + newly.no + " اتقفل بالكامل · " + (ben ? ben.name : ""));
    notify(c, newly.beneficiaryId, "دور " + newly.no + " اتقفل", "كل أقساط الشهر وصلت واتأكدت. مبروك!");
  }
}

/* ============================ الدفعات ============================ */
/* تسجيل دفعة: العضو بيقول «حوّلت» أو «دفعت كاش»، والقبض بيتقفل بس لما المستلم يقول «استلمت» */
function claimPayment(c, inst, opts){
  opts = opts || {};
  var method = opts.method === "cash" ? "cash" : "transfer";
  var remaining = remainingOfInst(c, inst);
  var amount = opts.amount == null ? remaining : Number(opts.amount);
  if (!amountOK(amount)) { toast("اكتب مبلغ صحيح بالجنيه: رقم صحيح أكبر من صفر (من غير كسور)"); return false; }
  if (amount > remaining) { toast("المبلغ أكبر من الباقي على القسط (" + money(remaining) + " ج.م)"); return false; }
  var reference = String(opts.reference || "").trim();
  if (method === "transfer" && !reference && !opts.proof && !opts.proofPath) { toast("لازم رقم العملية أو صورة الإيصال — واحد منهم يكفي"); return false; }
  if (reference.length > 40) { toast("رقم العملية طويل — 40 حرف كحد أقصى"); return false; }

  var round = roundOf(c, inst.roundNo);
  var payTo = (round && round.payTo) || null;
  var payerId = opts.payerId || S.meId;
  var forWhom = inst.memberId;
  var rec = memberById(c, inst.receiverId);
  var payer = memberById(c, payerId);

  var pay = {
    id: uid("pay"), installmentId: inst.id, payerId: payerId, forWhomId: forWhom,
    receiverId: inst.receiverId, claimedAmount: amount, confirmedAmount: null,
    reference: reference, proof: opts.proof || null, proofPath: opts.proofPath || null, note: String(opts.note || "").trim(),
    method: method, claimedAt: nowISO(), confirmedAt: null, confirmedBy: null,
    status: "claimed", disputeReason: "", claimedBy: S.meId,
    recordedBy: opts.byAdmin ? S.meId : payerId,
    byAdmin: !!opts.byAdmin,
    paidTo: payTo ? { memberId: payTo.memberId, name: payTo.name, instapay: payTo.instapay, at: payTo.at } : null
  };
  c.payments.push(pay);
  inst.claimedAt = pay.claimedAt;
  if (!save()) {
    // المساحة امتلت: لو السبب صورة الإيصال، نحفظ الدفعة من غيرها
    if (pay.proof) {
      pay.proof = null;
      if (save()) { toast("الصورة كبيرة على المساحة — اتحفظت الدفعة من غير الصورة"); }
      else { c.payments = c.payments.filter(function(x){ return x.id !== pay.id; }); toast("مساحة الموبايل امتلت — الدفعة ماتحفظتش. فضّي مساحة وجرب تاني"); return false; }
    } else {
      c.payments = c.payments.filter(function(x){ return x.id !== pay.id; });
      toast("مساحة الموبايل امتلت — الدفعة ماتحفظتش. فضّي مساحة وجرب تاني");
      return false;
    }
  }

  var who = (payer ? payer.name : "") + (forWhom !== payerId ? " (بدل " + ((memberById(c, forWhom) || {}).name || "") + ")" : "");
  notify(c, inst.receiverId, method === "cash" ? "حد سجّل إنه دفع كاش" : "حد قال إنه حوّل لك",
    who + " سجّل " + (method === "cash" ? "كاش " : "تحويل ") + money(amount) + " ج.م" +
    (opts.byAdmin ? " · سجّلها الأمين" : "") + (reference ? " · رقم " + reference : ""));
  logEvent(c, opts.byAdmin ? "الأمين سجّل دفعة" : (method === "cash" ? "دفع كاش" : "حوّلت"),
    money(amount) + " ج.م لـ " + (rec ? rec.name : "") + (reference ? " · " + reference : " · كاش") +
    (forWhom !== payerId ? " · بدل " + ((memberById(c, forWhom) || {}).name || "") : "") + (opts.byAdmin ? " · سجّلها الأمين" : ""));
  audit(c, opts.byAdmin ? "تسجيل دفعة بالنيابة" : (method === "cash" ? "تسجيل دفع كاش" : "تسجيل تحويل"),
    money(amount) + " ج.م · " + who, { type: "payment", pid: pay.id });
  save();
  return true;
}

/* تأكيد الاستلام: المبلغ اللي وصل فعلاً.
   ممنوع يتعدى الباقي على القسط، وأقل من القسط = الباقي يفضل مطلوب.
   مفيش زيادة بتتسجل ومفيش رصيد وهمي. */
function confirmPayment(c, pay, amount){
  var inst = c.installments.find(function(i){ return i.id === pay.installmentId; });
  if (!inst) return { error: "القسط مش موجود" };
  if (inst.hidden) return { error: "القسط ده مش ظاهر ليك" };
  var already = (c.payments || []).filter(function(p){
    return p.id !== pay.id && p.installmentId === inst.id && p.status === "confirmed";
  }).reduce(function(a, p){ return a + (Number(p.confirmedAmount) || 0); }, 0);
  var remaining = Math.max((Number(inst.amount) || 0) - already, 0);
  var val = amount == null ? Number(pay.claimedAmount) : Number(amount);
  if (!amountOK(val)) return { error: "المبلغ لازم يكون رقم صحيح بالجنيه أكبر من صفر" };
  if (val > remaining) return { error: "المبلغ أكبر من الباقي على القسط (" + money(remaining) + " ج.م) — راجع اللي وصل فعلاً" };

  pay.status = "confirmed";
  pay.confirmedAmount = val;
  pay.confirmedAt = nowISO();
  pay.confirmedBy = S.meId;
  pay.overpay = 0;

  inst.confirmedTotal = Math.min(already + val, Number(inst.amount) || 0);
  var done = inst.confirmedTotal >= (Number(inst.amount) || 0);
  if (done) inst.paidAt = pay.confirmedAt;

  var payer = memberById(c, pay.payerId);
  var recName = (memberById(c, pay.receiverId) || {}).name || "المستلم";
  var onBehalf = pay.forWhomId && pay.forWhomId !== pay.payerId;

  if (done) {
    notify(c, pay.payerId, recName + " أكّد إنه استلم", "قسط " + money(inst.amount) + " ج.م اتأكد.");
  } else {
    var diff = (Number(inst.amount) || 0) - inst.confirmedTotal;
    notify(c, pay.payerId, "المستلم أكّد مبلغ أقل", "أكّد استلام " + money(val) + " ج.م، وفاضل " + money(diff) + " ج.م على القسط.");
  }
  if (onBehalf) notify(c, pay.forWhomId, "قسطك اتأكد", (payer ? payer.name : "حد") + " دفع بدالك، و" + recName + " أكّد الاستلام.");

  logEvent(c, "تأكيد استلام", "من " + (payer ? payer.name : "") + " · " + money(val) + " ج.م · " + methodLabel(pay));
  audit(c, "تأكيد دفعة " + methodLabel(pay), (payer ? payer.name : "") + " · " + money(val) + " ج.م" + (onBehalf ? " · بدل " + ((memberById(c, pay.forWhomId) || {}).name || "") : ""), { type: "payment", pid: pay.id });
  syncRounds(c);
  save();
  return { done: done, remaining: (Number(inst.amount) || 0) - inst.confirmedTotal };
}

function rejectPayment(c, pay, reason){
  pay.status = "disputed";
  pay.disputeReason = reason || "المستلم قال مش وصلت";
  pay.claimedAt = pay.claimedAt || nowISO();
  notify(c, pay.payerId, "المستلم قال إنه مش مستلم", "راجع " + (pay.reference ? "رقم العملية " + pay.reference : "الدفعة") + "، أو حوّل تاني وسجّل الدفعة من جديد." + (reason ? " · " + reason : ""));
  logEvent(c, "إنكار استلام", (pay.reference ? "رقم " + pay.reference : "كاش") + (reason ? " · " + reason : ""));
  audit(c, "دفعة فيها مشكلة", (memberById(c, pay.payerId) || {}).name + " · " + money(pay.claimedAmount), { type: "payment", pid: pay.id });
  save();
}

/* الأمين يرجّع غلطة: الدفعة مابتتمسحش، بتتعلّم «مرجوعة» وبتفضل في السجل */
function reversePayment(c, pay, why){
  if (pay.status === "reversed") return;
  pay.status = "reversed";
  pay.reversedAt = nowISO();
  pay.reversedBy = S.meId;
  pay.reverseReason = why || "";
  var inst = c.installments.find(function(i){ return i.id === pay.installmentId; });
  if (inst) {
    var conf = (c.payments || []).filter(function(p){ return p.installmentId === inst.id && p.status === "confirmed"; });
    var total = conf.reduce(function(a, p){ return a + (Number(p.confirmedAmount) || 0); }, 0);
    inst.confirmedTotal = Math.min(total, Number(inst.amount) || 0);
    if (inst.confirmedTotal < (Number(inst.amount) || 0)) inst.paidAt = null;
  }
  /* أي زيادة اتسجلت بسبب الدفعة دي بتترجع معاها — الرصيد الوهمي مايفضلش */
  var hadOver = 0;
  (c.credits || []).forEach(function(cr){
    if (cr.paymentId === pay.id && !cr.reversedAt) {
      cr.reversedAt = nowISO(); cr.reversedBy = S.meId; hadOver += Number(cr.amount) || 0;
    }
  });
  pay.overpay = 0;
  logEvent(c, "تراجع عن دفعة", money(pay.claimedAmount) + " ج.م · " + (memberById(c, pay.payerId) || {}).name + (why ? " · " + why : "") + (hadOver ? " · اتشالت زيادة " + money(hadOver) : ""));
  audit(c, "إرجاع دفعة اتسجلت غلط", (memberById(c, pay.payerId) || {}).name + " · " + money(pay.claimedAmount) + (why ? " · " + why : ""), { type: "reverse", pid: pay.id });
  save();
}

/* ============================ الأعضاء ============================ */
function snapPayTo(m, at){
  return { memberId: m.id, name: m.name, instapay: m.instapay, phone: m.phone, at: at || todayISO() };
}
function newMember(data, position){
  var instapay = String(data.instapay || "").trim();
  return {
    id: uid("mem"), name: String(data.name || "").trim(), phone: String(data.phone || "").trim(),
    instapay: instapay, kind: instapay.indexOf("@") > 0 ? "ipa" : "phone",
    role: "member", position: position, status: "active", lateness: 0, credit: 0,
    joinedAt: todayISO()
  };
}
function addMember(c, data){
  var name = String(data.name || "").trim(), phone = String(data.phone || "").trim(), ipa = String(data.instapay || "").trim();
  if (!name || !phone || !ipa) { toast("لازم الاسم والرقم وعنوان انستاباي"); return null; }
  if (c.status !== "draft" && activeMembers(c).length >= 30) { toast("الحد الأقصى 30 عضو"); return null; }
  var pos = activeMembers(c).length + 1;
  var m = newMember({ name: name, phone: phone, instapay: ipa }, pos);
  c.members.push(m);
  c.membersCount = activeMembers(c).length;
  if (c.status === "draft" && c.draw) voidDraw(c, "اتلغت القرعة لأن عدد الأعضاء اتغير");
  // عضو جديد في جمعية بدأت: بيدخل بآخر دور، والجمعية بتطول شهر، وعليه الشهور اللي لسه ما اتقبضتش
  if (c.status !== "draft" && c.rounds && c.rounds.length) extendCircleForMember(c, m);
  audit(c, "إضافة عضو", name);
  logEvent(c, "إضافة عضو", name + " · دور " + pos);
  save();
  return m;
}

/* عضو انضم بعد بداية الجمعية: بياخد دور في آخر الترتيب، والجمعية بتطول شهر،
   وعليه أقساط الشهور اللي لسه ما اتقبضتش. */
function extendCircleForMember(c, m){
  var last = c.rounds.slice().sort(function(a, b){ return a.no - b.no; })[c.rounds.length - 1];
  if (!last) return;
  var no = last.no + 1;
  var lastDue = D(last.dueDate);
  var due = iso(new Date(lastDue.getFullYear(), lastDue.getMonth() + 1, Math.min(Math.max(Number(c.dueDay) || 25, 1), 28)));
  if (c.rounds.some(function(r){ return r.no === no; })) return;
  c.rounds.push({ no: no, dueDate: due, beneficiaryId: m.id, status: "upcoming", receivedAt: null,
    payTo: snapPayTo(m, due), addedByJoin: true });
  activeMembers(c).forEach(function(mm){
    var own = mm.id === m.id;
    c.installments.push({
      id: uid("ins"), roundNo: no, memberId: mm.id, amount: c.installment, dueDate: due,
      status: own ? "waived" : "due", confirmedTotal: 0, claimedAt: null, receiverId: m.id,
      waivedReason: own ? "دوره — مابيدفعش لنفسه" : null, selfSettled: own
    });
  });
  c.rounds.forEach(function(r){
    if (r.no === no || r.status === "received") return;
    if (c.installments.some(function(i){ return i.roundNo === r.no && i.memberId === m.id; })) return;
    c.installments.push({ id: uid("ins"), roundNo: r.no, memberId: m.id, amount: c.installment, dueDate: r.dueDate,
      status: "due", confirmedTotal: 0, claimedAt: null, receiverId: r.beneficiaryId, joinedLate: true });
  });
  c.membersCount = activeMembers(c).length;
  logEvent(c, "عضو انضم بعد البداية", m.name + " · دور " + no + " · الجمعية بقت " + c.rounds.length + " شهر");
}

/* استبدال عضو: العضو الجديد بياخد نفس الترتيب ونفس الدور، وأرقام اللي خرج بتفضل زي ما هي */
function replaceMember(c, outMid, data){
  var out = memberById(c, outMid);
  if (!out) return { error: "مش لاقي العضو" };
  var round = roundByBenef(c, out.id);
  var roundNo = round ? round.no : (out.position || null);
  if (round) {
    var paidIn = (c.payments || []).filter(function(p){
      return p.receiverId === out.id && p.status !== "reversed" && p.installmentId.indexOf("x") !== 0;
    }).filter(function(p){
      var ins = c.installments.find(function(i){ return i.id === p.installmentId; });
      return ins && ins.roundNo === round.no;
    });
    var roundDone = round.status === "received";
    if (!roundDone && paidIn.length) {
      return { error: "دور " + roundNo + " فيه فلوس اتدفعت خلاص ولسه ما كملش. ماينفعش نستبدل صاحبه دلوقتي — كمّل الدور أو رجّع الدفعات الأول." };
    }
  }
  var name = String(data.name || "").trim(), phone = String(data.phone || "").trim(), ipa = String(data.instapay || "").trim();
  if (!name || !phone || !ipa) return { error: "لازم الاسم والرقم وعنوان انستاباي" };

  var nm = newMember({ name: name, phone: phone, instapay: ipa }, out.position);
  nm.tookOverFrom = out.id;
  nm.tookOverFromName = out.name;
  nm.tookOverAt = nowISO();
  c.members.push(nm);

  // الدور اللي لسه ما اتقبضش يبقى للعضو الجديد، واللي اتقبض يفضل باسم اللي قبضه
  (c.rounds || []).forEach(function(r){
    if (r.beneficiaryId !== out.id) return;
    if (r.status === "received") { r.originalBeneficiaryId = r.originalBeneficiaryId || out.id; return; }
    r.originalBeneficiaryId = out.id;
    r.substitutedAt = nowISO();
    r.beneficiaryId = nm.id;
    r.payTo = snapPayTo(nm, r.dueDate);
    roundInstallments(c, r.no).forEach(function(i){ i.receiverId = nm.id; });
  });

  // أقساط اللي خرج: اللي دفعها بتفضل مسجلة باسمه، واللي لسه عليه بتتحول للجديد
  installmentsOf(c, out.id).forEach(function(i){
    var st = instState(c, i);
    if (st === "confirmed" || st === "claimed" || st === "partial") return;
    var r = roundOf(c, i.roundNo);
    if (!r) return;
    if (!c.installments.some(function(x){ return x.roundNo === i.roundNo && x.memberId === nm.id; })) {
      c.installments.push({ id: uid("ins"), roundNo: i.roundNo, memberId: nm.id, amount: i.amount, dueDate: i.dueDate,
        status: "due", confirmedTotal: 0, claimedAt: null, receiverId: r.beneficiaryId, inheritedFromMemberId: out.id });
    }
    i.status = "waived"; i.waivedReason = "اتحولت لعضو جديد"; i.replacedByMemberId = nm.id;
  });
  nm.inheritedRounds = installmentsOf(c, nm.id).filter(function(i){ return i.inheritedFromMemberId === out.id; }).map(function(i){ return i.roundNo; }).sort(function(a, b){ return a - b; });
  nm.inheritedFrom = out.name;
  out.status = "left"; out.leftAt = nowISO(); out.replacedBy = nm.id;
  out.formerPosition = out.position;
  out.position = null;
  c.membersCount = activeMembers(c).length;

  audit(c, "استبدال عضو", out.name + " ← " + nm.name + " · نفس الدور " + (roundNo || out.formerPosition));
  logEvent(c, "استبدال عضو", out.name + " ← " + nm.name + " · دور " + (roundNo || out.formerPosition));
  notify(c, c.adminId, "عضو جديد مكان " + out.name, nm.name + " خد مكانه ودوره.");
  syncRounds(c);
  save();
  return { member: nm, roundNo: roundNo || out.formerPosition };
}

function suspendMember(c, mid, reason){
  var m = memberById(c, mid);
  if (!m) return;
  m.suspended = true;
  m.suspendReason = reason || "متأخر";
  notify(c, mid, "استلامك اتعلّق", "الأمين علّق استلام دورك في الجمعية دي بسبب: " + (reason || "متأخر") + ". بيتقفل بسداد أو تسوية.");
  audit(c, "تعليق الدور", m.name + " · " + (reason || "") + " · جوه الجمعية دي", { type: "suspend", mid: mid });
  logEvent(c, "تعليق الدور", m.name + " · " + (reason || ""));
  save();
}
function unsuspendMember(c, mid){
  var m = memberById(c, mid);
  if (!m) return;
  m.suspended = false;
  m.suspendReason = "";
  audit(c, "إلغاء تعليق الدور", m.name);
  logEvent(c, "إلغاء تعليق الدور", m.name);
  save();
}
function remindMember(c, mid){
  var m = memberById(c, mid);
  var inst = nextDueOf(c, mid);
  c.reminders.push({ id: uid("r"), toId: mid, kind: "manual", at: nowISO(), by: S.meId });
  notify(c, mid, "تذكير بقسط الشهر", "قسطك " + money(inst ? inst.amount : c.installment) + " ج.م" +
    (inst ? " مستحق " + dstr(inst.dueDate) : "") +
    (inst ? " · بيحوّل لـ " + ((memberById(c, inst.receiverId) || {}).name || "") : "") + ".");
  save();
  toast("اتبعت تذكير لـ " + m.name + " جوه التطبيق");
}

/* ============================ الترتيب ============================ */
function roundHasPayments(c, no){
  return (c.payments || []).some(function(p){
    if (p.status === "reversed") return false;
    var i = c.installments.find(function(x){ return x.id === p.installmentId; });
    return i && i.roundNo === no;
  });
}
function orderBlocker(c, fromPos, toPos){
  var a = activeMembers(c).find(function(m){ return m.position === fromPos; });
  var b = activeMembers(c).find(function(m){ return m.position === toPos; });
  if (!a || !b) return "اختار رقمين موجودين في الأدوار";
  if (a.id === b.id) return "نفس الدور — اختار دورين مختلفين";
  var ra = roundByBenef(c, a.id), rb = roundByBenef(c, b.id);
  var rounds = [ra, rb].filter(Boolean);
  for (var k = 0; k < rounds.length; k++) {
    var r = rounds[k];
    if (r.status === "received") return "دور " + r.no + " اتقبض خلاص — ماينفعش يتبدل";
    if (roundHasPayments(c, r.no)) return "دور " + r.no + " فيه فلوس اتدفعت — ماينفعش يتبدل";
  }
  return null;
}
/* التبديل بيغيّر صاحب الدور و payTo و receiverId والقسط المعفي */
function applyOrder(c, fromPos, toPos){
  var block = orderBlocker(c, fromPos, toPos);
  if (block) return { error: block };
  var a = activeMembers(c).find(function(m){ return m.position === fromPos; });
  var b = activeMembers(c).find(function(m){ return m.position === toPos; });
  a.position = toPos;
  b.position = fromPos;
  var ra = roundByBenef(c, a.id), rb = roundByBenef(c, b.id);
  if (ra) {
    ra.beneficiaryId = b.id;
    ra.payTo = snapPayTo(b, ra.dueDate);
    roundInstallments(c, ra.no).forEach(function(i){
      i.receiverId = b.id;
      if (i.memberId === b.id) { i.status = "waived"; i.waivedReason = "دوره — مابيدفعش لنفسه"; i.selfSettled = true; }
      else if (i.memberId === a.id && i.status === "waived" && !(Number(i.confirmedTotal) > 0)) { i.status = "due"; i.waivedReason = null; i.selfSettled = false; }
    });
  }
  if (rb) {
    rb.beneficiaryId = a.id;
    rb.payTo = snapPayTo(a, rb.dueDate);
    roundInstallments(c, rb.no).forEach(function(i){
      i.receiverId = a.id;
      if (i.memberId === a.id) { i.status = "waived"; i.waivedReason = "دوره — مابيدفعش لنفسه"; i.selfSettled = true; }
      else if (i.memberId === b.id && i.status === "waived" && !(Number(i.confirmedTotal) > 0)) { i.status = "due"; i.waivedReason = null; i.selfSettled = false; }
    });
  }
  audit(c, "تبديل دورين", "دور " + fromPos + " ↔ " + toPos + " · " + a.name + " / " + b.name);
  logEvent(c, "تبديل دورين", a.name + " (دور " + toPos + ") · " + b.name + " (دور " + fromPos + ")");
  save();
  return { ok: true };
}
/* قبل أول استلام الأمين بيرتّب لوحده. بعده لازم موافقة كل الأعضاء */
function requestOrderChange(c, fromPos, toPos){
  var block = orderBlocker(c, fromPos, toPos);
  if (block) return { error: block };
  if (receivedCount(c) === 0) {
    var res = applyOrder(c, fromPos, toPos);
    if (res.error) return res;
    return { done: true };
  }
  var req = { id: uid("o"), at: nowISO(), byId: S.meId, fromPos: fromPos, toPos: toPos, status: "pending", approvals: {} };
  req.approvals[S.meId] = true;
  c.orderRequests.push(req);
  activeMembers(c).forEach(function(m){
    if (m.id === S.meId) return;
    notify(c, m.id, "طلب تبديل دورين", "الأمين طلب تبديل دور " + fromPos + " بدور " + toPos + ". محتاج موافقة كل الأعضاء.");
  });
  audit(c, "طلب تبديل دورين", "من " + fromPos + " لـ " + toPos + " · محتاج موافقة الأعضاء");
  save();
  return { pending: req.id };
}
function approveOrder(c, reqId){
  var req = (c.orderRequests || []).find(function(r){ return r.id === reqId; });
  if (!req) return "missing";
  req.approvals[S.meId] = true;
  var needed = activeMembers(c).length;
  if (Object.keys(req.approvals).length >= needed) {
    var res = applyOrder(c, req.fromPos, req.toPos);
    req.status = res.error ? "rejected" : "approved";
    req.error = res.error || null;
    if (!res.error) { audit(c, "تنفيذ تبديل الأدوار", "بموافقة كل الأعضاء"); logEvent(c, "تبديل أدوار", "بموافقة كل الأعضاء"); }
  }
  save();
  return req.status;
}

/* ============================ القرعة ============================ */
function randInt(n){
  var buf = new Uint32Array(1);
  var lim = Math.floor(4294967296 / n) * n, x;
  do { crypto.getRandomValues(buf); x = buf[0]; } while (x >= lim);
  return x % n;
}
function shuffled(arr){
  var a = arr.slice();
  for (var i = a.length - 1; i > 0; i--) {
    var j = randInt(i + 1);
    var t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}
function drawStart(c){
  var act = activeMembers(c);
  if (act.length < 3) return { error: "أقل عدد للجمعية 3 أعضاء" };
  c.draw = { at: nowISO(), order: shuffled(act.map(function(m){ return m.id; })), revealed: 0, count: act.length };
  audit(c, "قرعة", "سحب ترتيب " + act.length + " أعضاء");
  save();
  return { ok: true };
}
function drawNext(c){
  if (!c.draw) return null;
  if (c.draw.revealed < c.draw.order.length) {
    c.draw.revealed++;
    if (c.draw.revealed === c.draw.order.length) {
      c.draw.order.forEach(function(mid, idx){
        var m = memberById(c, mid);
        if (m) m.position = idx + 1;
      });
      c.orderMode = "draw";
      logEvent(c, "نتيجة القرعة", c.draw.order.map(function(mid, i){ return (i + 1) + "-" + ((memberById(c, mid) || {}).name || ""); }).join(" · "));
      audit(c, "نتيجة القرعة", "الترتيب اتسجل ومابيتغيرش");
    }
    save();
  }
  return c.draw;
}
/* أي تغيير في عدد الأعضاء قبل البداية بيلغي القرعة */
function voidDraw(c, why){
  if (!c.draw) return;
  c.draw = null;
  logEvent(c, "إلغاء القرعة", why || "");
  save();
}

/* ============================ البداية والإغلاق ============================ */
function startCircle(c, confirmed){
  /* البداية من الأول مسموحة للمسودة بس. أي دفعة مسجلة بتفضل — مفيش مسح */
  if (c.status === "completed") return { error: "الجمعية مقفولة — افتحها الأول لو محتاج ترجع لها" };
  if (c.status !== "draft") return { error: "الجمعية بدأت خلاص — مفيش إعادة بداية. التصحيح بيتم من الدفعات" };
  if ((c.payments || []).some(function(p){ return p.status !== "reversed"; })) return { error: "في دفعات مسجلة على الجمعية دي — البداية من الأول هتمسحها، ومش مسموح" };
  var act = activeMembers(c);
  if (act.length < 3) return { error: "أقل عدد للجمعية 3 أعضاء" };
  var planned = Number(c.membersCount) || act.length;
  if (act.length < planned && !confirmed) {
    return { needConfirm: true, actual: act.length, planned: planned, installment: c.installment, payout: (Number(c.installment) || 0) * (act.length - 1) };
  }
  var dueDay = Math.min(Math.max(Number(c.dueDay) || 25, 1), 28);
  var today = startOfDay(new Date());
  var first = new Date(today.getFullYear(), today.getMonth(), dueDay);
  if (startOfDay(first) < today) first = new Date(today.getFullYear(), today.getMonth() + 1, dueDay);

  var order = act;
  if (c.draw && Array.isArray(c.draw.order) && c.draw.order.length === act.length) {
    order = c.draw.order.map(function(id){ return memberById(c, id); }).filter(Boolean);
  }
  order.forEach(function(m, idx){ m.position = idx + 1; });

  c.rounds = [];
  c.installments = [];
  c.payments = [];
  c.credits = [];
  c.status = "active";
  c.startDate = todayISO();
  c.membersCount = act.length;

  order.forEach(function(ben, idx){
    var due = iso(new Date(first.getFullYear(), first.getMonth() + idx, dueDay));
    c.rounds.push({ no: idx + 1, dueDate: due, beneficiaryId: ben.id, status: idx === 0 ? "collecting" : "upcoming", receivedAt: null, payTo: snapPayTo(ben, due) });
    act.forEach(function(mm){
      var own = mm.id === ben.id;
      c.installments.push({
        id: uid("ins"), roundNo: idx + 1, memberId: mm.id, amount: c.installment, dueDate: due,
        status: own ? "waived" : "due", confirmedTotal: 0, claimedAt: null, receiverId: ben.id,
        waivedReason: own ? "دوره — مابيدفعش لنفسه" : null, selfSettled: own
      });
    });
  });
  syncRounds(c, true);
  audit(c, "بدء الجمعية", act.length + " عضو · " + money(c.installment) + " ج.م · أول استحقاق " + dstr(first));
  logEvent(c, "بدء الجمعية", "أول قسط " + dstr(first) + " · " + order.map(function(m, i){ return (i + 1) + "-" + m.name; }).join(" · "));
  save();
  return { ok: true, first: iso(first) };
}
/* ملخص الإغلاق: الأرقام اللي بتتسجل مع القفل، ومين لسه عليه حاجة */
function closingRows(c){
  return activeMembers(c).map(function(m){
    return {
      mid: m.id, name: m.name, paid: paidOf(c, m.id), received: receivedOf(c, m.id),
      remaining: remainingOf(c, m.id), lateCount: latenessOf(c, m.id).count
    };
  });
}
function closeCircle(c, confirmed){
  if (c.status === "draft") return { error: "الجمعية لسه مسودة — ابدأها الأول وبعدين اقفلها" };
  if (c.status === "completed") return { error: "الجمعية مقفولة خلاص" };
  var openAmount = 0, overdueAmount = 0, overdueCount = 0, pending = 0, disputed = 0;
  (c.installments || []).forEach(function(i){
    var st = instState(c, i);
    if (st === "waived" || st === "hidden") return;
    if (st === "problem") disputed++;
    var rem = remainingOfInst(c, i);
    if (rem > 0) { openAmount += rem; if (st === "late") { overdueAmount += rem; overdueCount++; } }
  });
  (c.payments || []).forEach(function(p){ if (p.status === "claimed") pending++; });

  if ((openAmount > 0 || pending > 0 || disputed > 0) && !confirmed) {
    return { needConfirm: true, openAmount: openAmount, overdueAmount: overdueAmount, overdueCount: overdueCount, pending: pending, disputed: disputed, rows: closingRows(c) };
  }

  var summary = {
    at: nowISO(), by: S.meId, openAmount: openAmount, overdueAmount: overdueAmount,
    overdueCount: overdueCount, pendingClaims: pending, disputes: disputed, rows: closingRows(c)
  };
  c.status = "completed";
  c.statusBeforeClose = "active";
  c.closedAt = summary.at;
  c.closingSummary = summary;
  audit(c, "إغلاق الجمعية", "ملخص: لسه عليه " + money(openAmount) + " ج.م · مستني تأكيد " + pending + " · متأخر " + overdueCount, { type: "close" });
  logEvent(c, "إغلاق الجمعية", "لسه عليه " + money(openAmount) + " ج.م · مستني تأكيد " + pending);
  save();
  return { ok: true, summary: summary };
}
function reopenCircle(c){
  if (c.status !== "completed") return { error: "الجمعية مش مقفولة" };
  /* الفتح بيرجّع الحالة اللي كانت قبل القفل — مسودة تفضل مسودة */
  c.status = c.statusBeforeClose === "draft" ? "draft" : "active";
  c.reopenedAt = nowISO();
  audit(c, "إعادة فتح الجمعية", "رجعت " + (c.status === "draft" ? "مسودة" : "شغّالة"));
  save();
  return { ok: true, status: c.status };
}

/* ============================ الخروج ============================ */
function exitInfo(c, m){
  return { paid: paidOf(c, m.id), received: receivedOf(c, m.id), net: paidOf(c, m.id) - receivedOf(c, m.id), gotTurn: !!roundByBenef(c, m.id) };
}
var EXIT_OPTIONS = [
  ["replace", "عضو جديد يحل مكانه", "الجديد ياخد دوره ويستلم مكانه، وأرقام اللي خرج بتفضل زي ما هي."],
  ["refund", "يرجّعوا له اللي دفعه", "يتشال من الجمعية، والأعضاء يسددوا له اللي دفعه ناقص اللي استلمه — التحويل بينهم بره التطبيق."],
  ["defer", "يستلم دوره وبعدين يخرج", "يكمّل لحد دوره ويستلم، والخروج يتنفذ بعده."],
  ["stay", "يكمّل لحد ما ياخد دوره", "يفضل عضو زي ما هو لحد ما يستلم."]
];
function requestExit(c, mid, reason){
  var m = memberById(c, mid);
  if (!m) return;
  c.exitRequests.push({ id: uid("ex"), mid: mid, at: nowISO(), byId: S.meId, reason: String(reason || "").trim(), status: "pending", resolution: null, resolvedAt: null });
  notify(c, c.adminId, "طلب خروج من الجمعية", m.name + " طلب يخرج. محتاج قرار مكتوب.");
  audit(c, "طلب خروج", m.name + (reason ? " · " + reason : ""));
  save();
}

/* ============================ الاتفاق ============================ */
function agreementTerms(c){
  var act = activeMembers(c).length;
  var total = money((Number(c.installment) || 0) * Math.max(act - 1, 0));
  var t = [
    "الجمعية دي اتفاق بين " + membersWord(act) + ". القسط " + money(c.installment) + " ج.م كل شهر، ميعاده يوم " + c.dueDay + " من الشهر، ومدة الجمعية " + monthsWord(act) + ".",
    "كل عضو بياخد " + total + " ج.م مرة واحدة في دوره. الترتيب اللي في التطبيق هو اللي بيمشي، وأي تغيير فيه بعد أول استلام محتاج موافقة كل الأعضاء.",
    "الفلوس بتتحول من عضو لعضو على انستاباي على طول. التطبيق ده دفتر بس: مابيمسكش فلوس، مابيدفعش حد، ومابياخدش رسوم ولا غرامات.",
    "القسط بيتحسب مدفوع لما اللي بياخد الدور يقول «استلمت» — تحويل أو كاش. محدش يقدر لوحده يقول إنه دفع ويقفل القسط على نفسه.",
    "الأمين يقدر يسجّل دفعة عضو مش معاه التطبيق (كاش أو تحويل). الدفعة بتتكتب إن الأمين هو اللي سجّلها، ولسه محتاجة تأكيد المستلم، ولو اتسجلت بالغلط الأمين بيرجّعها من غير ما تتمسح من السجل.",
    "التأخير بيتسجل ومش بيتمسح. لو سجلت دفعة ومحدش أكدها بتفضل «مستنية تأكيد»، وبعد 7 أيام الأمين بيراجعها، وبعد 14 يوم تبقى «فيها مشكلة».",
    "اللي استلم دوره وعليه أقساط لسه: بيتعهد إنه يسدد الباقي كله أو يتفق على تسوية مكتوبة قبل أي خروج، والاتفاق ده بيتكتب في ملخص الجمعية.",
    "ولحد ما يحصل السداد أو التسوية، استلامه بيتعلّق في الجمعية دي، والتعليق بيتشال أول ما يسدد أو يتفق على التسوية.",
    "لو عضو عايز يخرج نص الطريق: بييجي عضو جديد ياخد مكانه ودوره، وأرقام اللي خرج (دفع واستلم والصافي) بتفضل مسجلة زي ما هي.",
    "مفيش حذف لأي حركة: كل حاجة بتتسجل باسم صاحبها وبتاريخها، والسجل هو اللي بيتكلم لو حصل خلاف."
  ];
  if (c.agreement && c.agreement.clause) t.push("شرط إضافي من أمين الجمعية: " + c.agreement.clause);
  return t;
}
function agreementSnapshot(c, byMid){
  c.agreement = c.agreement || { version: 1, acceptedBy: [], clause: "", versions: [] };
  c.agreement.versions = c.agreement.versions || [];
  var snap = { version: c.agreement.version || 1, at: nowISO(), clause: c.agreement.clause || "", terms: agreementTerms(c), byMid: byMid || S.meId };
  c.agreement.versions.push(snap);
  return snap;
}
function versionTerms(c, v){
  var snap = ((c.agreement || {}).versions || []).find(function(x){ return x.version === v; });
  if (snap && Array.isArray(snap.terms) && snap.terms.length) return snap.terms;
  return agreementTerms(c);
}
function currentTerms(c){ return versionTerms(c, (c.agreement || {}).version || 1); }
function hasAccepted(c, mid){
  var a = c.agreement || {}, v = a.version || 1;
  return (a.acceptedBy || []).some(function(x){ return x.mid === mid && x.version === v; });
}
function acceptAgreement(c, mid){
  c.agreement = c.agreement || { version: 1, acceptedBy: [], clause: "", versions: [] };
  if (hasAccepted(c, mid)) return;
  c.agreement.acceptedBy.push({ mid: mid, at: nowISO(), version: c.agreement.version || 1 });
  audit(c, "قبول الاتفاق", ((memberById(c, mid) || {}).name || "") + " · نسخة " + (c.agreement.version || 1));
  save();
}
function saveClause(c, clause){
  c.agreement = c.agreement || { version: 1, acceptedBy: [], clause: "", versions: [] };
  c.agreement.clause = String(clause || "").trim();
  c.agreement.version = (c.agreement.version || 1) + 1;
  agreementSnapshot(c, S.meId);
  audit(c, "تعديل الاتفاق", (c.agreement.clause ? "شرط إضافي: " + c.agreement.clause : "اتشال الشرط الإضافي") + " · نسخة " + c.agreement.version);
  save();
}

/* ============================ الجمعية الوهمية (تجربة) ============================ */
function makeCircle(cfg){
  var c = {
    id: cfg.id, name: cfg.name, adminId: cfg.adminId, installment: cfg.installment, membersCount: cfg.members.length,
    period: "monthly", dueDay: cfg.dueDay, startDate: cfg.startDate, orderMode: cfg.orderMode || "manual",
    inviteCode: cfg.inviteCode, status: "active", createdAt: cfg.startDate,
    members: cfg.members, rounds: [], installments: [], payments: [], credits: [],
    visibility: Object.assign({}, VIS_DEFAULT),
    admins: cfg.admins || [],
    agreement: { version: 1, acceptedBy: [], clause: "", versions: [] },
    events: [], notifications: [], audit: [], reminders: [], orderRequests: [], joinRequests: [], exitRequests: [],
    draw: null
  };
  var first = D(cfg.startDate);
  cfg.members.forEach(function(ben, idx){
    var due = iso(new Date(first.getFullYear(), first.getMonth() + idx, cfg.dueDay));
    var received = idx < (cfg.received || 0);
    c.rounds.push({ no: idx + 1, dueDate: due, beneficiaryId: ben.id, status: received ? "received" : (idx === (cfg.received || 0) ? "collecting" : "upcoming"), receivedAt: received ? due : null, payTo: snapPayTo(ben, due) });
    cfg.members.forEach(function(mm){
      var own = mm.id === ben.id;
      c.installments.push({
        id: uid("ins"), roundNo: idx + 1, memberId: mm.id, amount: cfg.installment, dueDate: due,
        status: own ? "waived" : (received ? "due" : "due"), confirmedTotal: own ? 0 : (received ? cfg.installment : 0),
        claimedAt: received ? due : null, receiverId: ben.id,
        waivedReason: own ? "دوره — مابيدفعش لنفسه" : null, selfSettled: own,
        paidAt: received && !own ? due : null
      });
    });
  });
  // دفعات الأدوار اللي اتقبضت
  c.rounds.filter(function(r){ return r.status === "received"; }).forEach(function(r){
    roundInstallments(c, r.no).forEach(function(i){
      if (i.status === "waived") return;
      c.events.push({ id: uid("ev"), at: r.dueDate + "T10:00:00.000Z", actorId: i.memberId, action: "حوّلت",
        detail: money(cfg.installment) + " ج.م لـ " + ((cfg.members.find(function(x){ return x.id === r.beneficiaryId; }) || {}).name || "") });
      c.payments.push({
        id: uid("pay"), installmentId: i.id, payerId: i.memberId, forWhomId: i.memberId, receiverId: r.beneficiaryId,
        claimedAmount: cfg.installment, confirmedAmount: cfg.installment, reference: String(4471820 + Math.floor(Math.random() * 900)),
        proof: null, note: "", method: "transfer", claimedAt: r.dueDate + "T10:00:00.000Z",
        confirmedAt: r.dueDate + "T12:00:00.000Z", confirmedBy: r.beneficiaryId, status: "confirmed", disputeReason: "", claimedBy: i.memberId
      });
    });
  });
  return c;
}
/* ============================ محرك الأفعال ============================
   نفس الكود بيشتغل في المتصفح وفي السيرفر. في المتصفح بيدير حالة الجهاز،
   وفي السيرفر بيدير نسخة الجمعية اللي في قاعدة البيانات. الصلاحيات بتتفحص هنا
   عشان السيرفر مايعتمدش على إن المتصفح خبّى الزرار.
   ==================================================================== */
var ENGINE_GUARD = {
  member_add: "members", member_replace: "members", member_suspend: "members",
  member_unsuspend: "members", member_remind: "members",
  join_approve: "members", join_reject: "members",
  order_request: "order", order_approve: "member",
  draw_start: "owner", draw_next: "owner", circle_start: "owner",
  circle_close: "close", circle_reopen: "close",
  payment_record: "confirm", payment_reverse: "confirm",
  agreement_clause: "owner",
  exit_request: "member", exit_resolve: "members",
  admin_appoint: "appoint", admin_unappoint: "appoint", admin_perms: "appoint",
  visibility_set: "visibility",
  circle_update: "owner"
};
/* خصائص التطبيق اللي إدارة التطبيق بتقفلها وتفتحها — بتتفحص على السيرفر */
var ENGINE_FEATURE = {
  draw_start: "draw", draw_next: "draw",
  member_remind: "reminders",
  exit_request: "exit_requests", exit_resolve: "exit_requests",
  agreement_accept: "agreement", agreement_clause: "agreement",
  member_add: "invite", join_approve: "invite", join_reject: "invite"
};
function engineRoleOf(c){
  if (isOwner(c)) return "owner";
  return adminEntry(c, S.meId) ? "admin" : "member";
}
function engineAllowed(c, gate){
  if (!gate) return true;
  if (gate === "owner") return isOwner(c);
  if (gate === "member") return !!meIn(c);
  return canDo(c, gate);
}
function engineErr(msg){ return { error: msg }; }
function engineApply(state, actorMemberId, circleId, action, payload){
  S = state;
  S.meId = actorMemberId;
  var c = circleById(circleId);
  if (!c) return engineErr("الجمعية مش موجودة");
  if (!meIn(c)) return engineErr("إنت مش عضو في الجمعية دي");
  var gate = ENGINE_GUARD[action];
  if (!engineAllowed(c, gate)) return engineErr("مش من حقك تعمل ده");
  // الخصائص اللي إدارة التطبيق بتقفلها
  var feat = ENGINE_FEATURE[action];
  if (feat && state && state.features && state.features[feat] === false) {
    return engineErr("الخاصية دي مقفولة من إدارة التطبيق");
  }
  // سقف صلاحيات الدور اللي إدارة التطبيق حاطاه (المالك بره السقف في جمعيته)
  if (state && state.rolePerms) {
    var role = engineRoleOf(c);
    if (role !== "owner" && gate && gate !== "member" && gate !== "owner") {
      var ceil = state.rolePerms[role] || {};
      if (ceil[gate] === false) return engineErr("الصلاحية دي مقفولة من إدارة التطبيق");
    }
  }
  var p = payload || {};

  switch (action) {
    case "payment_claim": {
      var inst = c.installments.find(function(i){ return i.id === p.installmentId; });
      if (!inst) return engineErr("القسط مش موجود");
      if (inst.memberId !== S.meId && !canDo(c, "confirm")) return engineErr("القسط ده مش عليك");
      if (instState(c, inst) === "waived") return engineErr("دورك — مابتدفعش لنفسك");
      if (instState(c, inst) === "hidden") return engineErr("القسط ده مش ظاهر ليك");
      if (instState(c, inst) === "confirmed") return engineErr("القسط ده اتأكد خلاص");
      var claimAmt = p.amount == null ? remainingOfInst(c, inst) : Number(p.amount);
      if (!amountOK(claimAmt)) return engineErr("المبلغ لازم يكون رقم صحيح بالجنيه أكبر من صفر");
      if (claimAmt > remainingOfInst(c, inst)) return engineErr("المبلغ أكبر من الباقي على القسط");
      var ok = claimPayment(c, inst, {
        amount: p.amount, method: p.method, reference: p.reference, note: p.note,
        proof: p.proof || null, proofPath: p.proofPath || null, payerId: inst.memberId, byAdmin: inst.memberId !== S.meId
      });
      return ok ? { ok: true, circle: c } : engineErr("الدفعة ماتسجلتش");
    }
    case "payment_record": {
      var inst2 = c.installments.find(function(i){ return i.id === p.installmentId; });
      if (!inst2) return engineErr("القسط مش موجود");
      var mid2 = p.mid || inst2.memberId;
      if (mid2 !== inst2.memberId) return engineErr("القسط ده مش على العضو ده");
      var recAmt = p.amount == null ? remainingOfInst(c, inst2) : Number(p.amount);
      if (!amountOK(recAmt)) return engineErr("المبلغ لازم يكون رقم صحيح بالجنيه أكبر من صفر");
      if (recAmt > remainingOfInst(c, inst2)) return engineErr("المبلغ أكبر من الباقي على القسط");
      var ok2 = claimPayment(c, inst2, { amount: p.amount, method: p.method, reference: p.reference, note: p.note, payerId: mid2, byAdmin: true });
      return ok2 ? { ok: true, circle: c } : engineErr("الدفعة ماتسجلتش");
    }
    case "payment_confirm": {
      var pay = c.payments.find(function(x){ return x.id === p.paymentId; });
      if (!pay) return engineErr("الدفعة مش موجودة");
      if (pay.receiverId !== S.meId && !canDo(c, "confirm")) return engineErr("التأكيد للمستلم بس");
      if (pay.status !== "claimed") return engineErr("الدفعة دي مش مستنية تأكيد");
      var r1 = confirmPayment(c, pay, p.amount);
      if (r1 && r1.error) return engineErr(r1.error);
      return r1 ? { ok: true, circle: c, result: r1 } : engineErr("ماحصلش تأكيد");
    }
    case "payment_reject": {
      var pay2 = c.payments.find(function(x){ return x.id === p.paymentId; });
      if (!pay2) return engineErr("الدفعة مش موجودة");
      if (pay2.receiverId !== S.meId && !canDo(c, "confirm")) return engineErr("ده للمستلم بس");
      if (pay2.status !== "claimed") return engineErr("الدفعة دي مش مستنية رد");
      rejectPayment(c, pay2, p.reason);
      return { ok: true, circle: c };
    }
    case "payment_reverse": {
      var pay3 = c.payments.find(function(x){ return x.id === p.paymentId; });
      if (!pay3) return engineErr("الدفعة مش موجودة");
      if (pay3.status === "reversed") return engineErr("الدفعة مرجوعة خلاص");
      reversePayment(c, pay3, p.why || "الأمين رجّعها");
      return { ok: true, circle: c };
    }
    case "member_add": {
      var m1 = addMember(c, { name: p.name, phone: p.phone, instapay: p.instapay });
      return m1 ? { ok: true, circle: c, memberId: m1.id } : engineErr("العضو ماتضافش");
    }
    case "member_replace": {
      var rr = replaceMember(c, p.outMid, { name: p.name, phone: p.phone, instapay: p.instapay });
      if (rr.error) return engineErr(rr.error);
      return { ok: true, circle: c, memberId: rr.member.id, roundNo: rr.roundNo };
    }
    case "member_suspend": { suspendMember(c, p.mid, p.reason); return { ok: true, circle: c }; }
    case "member_unsuspend": { unsuspendMember(c, p.mid); return { ok: true, circle: c }; }
    case "member_remind": { remindMember(c, p.mid); return { ok: true, circle: c }; }
    case "join_approve": {
      var j = (c.joinRequests || []).find(function(x){ return x.id === p.jid; });
      if (!j) return engineErr("الطلب مش موجود");
      var mj = addMember(c, j);
      if (!mj) return engineErr("العضو ماتضافش");
      if (j.userId) mj.userId = j.userId;
      c.joinRequests = c.joinRequests.filter(function(x){ return x.id !== p.jid; });
      save();
      return { ok: true, circle: c, memberId: mj.id, userId: j.userId || null };
    }
    case "join_reject": {
      var j2 = (c.joinRequests || []).find(function(x){ return x.id === p.jid; });
      if (!j2) return engineErr("الطلب مش موجود");
      c.joinRequests = c.joinRequests.filter(function(x){ return x.id !== p.jid; });
      audit(c, "رفض طلب انضمام", j2.name || "");
      save();
      return { ok: true, circle: c };
    }
    case "order_request": {
      var r2 = requestOrderChange(c, Number(p.from), Number(p.to));
      if (r2.error) return engineErr(r2.error);
      return { ok: true, circle: c, done: !!r2.done, pending: r2.pending || null };
    }
    case "order_approve": {
      var st = approveOrder(c, p.rid);
      if (st === "missing") return engineErr("الطلب مش موجود");
      return { ok: true, circle: c, status: st };
    }
    case "draw_start": {
      var d1 = drawStart(c);
      if (d1 && d1.error) return engineErr(d1.error);
      return { ok: true, circle: c };
    }
    case "draw_next": { drawNext(c); return { ok: true, circle: c }; }
    case "circle_start": {
      var s1 = startCircle(c, !!p.confirmed);
      if (s1.error) return engineErr(s1.error);
      return { ok: true, circle: c, result: s1 };
    }
    case "circle_close": {
      var cl = closeCircle(c, !!p.confirmed);
      if (cl.error) return engineErr(cl.error);
      return { ok: true, circle: c, result: cl };
    }
    case "circle_reopen": {
      var ro = reopenCircle(c);
      if (ro.error) return engineErr(ro.error);
      return { ok: true, circle: c, result: ro };
    }
    case "agreement_accept": { acceptAgreement(c, S.meId); return { ok: true, circle: c }; }
    case "agreement_clause": { saveClause(c, p.clause); return { ok: true, circle: c }; }
    case "exit_request": {
      var emid = p.mid || S.meId;
      if (emid !== S.meId && !canDo(c, "members")) return engineErr("مش من حقك");
      requestExit(c, emid, p.reason);
      return { ok: true, circle: c };
    }
    case "exit_resolve": {
      var x = (c.exitRequests || []).find(function(y){ return y.id === p.xid; });
      if (!x) return engineErr("الطلب مش موجود");
      var repl = null;
      if (p.opt === "replace") {
        if (!p.name || !p.phone || !p.instapay) return engineErr("لازم بيانات العضو الجديد");
        var rr2 = replaceMember(c, x.mid, { name: p.name, phone: p.phone, instapay: p.instapay });
        if (rr2.error) return engineErr(rr2.error);
        repl = rr2.member.id;
      }
      x.status = "resolved"; x.resolution = p.opt; x.resolvedAt = nowISO(); x.resolvedBy = S.meId;
      if (repl) x.replacementMemberId = repl;
      var optRow = EXIT_OPTIONS.find(function(o){ return o[0] === p.opt; });
      audit(c, "تسوية خروج", ((memberById(c, x.mid) || {}).name || "") + " · " + (optRow ? optRow[1] : ""));
      notify(c, x.mid, "اتفق على خروجك", (optRow ? optRow[1] : "") + ". التفاصيل في سجل الجمعية.");
      save();
      return { ok: true, circle: c, replacementMemberId: repl };
    }
    case "admin_appoint": {
      if (p.mid === c.adminId || adminEntry(c, p.mid)) return engineErr("ده أمين خلاص");
      var ma = memberById(c, p.mid);
      if (!ma) return engineErr("العضو مش موجود");
      if (!isOwner(c) && !canManageAdmin(c, p.mid)) return engineErr("مش من حقك تعيّن ده");
      c.admins.push({ mid: ma.id, perms: Object.assign({}, PERM_DEFAULT), appointedBy: S.meId, appointedAt: nowISO() });
      audit(c, "تعيين أمين", ma.name);
      notify(c, ma.id, "إنت أمين الجمعية", "اتعيّنت أمين في " + c.name + ".");
      save();
      return { ok: true, circle: c };
    }
    case "admin_unappoint": {
      if (p.mid === c.adminId) return engineErr("المالك مايتشالش");
      if (!canManageAdmin(c, p.mid)) return engineErr("مش من حقك");
      c.admins = (c.admins || []).filter(function(a){ return a.mid !== p.mid; });
      audit(c, "إلغاء تعيين أمين", ((memberById(c, p.mid) || {}).name) || "");
      save();
      return { ok: true, circle: c };
    }
    case "admin_perms": {
      var e2 = adminEntry(c, p.mid);
      if (!e2) return engineErr("العضو ده مش أمين");
      if (!canManageAdmin(c, p.mid)) return engineErr("مش من حقك");
      if (!PERM_ROWS.some(function(r){ return r[0] === p.k; })) return engineErr("صلاحية مش معروفة");
      e2.perms = Object.assign({}, PERM_DEFAULT, e2.perms || {});
      e2.perms[p.k] = !!p.value;
      audit(c, "تعديل صلاحيات", ((memberById(c, p.mid) || {}).name || "") + " · " + p.k + " = " + (p.value ? "تشغيل" : "إيقاف"));
      save();
      return { ok: true, circle: c };
    }
    case "visibility_set": {
      if (!VIS_ROWS.some(function(r){ return r[0] === p.k; })) return engineErr("إعداد مش معروف");
      c.visibility = Object.assign({}, VIS_DEFAULT, c.visibility || {});
      c.visibility[p.k] = !!p.value;
      audit(c, "تعديل اللي بيتشاف", p.k + " = " + (p.value ? "ظاهر" : "مخفي"));
      save();
      return { ok: true, circle: c };
    }
    case "circle_update": {
      if (p.name != null) c.name = String(p.name).slice(0, 60).trim() || c.name;
      if (p.dueDay != null) c.dueDay = Math.min(Math.max(Number(p.dueDay) || 25, 1), 28);
      save();
      return { ok: true, circle: c };
    }
    case "member_self_update": {
      var ms = memberById(c, S.meId);
      if (!ms) return engineErr("مش عضو");
      var nmx = String(p.name || "").slice(0, 40).trim();
      if (nmx) ms.name = nmx;
      if (p.phone != null) ms.phone = String(p.phone).slice(0, 24);
      if (p.instapay != null && p.instapay !== ms.instapay) {
        ms.instapayOld = ms.instapay;
        ms.instapay = String(p.instapay).slice(0, 60);
        ms.kind = ms.instapay.indexOf("@") > 0 ? "ipa" : "phone";
        ms.addressUpdatedAt = nowISO();
        var cur2 = currentRound(c);
        if (cur2 && cur2.beneficiaryId === ms.id) {
          var claimed2 = (c.payments || []).some(function(pp){
            var ii = c.installments.find(function(x){ return x.id === pp.installmentId; });
            return ii && ii.roundNo === cur2.no && pp.status !== "reversed";
          });
          if (!claimed2) {
            cur2.payToOld = cur2.payToOld || [];
            cur2.payToOld.push(cur2.payTo);
            cur2.payTo = snapPayTo(ms, todayISO());
          }
        }
        audit(c, "تغيير عنوان انستاباي", ms.instapay);
      }
      save();
      return { ok: true, circle: c };
    }
    default:
      return engineErr("أمر مش معروف: " + action);
  }
}
/* ينشئ مستند جمعية جديدة (بيستخدمه المتصفح والسيرفر) */
function newCircleDoc(meMember, cfg){
  var c = {
    id: cfg.id, name: String(cfg.name || "").slice(0, 60), adminId: meMember.id,
    installment: Number(cfg.installment) || 0, membersCount: Number(cfg.membersCount) || 3,
    period: "monthly", dueDay: Math.min(Math.max(Number(cfg.dueDay) || 25, 1), 28),
    startDate: cfg.startDate || todayISO(), orderMode: cfg.orderMode === "draw" ? "draw" : "manual",
    inviteCode: cfg.inviteCode, status: "draft", createdAt: nowISO(),
    members: [meMember], rounds: [], installments: [], payments: [], credits: [],
    visibility: Object.assign({}, VIS_DEFAULT), admins: [],
    agreement: { version: 1, acceptedBy: [], clause: "", versions: [] },
    events: [], notifications: [], audit: [], reminders: [], orderRequests: [],
    joinRequests: [], exitRequests: [], draw: null, v: APP.version
  };
  c.audit.push({ id: uid("aud"), at: nowISO(), actorId: meMember.id, action: "إنشاء جمعية", detail: c.name + " · " + money(c.installment) + " ج.م · " + c.membersCount + " أعضاء", ref: null });
  return c;
}
/* عرض الجمعية بعين دور معين: بتشيل اللي المفروض العضو مايشوفهوش.
   السيرفر بيشغّلها قبل ما البيانات توصل للجهاز، فالخصوصية مش في الشاشة بس. */
function redactForRole(doc, viewerId){
  var d = JSON.parse(JSON.stringify(doc));
  var admin = (d.adminId === viewerId) || ((d.admins || []).some(function(a){ return a.mid === viewerId; }));
  if (admin) return d;
  var v = Object.assign({}, VIS_DEFAULT, d.visibility || {});
  var cur = (d.rounds || []).find(function(r){ return r.status === "collecting"; }) ||
            (d.rounds || []).find(function(r){ return r.status === "upcoming"; });
  var owesNow = {};
  (d.installments || []).forEach(function(i){
    if (cur && i.roundNo === cur.no && i.memberId === viewerId) owesNow[i.receiverId] = true;
  });

  (d.members || []).forEach(function(m, idx){
    var mine = m.id === viewerId;
    if (!v.showNames && !mine) m.name = "عضو " + (m.position || (idx + 1));
    if (!v.showPhones && !mine) m.phone = "";
    if (!v.showInstapay && !mine && !owesNow[m.id]) m.instapay = "";
    if (!v.showLate && !mine) m.lateness = 0;
  });

  (d.installments || []).forEach(function(i){
    if (i.memberId === viewerId) return;
    if (!v.showAmounts) { i.hidden = true; i.amount = null; i.confirmedTotal = null; i.claimedAt = null; }
    if (!v.showLate) i.paidAt = null;
  });
  if (!v.showAmounts) {
    (d.payments || []).forEach(function(p){
      if (p.payerId === viewerId || p.receiverId === viewerId) return;
      p.hidden = true; p.claimedAmount = null; p.confirmedAmount = null; p.reference = ""; p.proof = null; p.proofPath = null;
    });
    (d.credits || []).forEach(function(cr){ if (cr.payerId !== viewerId) { cr.hidden = true; cr.amount = null; } });
  }
  d.audit = (d.audit || []).filter(function(a){ return a.actorId === viewerId; });
  d.events = (d.events || []).filter(function(e){ return e.actorId === viewerId; });
  d.notifications = (d.notifications || []).filter(function(n){ return n.toId === viewerId; });
  d.joinRequests = [];
  d.inviteCode = "";
  if (!v.showMemberList) {
    d.members = (d.members || []).filter(function(m){ return m.id === viewerId; });
    d.admins = [];
    (d.rounds || []).forEach(function(r){ if (r.beneficiaryId !== viewerId) r.payTo = null; });
  }
  return d;
}

/* ---- بيئة السيرفر: بدائل للدوال اللي بتلمس الشاشة أو الجهاز ---- */
function save(){ return true; }
function saveOrWarn(){ return true; }
function toast(){}
function openSheet(){}
function closeSheet(){}
function copyText(){}

export const ENGINE = {
  get S(){ return S; },
  setState(s){ S = s; },
  emptyState: emptyState,
  makeCircle: makeCircle,
  newCircleDoc: newCircleDoc,
  migrateCircle: migrateCircle,
  migrate: migrate,
  apply: engineApply,
  permsOf: permsOf,
  activeMembers: activeMembers,
  memberById: memberById,
  agreementTerms: agreementTerms,
  redactForRole: redactForRole,
  ENGINE_FEATURE: ENGINE_FEATURE,
  APP: APP,
  VIS_DEFAULT: VIS_DEFAULT,
  PERM_DEFAULT: PERM_DEFAULT,
  PERM_ROWS: PERM_ROWS,
  VIS_ROWS: VIS_ROWS
};
