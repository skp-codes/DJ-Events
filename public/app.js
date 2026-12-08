(function(){
"use strict";

/* ================================ CONSTANTS ================================ */

var EVENT_TYPES = ['Wedding','Birthday','Corporate Event','College Fest','Festival/Community','Sangeet','House Party','Other'];
var CHANNELS = ['Walk-In / Repeat / Referral','Instagram','Google Search','Wedding Listing Portal','Friends & Family','YouTube','Others'];
var INQUIRY_TYPES = ['New Client','Repeat Client','Referral'];
var LOST_REASONS = ['Price','Date taken','No reply','Went elsewhere','Other'];
var PAY_METHODS = ['Cash','UPI','Bank Transfer','Card','Other'];
// Chennai locality -> area, from the owner's Location_List.xlsx. Typing in the location box
// suggests these; picking one fills the area. "Other" lets you type both by hand.
var LOCATION_LIST = [["Anna Nagar","North Chennai"],["Basin Bridge","North Chennai"],["Broadway","North Chennai"],["Ennore","North Chennai"],["Erukanchery","North Chennai"],["George Town","North Chennai"],["ICF Colony","North Chennai"],["Jamalia","North Chennai"],["Kathirvedu","North Chennai"],["Kathivakkam","North Chennai"],["Kodungaiyur","North Chennai"],["Korukkupet","North Chennai"],["Kosapet","North Chennai"],["Lakshmipuram","North Chennai"],["Madhavaram","North Chennai"],["Madhavaram Milk Colony","North Chennai"],["M.K.B. Nagar","North Chennai"],["Manali","North Chennai"],["Manali New Town","North Chennai"],["Manjambakkam","North Chennai"],["Mannadi","North Chennai"],["Mathur (Mathur MMDA, Periya Mathur, China Mathur) North Madras","North Chennai"],["Minjur","North Chennai"],["Moolakadai","North Chennai"],["Naravarikuppam","North Chennai"],["New Washermenpet","North Chennai"],["Old Washermenpet","North Chennai"],["Otteri","North Chennai"],["Park Town","North Chennai"],["Parry's Corner","North Chennai"],["Pattalam","North Chennai"],["Perambur","North Chennai"],["Periamet","North Chennai"],["Ponniammanmedu","North Chennai"],["Pulianthope","North Chennai"],["Puzhal","North Chennai"],["Red Hills","North Chennai"],["Royapuram","North Chennai"],["Selavoyal","North Chennai"],["Sembiam","North Chennai"],["Surapet","North Chennai"],["T.V.K. Nagar","North Chennai"],["Tiruvottiyur","North Chennai"],["Tondiarpet","North Chennai"],["Vallalar Nagar","North Chennai"],["Villivakkam","North Chennai"],["Vyasarpadi","North Chennai"],["Adambakkam","South Chennai"],["Adyar","South Chennai"],["Alandur","South Chennai"],["Besant Nagar","South Chennai"],["Chetpet","South Chennai"],["Chromepet","South Chennai"],["Egmore","South Chennai"],["Gopalapuram","South Chennai"],["Guindy","South Chennai"],["Hastinapuram","South Chennai"],["Injambakkam","South Chennai"],["Irumbuliyur","South Chennai"],["Kadaperi","South Chennai"],["Keelkattalai","South Chennai"],["Kolappakkam","South Chennai"],["Kottivakkam","South Chennai"],["Kovilambakkam","South Chennai"],["Madipakkam","South Chennai"],["Mambakkam","South Chennai"],["Medavakkam","South Chennai"],["Mudichur","South Chennai"],["Mylapore","South Chennai"],["Nagalkeni","South Chennai"],["Nanganallur","South Chennai"],["Neelankarai","South Chennai"],["Palavakkam","South Chennai"],["Pallavaram","South Chennai"],["Pallikaranai","South Chennai"],["Pammal","South Chennai"],["Pazhavanthangal","South Chennai"],["Peerkankaranai","South Chennai"],["Perungalathur","South Chennai"],["Perungudi","South Chennai"],["Pozhichur","South Chennai"],["Pudupet","South Chennai"],["Saidapet","South Chennai"],["Selaiyur","South Chennai"],["Sholinganallur","South Chennai"],["Tambaram","South Chennai"],["Taramani","South Chennai"],["Teynampet","South Chennai"],["Thiruvanmiyur","South Chennai"],["Thoraipakkam","South Chennai"],["Thousand Lights","South Chennai"],["Triplicane","South Chennai"],["T. Nagar","South Chennai"],["Vandalur","South Chennai"],["Varadharajapuram","South Chennai"],["Velachery","South Chennai"],["West Mambalam","South Chennai"],["Alapakkam","West Chennai"],["Alwarthirunagar","West Chennai"],["Ambattur","West Chennai"],["Aminjikarai","West Chennai"],["Arumbakkam","West Chennai"],["Ashok Nagar","West Chennai"],["Avadi","West Chennai"],["Ayanavaram","West Chennai"],["Ayappakkam","West Chennai"],["CMDA Colony","West Chennai"],["Defence Colony","West Chennai"],["Gerugambakkam","West Chennai"],["Iyyapanthangal","West Chennai"],["Karambakkam","West Chennai"],["K.K. Nagar","West Chennai"],["Korattur","West Chennai"],["Kovur","West Chennai"],["Koyambedu","West Chennai"],["Kundrathur","West Chennai"],["Maduravoyal","West Chennai"],["Mangadu","West Chennai"],["Mannurpet","West Chennai"],["M.G.R. Garden","West Chennai"],["M.G.R. Nagar","West Chennai"],["Mogappair","West Chennai"],["Mowlivakkam","West Chennai"],["Mugalivakkam","West Chennai"],["Nandambakkam","West Chennai"],["Nerkundrum","West Chennai"],["Nesapakkam","West Chennai"],["Nolambur","West Chennai"],["Padi","West Chennai"],["Pattabiram","West Chennai"],["Poonamallee","West Chennai"],["Porur","West Chennai"],["Pudur","West Chennai"],["Ramapuram","West Chennai"],["Saligramam","West Chennai"],["Sikkarayapuram","West Chennai"],["Thirumangalam","West Chennai"],["Thirumazhisai","West Chennai"],["Thirumullaivayal","West Chennai"],["Thirunindravur","West Chennai"],["Thiruverkadu","West Chennai"],["Vadapalani","West Chennai"],["Valasaravakkam","West Chennai"],["Virugambakkam","West Chennai"]];
var LOC_OTHER = '__other';
var DEFAULT_EXPENSE_TYPES = ['Salary','Crew wages','Fuel','Food & refreshments','Equipment rental','Miscellaneous','Additional expenses'];
var NEW_TYPE_CHIP = '+ New type';
function browserTz(){ try{ return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Kolkata'; }catch(e){ return 'Asia/Kolkata'; } }
// The app's own name. Each business's name (More → Business name) is used on cards and posters instead,
// so nothing here is specific to one business.
var APP_NAME = 'DJ Events Manager';
function bizName(){ return (DB && DB.settings && String(DB.settings.businessName||'').trim()) || ((VIEW_USER||ME||{}).orgName||'').trim() || APP_NAME; }
var CAL_METHODS = [
  {key:'google', label:'Google Calendar'},
  {key:'google-classic', label:'Google Calendar (classic link)'},
  {key:'ics', label:'Phone calendar app (.ics file)'}
];
// Default resource groups. The owner can rename them, add new groups and move items between them
// (DB.settings.resourceGroups). "alloc" decides which booking list a group's items go into:
// equipment and transport feed the margin and coverage numbers; everything else is "other".
var RESOURCE_TYPES = [
  {key:'equipment', label:'Equipment', alloc:'equipment'},
  {key:'transport', label:'Transport', alloc:'transport'},
  {key:'crew', label:'Crew', alloc:'other'},
  {key:'other', label:'Other', alloc:'other'}
];
var RES_ALLOC = [
  {key:'equipment', label:'Equipment', field:'equipmentResourceIds'},
  {key:'transport', label:'Transport', field:'transportResourceIds'},
  {key:'other', label:'Other / crew', field:'extraResourceIds'}
];
function resGroups(){
  var st = DB.settings;
  if(!Array.isArray(st.resourceGroups) || !st.resourceGroups.length)
    st.resourceGroups = RESOURCE_TYPES.map(function(t){ return {key:t.key, label:t.label, alloc:t.alloc}; });
  return st.resourceGroups;
}
function resGroup(key){ return resGroups().find(function(g){ return g.key===key; }) || null; }
// On the client confirmation, a group shows either all its items on the booking (packages do by default)
// or only items marked "share with client".
function groupCardAll(g){ return g ? (g.card ? g.card==='all' : g.alloc==='equipment') : false; }
function resGroupLabel(key){ var g = resGroup(key); return g ? g.label : (key||'Other'); }
var DEFAULT_ALLOC = {
  'Corporate Event': {equip:7500, transport:1500},
  'Wedding': {equip:6134, transport:1196},
  'Festival/Community': {equip:5568, transport:1129},
  'College Fest': {equip:4429, transport:886},
  'Birthday': {equip:4111, transport:956},
  'Sangeet': {equip:5000, transport:1000},
  'House Party': {equip:3500, transport:800},
  'Other': {equip:4000, transport:900}
};

/* ================================ UTIL ================================ */
function uid(prefix){ var base = Date.now().toString(36) + Math.random().toString(36).slice(2,8); return prefix ? (prefix+'-'+base) : base; }
function todayStr(){ return localDateTimeStr(new Date()).slice(0,10); }
function nowIso(){ return new Date().toISOString(); }
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g, function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
function fmtDate(d){ if(!d) return '—'; var dt=new Date(d+'T00:00:00'); if(isNaN(dt)) return d; return dt.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}); }
function fmtDateShort(d){ if(!d) return '—'; var dt=new Date(d+'T00:00:00'); if(isNaN(dt)) return d; return dt.toLocaleDateString('en-IN',{day:'numeric',month:'short'}); }
function fmtDateTime(iso){ if(!iso) return '—'; var dt=new Date(iso), tz = (typeof bizTz==='function') ? bizTz() : undefined;
  try{ return dt.toLocaleDateString('en-IN',{day:'numeric',month:'short',timeZone:tz}) + ', ' + dt.toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit',timeZone:tz}); }
  catch(e){ return dt.toLocaleDateString('en-IN',{day:'numeric',month:'short'}) + ', ' + dt.toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'}); } }
function fmtMoney(n){ n = Number(n)||0; return (n<0?'-':'') + '₹' + Math.abs(n).toLocaleString('en-IN',{maximumFractionDigits:0}); }
function initials(name){ if(!name) return '?'; var parts=name.trim().split(/\s+/); return (parts[0][0]+(parts[1]?parts[1][0]:'')).toUpperCase(); }
function localDateTimeStr(d){ function z(n){return (n<10?'0':'')+n;} return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate())+'T'+z(d.getHours())+':'+z(d.getMinutes()); }
function fmtTime(t){ if(!t) return ''; var p=String(t).split(':'); var d=new Date(2000,0,1,Number(p[0])||0,Number(p[1])||0); return d.toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'}); }
// Event start: Morning / Afternoon / Evening, or Other with a typed time. No end time.
var TIME_SLOTS = ['Morning','Afternoon','Evening','Other'];
var SLOT_TIME = {Morning:'09:00', Afternoon:'14:00', Evening:'18:00'}; // used only to place the event in a calendar
function slotText(slot, time){
  if(slot && slot!=='Other') return slot;
  return time ? fmtTime(time) : '';
}
function slotCalTime(slot, time){ return slot && slot!=='Other' ? SLOT_TIME[slot] : (time||''); }
function slotPickerHtml(pfx, label, slot, time, optional){
  return '<div class="field"><label>'+label+(optional?' <span style="opacity:.6">(optional)</span>':'')+'</label>' + chips(pfx+'Slot', TIME_SLOTS, slot||'') +
    '<div id="'+pfx+'SlotTime_wrap" style="margin-top:10px;'+(slot==='Other'?'':'display:none;')+'"><input type="time" id="'+pfx+'SlotTime" value="'+esc(slot==='Other'?(time||''):'')+'" aria-label="Start time"></div></div>';
}
function wireSlotPicker(pfx){
  wireChips(pfx+'Slot', false, function(v){ document.getElementById(pfx+'SlotTime_wrap').style.display = v==='Other' ? '' : 'none'; });
}
function readSlotPicker(pfx){
  var s = getChipValue(pfx+'Slot', false) || '';
  return {slot:s, time: s==='Other' ? document.getElementById(pfx+'SlotTime').value : ''};
}
function dateInTz(d, tz){
  try{ return new Intl.DateTimeFormat('en-CA',{timeZone:tz, year:'numeric', month:'2-digit', day:'2-digit'}).format(d); }
  catch(e){ return localDateTimeStr(d).slice(0,10); }
}
function clamp(n,a,b){ return Math.max(a,Math.min(b,n)); }
/* ---- Follow-up times are wall-clock times in the business's timezone (More → Calendar → "Event times are
   in"), so an IST business sees and sets IST times on any phone. New follow-ups default to the
   "Default follow-up time" set there (10:00 unless changed), whatever time of day the event is. ---- */
function bizTz(){ return (typeof DB!=='undefined' && DB && DB.settings && DB.settings.calendar && DB.settings.calendar.timezone) || browserTz(); }
function followupDefaultTime(){ var t = DB && DB.settings && DB.settings.calendar && DB.settings.calendar.followupTime; return /^\d{2}:\d{2}$/.test(t||'') ? t : '10:00'; }
function timeInTz(d, tz){
  try{ var p = {}; new Intl.DateTimeFormat('en-GB',{timeZone:tz, hourCycle:'h23', hour:'2-digit', minute:'2-digit'}).formatToParts(d).forEach(function(x){ p[x.type] = x.value; }); return p.hour+':'+p.minute; }
  catch(e){ return localDateTimeStr(d).slice(11,16); }
}
function addDaysStr(ds, n){ var p = ds.split('-').map(Number), d = new Date(Date.UTC(p[0], p[1]-1, p[2] + n)); return d.toISOString().slice(0,10); }
function todayInBiz(){ return dateInTz(new Date(), bizTz()); }
// date "YYYY-MM-DD" + time "HH:MM" in the business timezone -> ISO instant
function bizDateTimeToIso(ds, ts){ return zonedTimeToDate(ds, ts || followupDefaultTime(), bizTz()).toISOString(); }
// Date + time boxes for a follow-up, with quick-pick days. dateVal '' = no follow-up (when optional).
function fuWhenHtml(pfx, dateVal, timeVal, optional){
  var today = todayInBiz();
  var quick = [['Tomorrow',1],['In 2 days',2],['In 3 days',3],['Next week',7]];
  return '<div class="field"><label>Remind me on'+(optional?' <span style="opacity:.6">(optional)</span>':'')+'</label>' +
    '<div style="display:flex;gap:8px;"><input type="date" id="'+pfx+'Day" value="'+esc(dateVal||'')+'" min="'+today+'" style="flex:1.4;"><input type="time" id="'+pfx+'Time" value="'+esc(timeVal||followupDefaultTime())+'" style="flex:1;"></div>' +
    '<div class="chipwrap" style="margin-top:8px;">'+quick.map(function(q){ return '<button type="button" class="chip" data-days="'+q[1]+'">'+q[0]+'</button>'; }).join('')+'</div>' +
    '<div class="hint">Time is '+esc(bizTz())+' time. New reminders start at your default follow-up time ('+fmtTime(followupDefaultTime())+'), set in More → Calendar.</div></div>';
}
function wireFuWhen(pfx, onChange){
  var day = document.getElementById(pfx+'Day'), tm = document.getElementById(pfx+'Time');
  day.parentNode.parentNode.querySelectorAll('[data-days]').forEach(function(b){
    b.onclick = function(){ day.value = addDaysStr(todayInBiz(), Number(b.dataset.days)); if(!tm.value) tm.value = followupDefaultTime(); if(onChange) onChange(); };
  });
  [day, tm].forEach(function(el){ el.addEventListener('input', function(){ if(onChange) onChange(); }); el.addEventListener('change', function(){ if(onChange) onChange(); }); });
}
function readFuWhen(pfx){
  var d = document.getElementById(pfx+'Day').value, t = document.getElementById(pfx+'Time').value || followupDefaultTime();
  return d ? bizDateTimeToIso(d, t) : '';
}
function daysBetween(a,b){ return Math.round((new Date(b)-new Date(a))/86400000); }

function toast(msg){
  var wrap = document.getElementById('toastWrap');
  var t = document.createElement('div'); t.className='toast'; t.textContent=msg;
  wrap.appendChild(t);
  setTimeout(function(){ t.style.transition='opacity .3s'; t.style.opacity='0'; setTimeout(function(){ t.remove(); },300); }, 2400);
}

function confirmModal(opts){
  // opts: {title, message, warn, okText, cancelText, danger, onOk}
  var back = document.getElementById('modalBack');
  var box = document.getElementById('modalBox');
  box.innerHTML =
    '<h3>'+esc(opts.title)+'</h3>' +
    (opts.warn ? '<div class="warnbox">'+esc(opts.warn)+'</div>' : '') +
    '<p>'+esc(opts.message||'')+'</p>' +
    '<div class="btnrow">' +
      '<button class="btn ghost" id="mCancel">'+esc(opts.cancelText||'Cancel')+'</button>' +
      '<button class="btn '+(opts.danger?'danger':'primary')+'" id="mOk">'+esc(opts.okText||'Confirm')+'</button>' +
    '</div>';
  back.hidden = false;
  document.getElementById('mCancel').onclick = function(){ back.hidden = true; if(opts.onCancel) opts.onCancel(); };
  document.getElementById('mOk').onclick = function(){ back.hidden = true; opts.onOk && opts.onOk(); };
}
function closeModal(){ document.getElementById('modalBack').hidden = true; }

/* ================================ SERVER API ================================ */
// All data lives on the server (Netlify Database), one private workspace per account.
// The app still edits an in-memory `DB` object exactly as before; saveData() syncs it up.
var DB = null; // in-memory mirror of the workspace being viewed
var ME = null; // signed-in account {id, username, email, role, status}
var IS_ADMIN = false;
var VIEW_USER = null; // admin only: {id, username} when viewing someone else's workspace
var LAST_USER_ID = null;
var DATA_VERSION = 0;
var SAVE_TIMER = null, SAVE_RETRY = null, SAVE_INFLIGHT = null, SAVE_DIRTY = false;
var FU_TIMER = null;

function api(method, path, body, opts){
  opts = opts || {};
  var init = {method:method, credentials:'same-origin', headers:{'Accept':'application/json'}};
  if(body !== undefined){ init.headers['Content-Type'] = 'application/json'; init.body = JSON.stringify(body); }
  if(opts.keepalive) init.keepalive = true;
  function parse(res){
    return res.json().catch(function(){ return {}; }).then(function(j){ return {ok:res.ok, status:res.status, body:j||{}}; });
  }
  return fetch(path, init).then(function(res){
    // The session cookie is short-lived; refresh it once and retry before giving up.
    if(res.status===401 && !opts.retried && window.ReyAuth && path.indexOf("/api/auth/")!==0){
      return window.ReyAuth.refresh().then(function(ok){
        if(ok) return api(method, path, body, Object.assign({}, opts, {retried:true}));
        return parse(res);
      });
    }
    return parse(res);
  });
}

function workspaceUrl(){ return '/api/data' + (VIEW_USER ? ('?user='+encodeURIComponent(VIEW_USER.id)) : ''); }

function loadWorkspace(){
  return api('GET', workspaceUrl()).then(function(r){
    if(!r.ok) throw r;
    DATA_VERSION = r.body.version || 0;
    CLIENT_IDS_ADDED = false;
    var d = r.body.data ? migrateData(r.body.data) : null;
    if(d && CLIENT_IDS_ADDED){
      CLIENT_IDS_ADDED = false;
      setTimeout(function(){ if(DB===d) saveData(); }, 0); // keep the IDs given to older records
    }
    return d;
  });
}

function setSyncError(msg){
  var el = document.getElementById('syncErr');
  if(!el) return;
  el.textContent = msg || '';
  el.hidden = !msg;
}

/* ================================ STORAGE ================================ */
function defaultData(){
  return {
    createdAt: nowIso(),
    inquiries: [], followups: [], bookings: [], resources: [], expenses: [],
    settings: {
      expenseTypes: DEFAULT_EXPENSE_TYPES.slice(),
      calendar: {method:'google', account:'', timezone: browserTz(), defaultDurationHrs: 5, followupTime: '10:00'},
      businessName: '', ownerName: '',
      equipmentTotalInvestment: 800000, equipmentCycleYears: 4, equipmentAlreadyRecovered: 0, equipmentAcquiredYear: 2015,
      transportTotalInvestment: 1100000, transportCycleYears: 7, transportAlreadyRecovered: 0, transportAcquiredYear: 2024,
      eventTypeAlloc: JSON.parse(JSON.stringify(DEFAULT_ALLOC)),
      notifPermAsked: false
    }
  };
}

function migrateData(d){
  d.inquiries = d.inquiries || []; d.followups = d.followups || []; d.bookings = d.bookings || []; d.resources = d.resources || [];
  d.settings = d.settings || {};
  var def = defaultData().settings;
  for(var k in def){ if(!(k in d.settings)) d.settings[k] = def[k]; }
  d.expenses = d.expenses || [];
  if(!Array.isArray(d.settings.expenseTypes)) d.settings.expenseTypes = DEFAULT_EXPENSE_TYPES.slice();
  if(!d.settings.calendar || typeof d.settings.calendar!=='object') d.settings.calendar = {};
  for(var c in def.calendar){ if(!(c in d.settings.calendar)) d.settings.calendar[c] = def.calendar[c]; }
  d.resources.forEach(function(r){ delete r.flow; delete r.amount; r.shareWithClient = !!r.shareWithClient; }); // money in/out was tried and removed
  if(!Array.isArray(d.settings.resourceGroups) || !d.settings.resourceGroups.length)
    d.settings.resourceGroups = RESOURCE_TYPES.map(function(t){ return {key:t.key, label:t.label, alloc:t.alloc}; });
  d.resources.forEach(function(r){
    if(!d.settings.resourceGroups.some(function(g){ return g.key===r.type; })){
      var fb = d.settings.resourceGroups.filter(function(g){ return g.alloc==='other'; }).pop() || d.settings.resourceGroups[0];
      r.type = fb.key;
    }
  });
  d.bookings.forEach(function(b){
    b.payments = Array.isArray(b.payments) ? b.payments : [];
    b.discounts = Array.isArray(b.discounts) ? b.discounts : [];
    // Allocation used to be one equipment + one transport; it's now a list of each.
    if(!Array.isArray(b.equipmentResourceIds)) b.equipmentResourceIds = b.equipmentResourceId ? [b.equipmentResourceId] : [];
    if(!Array.isArray(b.transportResourceIds)) b.transportResourceIds = b.transportResourceId ? [b.transportResourceId] : [];
    delete b.equipmentResourceId; delete b.transportResourceId;
    if(!Array.isArray(b.extraResourceIds)) b.extraResourceIds = [];
    if(!b.allocCustom || typeof b.allocCustom!=='object') b.allocCustom = {};
    ['equipment','transport','other'].forEach(function(k){ if(typeof b.allocCustom[k]!=='string') b.allocCustom[k] = ''; });
    delete b.allocCharges;
    ['equipmentResourceIds','transportResourceIds','extraResourceIds'].forEach(function(f){
      b[f] = b[f].filter(function(id){ return d.resources.some(function(r){return r.id===id;}); });
    });
  });
  d.inquiries.forEach(function(i){ syncInquiryStatus(i, d); if(!i.eventSlot && i.eventTime) i.eventSlot = 'Other'; });
  d.bookings.forEach(function(b){ if(!b.startSlot && b.startTime) b.startSlot = 'Other'; });
  if(assignClientIds(d) > 0) CLIENT_IDS_ADDED = true;
  return d;
}
var CLIENT_IDS_ADDED = false;

/* ================================ CLIENT IDs ================================
   Every client gets an ID (CL-0001, CL-0002 …). A new client gets the next number when the inquiry is
   saved; a repeat client is linked to an existing ID picked from a list ranked by how closely the name
   (and phone) matches. Bookings carry their inquiry's ID. Records saved before IDs existed are given
   one on load: same phone number = same client; a Repeat Client inquiry with no phone match is also
   matched on the same full name (with no conflicting phone). Placeholder phones are ignored. */
// Last 10 digits; placeholder numbers (1111111111, 0000000000, 1234567890 …) count as no phone.
function normPhone(p){
  var d = String(p||'').replace(/\D/g,''); if(d.length<10) return '';
  d = d.slice(-10);
  return (/^(\d)\1+$/.test(d) || d==='1234567890' || d==='0123456789' || d==='9876543210') ? '' : d;
}
function normName(n){ return String(n||'').toLowerCase().replace(/[^a-z0-9\u0B80-\u0BFF]+/g,' ').replace(/\s+/g,' ').trim(); }
function clientIdNum(id){ var m = /^CL-(\d+)$/.exec(String(id||'')); return m ? Number(m[1]) : 0; }
function fmtClientId(n){ return 'CL-' + ('000'+n).slice(-4); }
function nextClientId(d){
  d = d || DB;
  var max = Number(d.settings.clientSeq)||0;
  d.inquiries.concat(d.bookings).forEach(function(r){ max = Math.max(max, clientIdNum(r.clientId)); });
  d.settings.clientSeq = max + 1;
  return fmtClientId(max + 1);
}
function assignClientIds(d){
  var byPhone = {}, byName = {}, added = 0;
  function remember(r){
    if(!r.clientId) return;
    var p = normPhone(r.phone), n = normName(r.name);
    if(p && !byPhone[p]) byPhone[p] = r.clientId;
    if(n && !byName[n]) byName[n] = {id:r.clientId, phone:p};
  }
  function find(r, byNameToo){
    var p = normPhone(r.phone), n = normName(r.name);
    if(p && byPhone[p]) return byPhone[p];
    if(!byNameToo) return '';
    var hit = n ? byName[n] : null;
    if(hit && (!p || !hit.phone || hit.phone===p)) return hit.id;
    return '';
  }
  d.inquiries.forEach(remember); d.bookings.forEach(remember);
  var key = function(r, dateField){ return String(r[dateField]||'') + '|' + String(r.createdAt||'') + '|' + String(r.id||''); };
  d.inquiries.filter(function(i){ return !i.clientId; })
    .sort(function(a,b){ return key(a,'inquiryDate').localeCompare(key(b,'inquiryDate')); })
    .forEach(function(i){ i.clientId = find(i, i.inquiryType==='Repeat Client') || nextClientId(d); remember(i); added++; });
  d.bookings.filter(function(b){ return !b.clientId; })
    .sort(function(a,b){ return key(a,'bookingDate').localeCompare(key(b,'bookingDate')); })
    .forEach(function(b){
      var inq = b.inquiryId ? d.inquiries.find(function(x){ return x.id===b.inquiryId; }) : null;
      b.clientId = (inq && inq.clientId) || find(b, true) || nextClientId(d); remember(b); added++;
    });
  return added;
}
// One entry per client ID: the latest name/phone used, and how many inquiries and bookings it has.
function clientDirectory(){
  var map = {};
  function add(r, kind, when){
    if(!r.clientId) return;
    var c = map[r.clientId] || (map[r.clientId] = {id:r.clientId, name:'', phone:'', phones:{}, inquiries:0, bookings:0, referrals:0, last:''});
    c[kind]++;
    [r.phone, r.altPhone].forEach(function(x){ var n = normPhone(x); if(n) c.phones[n] = true; });
    if(String(when||'') >= c.last){ c.last = String(when||''); if(r.name) c.name = r.name; if(r.phone) c.phone = r.phone; }
  }
  DB.inquiries.forEach(function(i){ add(i, 'inquiries', i.inquiryDate || i.createdAt); });
  DB.bookings.forEach(function(b){ if(isLiveBooking(b)) add(b, 'bookings', b.bookingDate || b.createdAt); });
  DB.inquiries.forEach(function(i){ if(i.referredByClientId && map[i.referredByClientId]) map[i.referredByClientId].referrals++; });
  return Object.keys(map).map(function(k){ return map[k]; });
}
function clientSummary(id){
  var c = clientDirectory().find(function(x){ return x.id===id; });
  return c ? (c.inquiries+' inquir'+(c.inquiries===1?'y':'ies')+' · '+c.bookings+' booking'+(c.bookings===1?'':'s') +
    (c.referrals ? ' · referred '+c.referrals : '')) : '';
}
// 0..1 similarity of two names: the better of whole-name letter-pair overlap and word overlap.
function nameSimilarity(a, b){
  a = normName(a); b = normName(b);
  if(!a || !b) return 0;
  if(a===b) return 1;
  function pairs(t){ t = t.replace(/ /g,''); var out = {}, n = 0; for(var i=0;i<t.length-1;i++){ var k = t.substr(i,2); out[k] = (out[k]||0)+1; n++; } return {map:out, n:n}; }
  var pa = pairs(a), pb = pairs(b), inter = 0;
  for(var k in pa.map){ if(pb.map[k]) inter += Math.min(pa.map[k], pb.map[k]); }
  var dice = (pa.n + pb.n) ? 2*inter/(pa.n + pb.n) : 0;
  var wa = a.split(' '), wb = b.split(' '), common = 0;
  wa.forEach(function(w){ if(w.length>1 && wb.some(function(x){ return x===w || (w.length>2 && x.indexOf(w)===0) || (x.length>2 && w.indexOf(x)===0); })) common++; });
  var words = common / Math.max(wa.length, wb.length);
  return Math.max(dice, words);
}
// Closest first: name similarity (to the client name or to what's typed in the search box), +1 for the
// same phone, +2 when the search text appears in the ID, name or phone. Ties go to the newest ID.
function rankClients(name, phone, query, dir){
  var p = normPhone(phone), q = String(query||'').trim().toLowerCase(), qd = q.replace(/\D/g,'');
  return (dir || clientDirectory()).map(function(c){
    var s = Math.max(nameSimilarity(name, c.name), q ? nameSimilarity(q, c.name) : 0);
    if(p && c.phones && c.phones[p]) s += 1;
    if(q && (c.id.toLowerCase().indexOf(q)>-1 || String(c.name).toLowerCase().indexOf(q)>-1 || (qd.length>=3 && String(c.phone).replace(/\D/g,'').indexOf(qd)>-1))) s += 2;
    return {c:c, score:s};
  }).sort(function(x,y){ return (y.score - x.score) || y.c.id.localeCompare(x.c.id); });
}
function clientById(id){ return id ? (clientDirectory().find(function(c){ return c.id===id; }) || null) : null; }

/* ---- Client ID picker, used for "Repeat client" (which client is this?) and "Referred by" (who sent
   them?). A search box plus the closest matches as a tappable list; the last row is the "not in the
   list" choice. state.sel is a client ID, '__new', or ''. ---- */
function clientPickerHtml(pfx, label, hint){
  return '<div class="field" id="'+pfx+'Wrap" style="display:none;"><label>'+label+'</label>' +
    '<input type="text" id="'+pfx+'Filter" placeholder="Search by name, ID or phone" autocomplete="off" style="margin-bottom:8px;">' +
    '<div class="clientpick" id="'+pfx+'List" role="listbox" aria-label="'+esc(label)+'"></div>' +
    '<div class="hint">'+hint+'</div></div>';
}
function wireClientPicker(pfx, o){
  var state = {sel: o.selected || ''};
  var list = document.getElementById(pfx+'List'), filt = document.getElementById(pfx+'Filter');
  function row(id, avatar, title, sub){
    var on = state.sel===id;
    return '<div class="list-row'+(on?' sel':'')+'" role="option" aria-selected="'+on+'" tabindex="0" data-id="'+esc(id)+'">' +
      '<div class="avatar">'+esc(avatar)+'</div>' +
      '<div class="row-main"><div class="row-title">'+esc(title)+'</div><div class="row-sub">'+esc(sub)+'</div></div>' +
      '<span class="pickmark" aria-hidden="true">&#10003;</span></div>';
  }
  function draw(){
    var dir = clientDirectory().filter(function(c){ return !o.exclude || o.exclude.indexOf(c.id)===-1; });
    var ranked = rankClients(o.getName ? o.getName() : '', o.getPhone ? o.getPhone() : '', filt.value, dir).slice(0, 8);
    if(state.sel && state.sel!=='__new' && !ranked.some(function(x){ return x.c.id===state.sel; })){
      var cur = dir.find(function(c){ return c.id===state.sel; }); if(cur) ranked.unshift({c:cur});
    }
    var html = ranked.map(function(x){
      var c = x.c;
      return row(c.id, String(clientIdNum(c.id)), c.id+' · '+(c.name||'—'),
        (c.phone||'no phone')+' · '+c.inquiries+' inq · '+c.bookings+' booked');
    }).join('');
    if(!ranked.length) html += '<div class="hint" style="padding:10px 4px;margin:0;">No clients yet.</div>';
    var newRow = row('__new', '+', o.newLabel, o.newSub);
    html = o.newFirst ? newRow + html : html + newRow;
    list.innerHTML = html;
    Array.prototype.forEach.call(list.querySelectorAll('.list-row'), function(el){
      var pick = function(){ state.sel = el.getAttribute('data-id'); draw(); if(o.onChange) o.onChange(state.sel); };
      el.onclick = pick;
      el.onkeydown = function(e){ if(e.key==='Enter' || e.key===' '){ e.preventDefault(); pick(); } };
    });
  }
  filt.addEventListener('input', draw);
  state.draw = draw;
  return state;
}
// Best existing match for a name/phone, only when it is a strong one (same phone or near-identical name).
function strongClientMatch(name, phone){
  var top = rankClients(name, phone, '')[0];
  return top && top.score >= 0.85 ? top.c.id : '';
}

// Debounced: rapid edits are bundled into one save shortly after the last change.
function saveData(){
  if(!DB) return;
  SAVE_DIRTY = true;
  clearTimeout(SAVE_TIMER);
  SAVE_TIMER = setTimeout(flushSave, 500);
}
function scheduleRetry(){
  clearTimeout(SAVE_RETRY);
  SAVE_RETRY = setTimeout(function(){ if(SAVE_DIRTY) flushSave(); }, 5000);
}
function flushSave(){
  clearTimeout(SAVE_TIMER); SAVE_TIMER = null;
  if(SAVE_INFLIGHT) return SAVE_INFLIGHT.then(flushSave);
  if(!SAVE_DIRTY || !DB) return Promise.resolve(true);
  SAVE_DIRTY = false;
  var p = api('PUT', workspaceUrl(), {data: DB, version: DATA_VERSION}).then(function(r){
    SAVE_INFLIGHT = null;
    if(r.ok){ DATA_VERSION = r.body.version; setSyncError(''); return true; }
    if(r.status===409){
      // Saved elsewhere first (another device, or the admin) — switch to the newest copy.
      DB = migrateData(r.body.data || defaultData()); DATA_VERSION = r.body.version || 0;
      setSyncError(''); refreshAfterDataSwap();
      toast('This data was just updated elsewhere — showing the latest. Please redo your last change.');
      return true;
    }
    SAVE_DIRTY = true;
    if(r.status===401){ sessionExpired(); return false; }
    setSyncError('Not saved'+(r.body.error ? ': '+r.body.error : '')+' — retrying…'); scheduleRetry();
    return false;
  }, function(){
    SAVE_INFLIGHT = null; SAVE_DIRTY = true;
    setSyncError('Offline — changes not saved yet. Retrying…'); scheduleRetry();
    return false;
  });
  SAVE_INFLIGHT = p;
  return p;
}

// Accounts with an organisation name get "DJ Events - <org>"; older accounts keep the business name from Settings.
function renderHeaderTitle(){
  var who = VIEW_USER || ME;
  var org = who && who.orgName ? String(who.orgName).trim() : '';
  var title = org ? ('DJ Events - '+org) : ((DB && DB.settings.businessName) || APP_NAME);
  document.getElementById('topBusinessName').textContent = title;
  var sb = document.getElementById('sideBizName'); if(sb) sb.textContent = title;
  var ini = ME ? initials(ME.username) : '?';
  var av = document.getElementById('topAvatar'); if(av){ av.textContent = ini; av.title = ME ? ME.username+' · account' : ''; }
  var su = document.getElementById('sideUser');
  if(su && ME) su.innerHTML = '<div class="avatar">'+esc(ini)+'</div><div class="su"><b>'+esc(ME.username)+(IS_ADMIN?' · admin':'')+'</b><span>'+esc(ME.email||'')+'</span><span>'+esc(title)+'</span></div>';
  renderSideNav();
}

function refreshAfterDataSwap(){
  if(!DB) return;
  renderHeaderTitle();
  if(!document.getElementById('sheetRoot').hidden) closeSheet();
  if(renderers[currentTab]) renderers[currentTab]();
  checkFollowupsDue(true);
}

/* ---- Refresh: save anything pending, then fetch the latest copy from the server and redraw.
   Used by pull-to-refresh, Quick actions → Refresh, and when you come back to the app. ---- */
var LAST_SYNC = Date.now(), REFRESHING = null;
function refreshNow(quiet){
  if(!DB || !ME) return Promise.resolve(false);
  if(REFRESHING) return REFRESHING;
  REFRESHING = flushSave().then(function(){ return loadWorkspace(); }).then(function(d){
    REFRESHING = null; LAST_SYNC = Date.now();
    if(d){ DB = d; }
    renderSideNav(); renderSideMonth();
    if(renderers[currentTab]) renderers[currentTab]();
    renderHeaderTitle(); checkFollowupsDue(true); setSyncError('');
    if(IS_ADMIN) loadAdminCounts();
    if(navigator.serviceWorker && navigator.serviceWorker.getRegistration) navigator.serviceWorker.getRegistration().then(function(r){ if(r) r.update(); }).catch(function(){});
    if(!quiet) toast('Up to date');
    return true;
  }).catch(function(){
    REFRESHING = null;
    if(!quiet) toast('Couldn\'t refresh — check your connection');
    return false;
  });
  return REFRESHING;
}
// Coming back to the app after a minute or more: quietly fetch the latest (another device may have changed it).
document.addEventListener('visibilitychange', function(){
  if(document.visibilityState==='visible' && Date.now()-LAST_SYNC > 60000 && document.getElementById('sheetRoot').hidden) refreshNow(true);
});

// Pull down at the top of any screen to refresh. The page itself never scrolls (only the screen
// under the top bar does), so the browser's own pull-to-refresh can't fire; this replaces it.
function wirePullToRefresh(){
  var ind = document.getElementById('ptr');
  var TRIGGER = 70, startY = null, dy = 0, view = null;
  function reset(){ ind.style.transform = 'translate(-50%,-60px)'; ind.style.opacity = '0'; ind.classList.remove('ready','spin'); }
  document.querySelectorAll('.view').forEach(function(v){
    v.addEventListener('touchstart', function(e){
      if(REFRESHING || v.scrollTop > 0 || e.touches.length !== 1){ startY = null; return; }
      startY = e.touches[0].clientY; dy = 0; view = v;
    }, {passive:true});
    v.addEventListener('touchmove', function(e){
      if(startY===null || view!==v) return;
      dy = e.touches[0].clientY - startY;
      if(v.scrollTop > 0 || dy <= 0){ reset(); return; }
      var pull = Math.min(dy*0.55, 110);
      ind.style.transform = 'translate(-50%,'+(pull-40)+'px)'; ind.style.opacity = String(Math.min(pull/TRIGGER,1));
      ind.classList.toggle('ready', dy*0.55 >= TRIGGER);
      ind.querySelector('span').textContent = dy*0.55 >= TRIGGER ? 'Release to refresh' : 'Pull to refresh';
    }, {passive:true});
    v.addEventListener('touchend', function(){
      if(startY===null) return;
      var go = dy*0.55 >= TRIGGER && v.scrollTop <= 0;
      startY = null;
      if(!go){ reset(); return; }
      ind.classList.add('spin'); ind.querySelector('span').textContent = 'Refreshing…';
      ind.style.transform = 'translate(-50%,24px)'; ind.style.opacity = '1';
      refreshNow(true).then(function(ok){
        ind.querySelector('span').textContent = ok ? 'Up to date ✓' : 'Couldn\'t refresh';
        ind.classList.remove('spin');
        setTimeout(reset, 700);
      });
    }, {passive:true});
  });
  reset();
}

function seedSampleData(){
  var d = defaultData();
  d.resources = [
    {id:uid('RES'), type:'equipment', name:'Setup 1', notes:'Full DJ + lighting rig', active:true, createdAt:nowIso(), sample:true},
    {id:uid('RES'), type:'equipment', name:'Setup 2', notes:'Full DJ + lighting rig', active:true, createdAt:nowIso(), sample:true},
    {id:uid('RES'), type:'equipment', name:'Setup 3', notes:'Full DJ + lighting rig', active:true, createdAt:nowIso(), sample:true},
    {id:uid('RES'), type:'transport', name:'Transport Vehicle 1', notes:'Tempo traveller', active:true, createdAt:nowIso(), sample:true},
    {id:uid('RES'), type:'crew', name:'Lead sound tech', notes:'', active:true, createdAt:nowIso(), sample:true},
    {id:uid('RES'), type:'crew', name:'Lighting assistant', notes:'', active:true, createdAt:nowIso(), sample:true}
  ];
  var today = new Date();
  function offset(days){ var t=new Date(today); t.setDate(t.getDate()+days); return t.toISOString().slice(0,10); }
  var sampleInq = [
    {name:'Priya Raman', eventType:'Wedding', channel:'Instagram', days:18, status:'open'},
    {name:'Karthik Studios (corp)', eventType:'Corporate Event', channel:'Google Search', days:4, status:'followup'},
    {name:'Divya & family', eventType:'Birthday', channel:'Friends & Family', days:-6, status:'converted'},
    {name:'Arun (college fest)', eventType:'College Fest', channel:'Walk-In / Repeat / Referral', days:30, status:'lost'}
  ];
  sampleInq.forEach(function(s){
    var id = uid('INQ');
    d.inquiries.push({
      id:id, createdAt:nowIso(), inquiryDate: offset(-3), name:s.name, phone:'98765 4'+Math.floor(1000+Math.random()*8999),
      altPhone:'', location:'Anna Nagar', area:'North Chennai', partyHall:'', eventType:s.eventType, channel:s.channel, inquiryType:'New Client',
      eventDate: offset(s.days), notes:'Sample inquiry — edit or delete freely.', status:s.status, sample:true
    });
    if(s.status==='followup'){
      d.followups.push({id:uid('FU'), inquiryId:id, dueAt: new Date(Date.now()+3*3600000).toISOString(), note:'Call back with quote', done:false, createdAt:nowIso(), sample:true});
    }
  });
  var convertedInq = d.inquiries.find(function(i){return i.status==='converted';});
  if(convertedInq){
    var alloc = DEFAULT_ALLOC[convertedInq.eventType] || DEFAULT_ALLOC.Other;
    d.bookings.push({
      id: uid('BK'), inquiryId: convertedInq.id, createdAt: nowIso(), bookingDate: offset(-5),
      eventDate: convertedInq.eventDate, eventType: convertedInq.eventType, name: convertedInq.name,
      phone: convertedInq.phone, altPhone:'', location: convertedInq.location, area: convertedInq.area, partyHall: convertedInq.partyHall, channel: convertedInq.channel,
      totalAmount: 9000, advanceAmount: 3000, advanceDate: offset(-5),
      payments:[{id:uid('PAY'), amount:3000, date:offset(-5), method:'UPI', note:'Advance payment', isAdvance:true}], discounts:[],
      equipmentResourceIds: [d.resources[0].id], transportResourceIds: [], extraResourceIds: [], allocCustom:{equipment:'',transport:'',other:''},
      status:'confirmed', calendarAdded:false, notes:'', sample:true
    });
  }
  return d;
}

/* ================================ AUTH ================================ */
function showAuth(){ document.getElementById('authScreen').hidden = false; document.body.classList.add('locked'); }
function hideAuth(){ document.getElementById('authScreen').hidden = true; document.body.classList.remove('locked'); }

function authMsg(opts){
  if(!opts || !opts.msg) return '';
  return '<div class="auth-msg '+(opts.tone||'info')+'">'+esc(opts.msg)+'</div>';
}
// Shows (or replaces) a message at the top of the auth card without wiping what was typed.
function authNotice(msg, tone){
  var card = document.getElementById('authCard'); if(!card) return;
  var el = card.querySelector('.auth-msg');
  if(!el){ el = document.createElement('div'); card.insertBefore(el, card.firstChild); }
  el.className = 'auth-msg '+(tone||'bad'); el.textContent = msg;
}
function authBusy(btn, busy, label){
  if(!btn) return;
  if(busy){ btn.dataset.label = btn.innerHTML; btn.disabled = true; btn.textContent = label || 'Please wait…'; }
  else { btn.disabled = false; if(btn.dataset.label) btn.innerHTML = btn.dataset.label; }
}
function onEnter(ids, btnId){
  ids.forEach(function(id){
    var el = document.getElementById(id);
    if(el) el.addEventListener('keydown', function(e){ if(e.key==='Enter'){ e.preventDefault(); document.getElementById(btnId).click(); } });
  });
}
function val(id){ var el = document.getElementById(id); return el ? el.value : ''; }

// Copies a request to the Netlify Form "admin-requests" so the admin gets an email notification.
function notifyAdminForm(fields){
  var body = new URLSearchParams(Object.assign({'form-name':'admin-requests'}, fields)).toString();
  return fetch('/__forms.html', {method:'POST', headers:{'Content-Type':'application/x-www-form-urlencoded'}, body:body}).catch(function(){});
}

function renderAuthScreen(mode, opts){
  mode = mode || 'login';
  opts = opts || {};
  showAuth();
  var card = document.getElementById('authCard');
  var sub = document.getElementById('authSub');
  var hint = document.getElementById('authHint');
  hint.hidden = !(mode==='login' || mode==='signup');

  if(mode==='loading'){
    sub.textContent = opts.sub || 'Loading your workspace…';
    card.innerHTML = '<div class="empty" style="padding:18px 8px;"><p>'+esc(opts.msg || 'Just a moment…')+'</p></div>';
    return;
  }

  if(mode==='signup'){
    sub.textContent = 'Create your private account. Your email is used for password resets.';
    card.innerHTML = authMsg(opts) +
      '<div class="field"><label>Choose a username</label><input type="text" id="suUser" autocomplete="username" autocapitalize="none" placeholder="e.g. dj-rey"></div>' +
      '<div class="field"><label>Organisation name</label><input type="text" id="suOrg" autocomplete="organization" maxlength="60" placeholder="e.g. Chennai Beats"></div>' +
      '<div class="field"><label>Email</label><input type="email" id="suEmail" autocomplete="email" placeholder="you@example.com"></div>' +
      '<div class="field"><label>Choose a password</label><input type="password" id="suPass1" autocomplete="new-password" placeholder="At least 8 characters"></div>' +
      '<div class="field"><label>Confirm password</label><input type="password" id="suPass2" autocomplete="new-password" placeholder="Re-enter password"></div>' +
      '<button class="btn primary" id="suBtn">Create account</button>' +
      '<div class="auth-toggle" style="margin-top:12px;"><span>Already have an account?</span><button id="toLoginBtn" type="button">Sign in</button></div>';
    document.getElementById('toLoginBtn').onclick = function(){ renderAuthScreen('login'); };
    onEnter(['suPass2'], 'suBtn');
    document.getElementById('suBtn').onclick = function(){
      var btn = this;
      var u = val('suUser').trim(), o = val('suOrg').trim(), e = val('suEmail').trim(), p1 = val('suPass1'), p2 = val('suPass2');
      if(!u){ toast('Enter a username'); return; }
      if(!/^[a-z0-9][a-z0-9._-]{2,29}$/i.test(u)){ authNotice('Username must be 3–30 characters: letters, numbers, dot, dash or underscore (no spaces).'); return; }
      if(!o){ authNotice('Enter your organisation name.'); return; }
      if(!e || e.indexOf('@')<0){ toast('Enter your email address'); return; }
      if(p1.length<8){ toast('Password must be at least 8 characters'); return; }
      if(p1!==p2){ toast("Passwords don't match"); return; }
      authBusy(btn, true, 'Creating account…');
      api('POST', '/api/auth/signup', {username:u, orgName:o, email:e, password:p1}).then(function(r){
        authBusy(btn, false);
        if(!r.ok){ authNotice(r.body.error || ('Could not create the account (error '+r.status+')')); return; }
        if(r.body.needsApproval) notifyAdminForm({topic:'new-account', username:u.toLowerCase(), email:e, message:'New account for '+o+' is waiting for approval.'});
        if(r.body.needsConfirmation){
          renderAuthScreen('login', {tone:'ok', msg:'Almost there! We sent a confirmation link to '+e+'. Click it to verify your email'+(r.body.needsApproval ? ' — then the admin will approve your account.' : ', then sign in here.')});
          return;
        }
        checkSession();
      }).catch(function(){ authBusy(btn, false); toast('Could not reach the server'); });
    };
    return;
  }

  if(mode==='forgot'){
    sub.textContent = 'Forgot your password? Pick how you want to reset it — your inquiries, bookings and payments are not touched.';
    card.innerHTML = authMsg(opts) +
      '<div class="field"><label>Username or email</label><input type="text" id="fgId" autocomplete="username" autocapitalize="none" value="'+esc(opts.identifier||'')+'"></div>' +
      '<button class="btn primary" id="fgBtn">Email me a reset link</button>' +
      '<div class="hint" style="margin:8px 0 16px;">The link goes to the email address on your account and lets you choose a new password.</div>' +
      '<button class="auth-option" id="fgAdminBtn" type="button"><b>No access to that email?</b><span>Ask the admin to reset your password for you.</span></button>' +
      '<div class="auth-toggle"><button id="backToLoginBtn" type="button">Back to sign in</button></div>';
    document.getElementById('backToLoginBtn').onclick = function(){ renderAuthScreen('login'); };
    document.getElementById('fgAdminBtn').onclick = function(){ renderAuthScreen('contact', {identifier: val('fgId').trim()}); };
    onEnter(['fgId'], 'fgBtn');
    document.getElementById('fgBtn').onclick = function(){
      var btn = this, id = val('fgId').trim();
      if(!id){ toast('Enter your username or email'); return; }
      authBusy(btn, true, 'Sending…');
      api('POST', '/api/auth/recover', {identifier:id}).then(function(r){
        authBusy(btn, false);
        if(!r.ok){ toast(r.body.error || 'Could not send the email'); return; }
        renderAuthScreen('login', {tone:'ok', identifier:id, msg:'If an account matches, a password reset link is on its way to its email. Open it on this device to set a new password.'});
      }).catch(function(){ authBusy(btn, false); toast('Could not reach the server'); });
    };
    return;
  }

  if(mode==='contact'){
    var idv = opts.identifier || (ME ? ME.username : '');
    var isEmail = idv.indexOf('@')>-1;
    sub.textContent = 'Send a message to the admin. They can reset your password or approve your account.';
    card.innerHTML = authMsg(opts) +
      '<div class="field"><label>Your username</label><input type="text" id="caUser" autocapitalize="none" value="'+esc(isEmail?'':idv)+'"></div>' +
      '<div class="field"><label>Your email</label><input type="email" id="caEmail" value="'+esc(isEmail?idv:(ME?ME.email:''))+'"></div>' +
      '<div class="field"><label>Message</label><textarea id="caMsg">'+esc(opts.message || 'Please reset my password.')+'</textarea></div>' +
      '<button class="btn primary" id="caBtn">Send to admin</button>' +
      '<div class="auth-toggle"><button id="backToLoginBtn" type="button">'+(ME ? 'Back' : 'Back to sign in')+'</button></div>';
    document.getElementById('backToLoginBtn').onclick = function(){ if(ME) checkSession(); else renderAuthScreen('login'); };
    document.getElementById('caBtn').onclick = function(){
      var btn = this;
      var f = {topic: opts.topic || 'password', username: val('caUser').trim(), email: val('caEmail').trim(), message: val('caMsg').trim()};
      if(!f.username && !f.email){ toast('Enter your username or email'); return; }
      authBusy(btn, true, 'Sending…');
      api('POST', '/api/auth/help', f).then(function(r){
        authBusy(btn, false);
        if(!r.ok){ toast(r.body.error || 'Could not send'); return; }
        notifyAdminForm(f);
        if(ME) renderAuthScreen(ME.status==='disabled'?'disabled':'pending', {tone:'ok', msg:'Message sent to the admin.'});
        else renderAuthScreen('login', {tone:'ok', identifier:f.username||f.email, msg:'Sent! The admin will reset your password and let you know the new one.'});
      }).catch(function(){ authBusy(btn, false); toast('Could not reach the server'); });
    };
    return;
  }

  if(mode==='newpass'){
    sub.textContent = 'Choose a new password — your inquiries, bookings and payments are not touched, only the password changes.';
    card.innerHTML = authMsg(opts) +
      '<div class="field"><label>New password</label><input type="password" id="npPass1" autocomplete="new-password" placeholder="At least 8 characters"></div>' +
      '<div class="field"><label>Confirm new password</label><input type="password" id="npPass2" autocomplete="new-password" placeholder="Re-enter new password"></div>' +
      '<button class="btn primary" id="npBtn">Set new password</button>';
    onEnter(['npPass2'], 'npBtn');
    document.getElementById('npBtn').onclick = function(){
      var btn = this, p1 = val('npPass1'), p2 = val('npPass2');
      if(p1.length<8){ toast('Password must be at least 8 characters'); return; }
      if(p1!==p2){ toast("Passwords don't match"); return; }
      authBusy(btn, true, 'Saving…');
      window.ReyAuth.setPassword(p1).then(function(){
        window.ReyAuth.clearCallback();
        toast('Password reset — your data is safe.');
        checkSession();
      }).catch(function(e){
        authBusy(btn, false);
        renderAuthScreen('forgot', {tone:'bad', msg:'That reset link has expired. Request a new one below.'});
      });
    };
    return;
  }

  if(mode==='pending' || mode==='disabled'){
    var disabled = mode==='disabled';
    sub.textContent = disabled ? 'This account has been disabled.' : 'Thanks for signing up!';
    card.innerHTML = authMsg(opts) +
      '<div class="auth-msg '+(disabled?'bad':'warn')+'">'+
        (disabled
          ? 'The account <b>'+esc(ME.username)+'</b> has been disabled by the admin. Contact them if you think this is a mistake.'
          : 'Your account <b>'+esc(ME.username)+'</b> is waiting for the admin to approve it. You\'ll be able to start once it\'s approved.') +
      '</div>' +
      '<div class="btnrow" style="margin-bottom:10px;"><button class="btn ghost" id="pdCheck">Check again</button><button class="btn ghost" id="pdContact">Message admin</button></div>' +
      '<button class="btn danger" id="pdOut">Sign out</button>';
    document.getElementById('pdCheck').onclick = function(){ checkSession(); };
    document.getElementById('pdContact').onclick = function(){ renderAuthScreen('contact', {topic: disabled?'account':'approval', message: disabled ? 'Please re-enable my account.' : 'Please approve my account.'}); };
    document.getElementById('pdOut').onclick = function(){ signOut(); };
    return;
  }

  // login
  sub.textContent = opts.sub || 'Welcome back — sign in to continue.';
  card.innerHTML = authMsg(opts) +
    '<div class="field"><label>Username or email</label><input type="text" id="loginUser" autocomplete="username" autocapitalize="none" value="'+esc(opts.identifier||'')+'"></div>' +
    '<div class="field"><label>Password</label><input type="password" id="loginPass" autocomplete="current-password"></div>' +
    '<div id="loginErr" style="display:none;color:var(--bad);font-size:12.5px;font-weight:700;margin:-8px 0 14px;"></div>' +
    '<button class="btn primary" id="loginBtn">Sign in</button>' +
    '<div class="auth-toggle" style="margin-top:12px;"><button id="forgotBtn" type="button">Forgot password?</button><span>·</span><button id="signupBtn" type="button">Create account</button></div>';
  document.getElementById('loginPass').addEventListener('input', function(){
    document.getElementById('loginErr').style.display = 'none';
  });
  onEnter(['loginUser','loginPass'], 'loginBtn');
  document.getElementById('loginBtn').onclick = function(){
    var btn = this;
    var u = val('loginUser').trim(), p = val('loginPass');
    if(!u || !p){ toast('Enter your username and password'); return; }
    authBusy(btn, true, 'Signing in…');
    api('POST', '/api/auth/login', {identifier:u, password:p}).then(function(r){
      authBusy(btn, false);
      if(r.ok){ checkSession(); return; }
      var err = document.getElementById('loginErr');
      var msg = r.body.error || 'Incorrect username or password. Try again.';
      toast(msg);
      err.textContent = msg;
      err.style.display = 'block';
    }).catch(function(){ authBusy(btn, false); toast('Could not reach the server'); });
  };
  document.getElementById('forgotBtn').onclick = function(){ renderAuthScreen('forgot', {identifier: val('loginUser').trim()}); };
  document.getElementById('signupBtn').onclick = function(){ renderAuthScreen('signup'); };
}

// Asks the server who is signed in and routes to the app, the approval screen, or sign-in.
function checkSession(loginOpts){
  return api('GET', '/api/me').then(function(r){
    if(!r.ok || !r.body.profile){ ME = null; IS_ADMIN = false; renderAuthScreen('login', loginOpts); return; }
    ME = r.body.profile; IS_ADMIN = !!r.body.isAdmin;
    if(!IS_ADMIN && ME.status!=='active'){ renderAuthScreen(ME.status==='disabled' ? 'disabled' : 'pending'); return; }
    bootApp();
  }).catch(function(){
    renderAuthScreen('login', {tone:'bad', msg:'Could not reach the server. Check your connection and try again.'});
  });
}

function sessionExpired(){
  if(!document.getElementById('authScreen').hidden) return;
  renderAuthScreen('login', {tone:'warn', identifier: ME ? ME.username : '', msg:'Your session has ended. Sign in again to keep working — unsaved changes will be saved once you\'re back.'});
}

function signOut(){
  var done = function(){
    var p = window.ReyAuth ? window.ReyAuth.signOut() : Promise.resolve();
    p.then(function(){ return api('POST', '/api/auth/logout', {}); }).catch(function(){}).then(function(){ location.href = '/'; });
  };
  if(SAVE_DIRTY || SAVE_INFLIGHT) flushSave().then(done, done); else done();
}

function bootApp(){
  // Coming back after a session timeout with unsaved edits: keep them and push them up.
  var resume = DB && SAVE_DIRTY && LAST_USER_ID === ME.id;
  if(!resume) VIEW_USER = null;
  renderAuthScreen('loading');
  var p = resume ? flushSave().then(function(){ return DB; }) : loadWorkspace();
  p.then(function(data){
    var isNew = false;
    if(data) DB = data;
    else { DB = seedSampleData(); DB.settings.ownerName = ME.username; isNew = true; saveData(); }
    LAST_USER_ID = ME.id;
    if(DB.settings.ui && window.AppTheme) AppTheme.apply(DB.settings.ui);
    // Older versions saved "ReY Events Chennai" as every new account's business name. Clear it for accounts
    // that aren't DJ Rey's, so their own business name (or DJ Events Manager) shows instead.
    var owner = VIEW_USER || ME || {};
    if(/^ReY Events( Chennai)?$/.test(DB.settings.businessName||'') && !/rey/i.test((owner.orgName||'')+' '+(owner.username||'')+' '+(owner.email||''))){
      DB.settings.businessName = ''; saveData();
    }
    hideAuth();
    renderHeaderTitle();
    updateClock();
    renderViewAs();
    nav('dashboard');
    checkFollowupsDue(true);
    if(!FU_TIMER) FU_TIMER = setInterval(function(){ if(DB) checkFollowupsDue(false); }, 60000);
    if(isNew) toast('Welcome! Sample data is loaded so you can explore — clear it anytime from More.');
  }).catch(function(err){
    if(err && err.status===401){ renderAuthScreen('login'); return; }
    if(err && err.status===403){ checkSession(); return; }
    renderAuthScreen('login', {tone:'bad', msg:'Could not load your data. Please try again.'});
  });
}

function updateClock(){
  var el = document.getElementById('topDate');
  var label = (PAGE_LABELS[currentTab] || '');
  el.textContent = label + ' · ' + new Date().toLocaleDateString('en-IN',{weekday:'short', day:'numeric', month:'short'});
}

/* ================================ ADMIN ================================ */
var ADMIN_USERS = [];

function renderViewAs(){
  var bar = document.getElementById('viewAsBar');
  if(VIEW_USER){
    bar.innerHTML = '<span>Viewing <b>'+esc(VIEW_USER.username)+'</b>\'s workspace — changes save to their account</span><button onclick="exitUserWorkspace()">Back to mine</button>';
    bar.hidden = false;
  } else { bar.hidden = true; bar.innerHTML = ''; }
}

function switchWorkspace(target){
  return flushSave().then(function(ok){
    if(!ok){ toast('Finish saving first — check your connection.'); return; }
    var prev = VIEW_USER;
    VIEW_USER = target;
    return loadWorkspace().then(function(data){
      DB = data || (target ? defaultData() : seedSampleData());
      SAVE_DIRTY = false;
      renderViewAs();
      closeSheet();
      renderHeaderTitle();
      nav('dashboard');
      checkFollowupsDue(true);
      toast(target ? ('Now viewing '+target.username+'\'s workspace') : 'Back to your workspace');
    }).catch(function(){ VIEW_USER = prev; toast('Could not open that workspace'); });
  });
}
function openUserWorkspace(id){
  var u = ADMIN_USERS.find(function(x){ return x.id===id; });
  if(!u) return;
  if(u.id===ME.id){ exitUserWorkspace(); return; }
  switchWorkspace({id:u.id, username:u.username, orgName:u.orgName||''});
}
function exitUserWorkspace(){ if(VIEW_USER) switchWorkspace(null); }

function loadAdminCounts(){
  if(!IS_ADMIN) return;
  api('GET', '/api/admin/users').then(function(r){
    if(!r.ok) return;
    ADMIN_USERS = r.body.users || [];
    var pending = ADMIN_USERS.filter(function(u){ return u.status==='pending'; }).length;
    var a = document.getElementById('admPendingCount'), b = document.getElementById('admReqCount');
    if(a) a.innerHTML = pending ? '<span class="badge pending">'+pending+' pending</span>' : '<span class="hint" style="margin:0">'+ADMIN_USERS.length+' users</span>';
    if(b) b.innerHTML = r.body.openRequests ? '<span class="badge open-req">'+r.body.openRequests+' open</span>' : '';
    var sp = document.getElementById('sidePending'), sr = document.getElementById('sideReqs');
    if(sp){ sp.textContent = pending; sp.hidden = !pending; }
    if(sr){ sr.textContent = r.body.openRequests||0; sr.hidden = !r.body.openRequests; }
  });
}

function statusBadge(u){
  return (u.role==='admin' ? '<span class="badge admin">Admin</span> ' : '') +
    '<span class="badge '+esc(u.status)+'">'+esc(u.status==='active'?'Active':u.status==='pending'?'Pending':'Disabled')+'</span>';
}

function openAdminUsers(){
  openSheet('Users', '<div class="empty"><p>Loading users…</p></div>');
  api('GET', '/api/admin/users').then(function(r){
    if(!r.ok){ document.getElementById('sheetBody').innerHTML = '<div class="empty"><p>'+esc(r.body.error||'Could not load users')+'</p></div>'; return; }
    ADMIN_USERS = r.body.users || [];
    var groups = [
      {key:'pending', title:'Waiting for approval'},
      {key:'active', title:'Active'},
      {key:'disabled', title:'Disabled'}
    ];
    var html = '';
    groups.forEach(function(g){
      var list = ADMIN_USERS.filter(function(u){ return u.status===g.key; });
      if(!list.length) return;
      html += '<div class="section-title">'+esc(g.title)+' · '+list.length+'</div><div class="card" style="padding:4px 12px;">' +
        list.map(function(u){
          return '<div class="list-row" style="cursor:pointer" onclick="openAdminUser(\''+esc(u.id)+'\')">' +
            '<div class="avatar">'+esc(initials(u.username))+'</div>' +
            '<div class="row-main"><div class="row-title">'+esc(u.username)+(u.id===ME.id?' (you)':'')+'</div><div class="row-sub">'+esc(u.orgName ? u.orgName+' · '+u.email : u.email)+'</div></div>' +
            '<div class="row-end">'+statusBadge(u)+'<div class="row-sub num">'+u.inquiries+' inq · '+u.bookings+' bk</div></div>' +
          '</div>';
        }).join('') + '</div>';
    });
    document.getElementById('sheetBody').innerHTML = html || '<div class="empty"><p>No users yet.</p></div>';
  }).catch(function(){ document.getElementById('sheetBody').innerHTML = '<div class="empty"><p>Could not reach the server.</p></div>'; });
}

function openAdminUser(id){
  var u = ADMIN_USERS.find(function(x){ return x.id===id; });
  if(!u){ openAdminUsers(); return; }
  var self = u.id===ME.id;
  var actions = '';
  if(u.status==='pending') actions += '<button class="btn primary" style="margin-bottom:10px" onclick="adminUserAction(\''+esc(u.id)+'\',\'approve\')">Approve account</button>';
  if(u.status==='disabled') actions += '<button class="btn primary" style="margin-bottom:10px" onclick="adminUserAction(\''+esc(u.id)+'\',\'enable\')">Re-enable account</button>';
  actions += '<button class="btn ghost" style="margin-bottom:10px" onclick="openUserWorkspace(\''+esc(u.id)+'\')">'+(self?'Open my workspace':'Open workspace (view &amp; edit data)')+'</button>';
  var body =
    '<button class="btn ghost sm" style="margin-bottom:12px" onclick="openAdminUsers()">&lsaquo; All users</button>' +
    '<div class="card" style="margin-bottom:14px;">' +
      '<div style="display:flex;align-items:center;gap:11px;margin-bottom:8px;"><div class="avatar">'+esc(initials(u.username))+'</div><div class="row-main"><div class="row-title">'+esc(u.username)+'</div><div class="row-sub">'+esc(u.orgName ? u.orgName+' · '+u.email : u.email)+'</div></div></div>' +
      '<div class="kv"><span class="k">Status</span><span class="v">'+statusBadge(u)+'</span></div>' +
      '<div class="kv"><span class="k">Joined</span><span class="v">'+esc(fmtDateTime(u.createdAt))+'</span></div>' +
      '<div class="kv"><span class="k">Last active</span><span class="v">'+esc(u.lastSeenAt ? fmtDateTime(u.lastSeenAt) : '—')+'</span></div>' +
      '<div class="kv"><span class="k">Inquiries / bookings</span><span class="v num">'+u.inquiries+' / '+u.bookings+'</span></div>' +
      '<div class="kv"><span class="k">Data last saved</span><span class="v">'+esc(u.dataUpdatedAt ? fmtDateTime(u.dataUpdatedAt) : 'Never')+'</span></div>' +
    '</div>' +
    actions +
    '<div class="section-title">Reset password</div>' +
    '<div class="card" style="margin-bottom:14px;">' +
      '<div class="field" style="margin-bottom:10px;"><label>New password for '+esc(u.username)+'</label><input type="text" id="admNewPass" autocomplete="off" placeholder="At least 8 characters"></div>' +
      '<button class="btn ghost sm" style="width:100%" onclick="adminResetPassword(\''+esc(u.id)+'\')">Set new password</button>' +
      '<div class="hint">Share the new password with them privately. They can change it later from More &rarr; Account.</div>' +
    '</div>' +
    (self || u.role==='admin' ? '' :
      '<div class="section-title">Danger zone</div>' +
      '<div class="card">' +
        (u.status!=='disabled' ? '<div class="linkrow" onclick="adminUserAction(\''+esc(u.id)+'\',\'disable\')"><span>Disable account</span><svg viewBox="0 0 24 24" fill="none"><path d="M9 18l6-6-6-6" stroke-linecap="round" stroke-linejoin="round"/></svg></div>' : '') +
        '<div class="linkrow" style="color:var(--bad)" onclick="adminDeleteUser(\''+esc(u.id)+'\')"><span>Delete account &amp; all data</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M9 18l6-6-6-6" stroke-linecap="round" stroke-linejoin="round"/></svg></div>' +
      '</div>');
  openSheet(u.username, body);
}

function adminUserAction(id, action){
  api('POST', '/api/admin/users/'+encodeURIComponent(id), {action:action}).then(function(r){
    if(!r.ok){ toast(r.body.error || 'Could not update'); return; }
    var u = ADMIN_USERS.find(function(x){ return x.id===id; });
    if(u && r.body.user) Object.assign(u, r.body.user);
    toast(action==='approve' ? 'Account approved' : action==='disable' ? 'Account disabled' : 'Account re-enabled');
    openAdminUser(id);
    loadAdminCounts();
  });
}
function adminResetPassword(id){
  var p = val('admNewPass');
  if(p.length<8){ toast('Password must be at least 8 characters'); return; }
  api('POST', '/api/admin/users/'+encodeURIComponent(id), {action:'password', password:p}).then(function(r){
    if(!r.ok){ toast(r.body.error || 'Could not reset password'); return; }
    document.getElementById('admNewPass').value = '';
    toast('Password updated');
  });
}
function adminDeleteUser(id){
  var u = ADMIN_USERS.find(function(x){ return x.id===id; });
  if(!u) return;
  confirmModal({
    title:'Delete '+u.username+'?', warn:'This permanently deletes the account and ALL of its inquiries, bookings, payments and resources.',
    message:'This cannot be undone.', okText:'Delete account', danger:true,
    onOk:function(){
      api('DELETE', '/api/admin/users/'+encodeURIComponent(id)).then(function(r){
        if(!r.ok){ toast(r.body.error || 'Could not delete'); return; }
        toast('Account deleted');
        if(VIEW_USER && VIEW_USER.id===id){ VIEW_USER = null; DB = null; SAVE_DIRTY = false; bootApp(); return; }
        openAdminUsers(); loadAdminCounts();
      });
    }
  });
}

function openAdminRequests(){
  openSheet('Help & reset requests', '<div class="empty"><p>Loading…</p></div>');
  Promise.all([api('GET', '/api/admin/requests'), ADMIN_USERS.length ? null : api('GET', '/api/admin/users')]).then(function(res){
    var r = res[0];
    if(res[1] && res[1].ok) ADMIN_USERS = res[1].body.users || [];
    if(!r.ok){ document.getElementById('sheetBody').innerHTML = '<div class="empty"><p>'+esc(r.body.error||'Could not load requests')+'</p></div>'; return; }
    var list = r.body.requests || [];
    var topics = {password:'Password reset', approval:'Approval', account:'Account', 'new-account':'New account'};
    document.getElementById('sheetBody').innerHTML = list.length ? list.map(function(q){
      var who = q.matchedUsername || q.username || q.email;
      return '<div class="req-card">' +
        '<div style="display:flex;align-items:center;gap:8px;"><span class="badge '+(q.status==='open'?'open-req':'resolved')+'">'+(q.status==='open'?'Open':'Resolved')+'</span><b style="font-size:13.5px">'+esc(topics[q.topic]||q.topic)+'</b><span class="hint" style="margin:0 0 0 auto">'+esc(fmtDateTime(q.createdAt))+'</span></div>' +
        '<div class="row-sub" style="margin-top:6px">'+esc(who||'Unknown')+(q.email && q.email!==who ? ' · '+esc(q.email) : '')+(q.userId ? '' : ' · <i>no matching account</i>')+'</div>' +
        (q.message ? '<div class="req-msg">'+esc(q.message)+'</div>' : '<div style="height:8px"></div>') +
        '<div class="btnrow">' +
          (q.userId ? '<button class="btn ghost sm" onclick="openAdminUser(\''+esc(q.userId)+'\')">Open account</button>' : '') +
          '<button class="btn ghost sm" onclick="adminResolveRequest('+Number(q.id)+',\''+(q.status==='open'?'resolved':'open')+'\')">'+(q.status==='open'?'Mark resolved':'Reopen')+'</button>' +
        '</div></div>';
    }).join('') : '<div class="empty"><p>No requests yet. When someone asks for a password reset or approval, it shows up here.</p></div>';
  }).catch(function(){ document.getElementById('sheetBody').innerHTML = '<div class="empty"><p>Could not reach the server.</p></div>'; });
}
function adminResolveRequest(id, status){
  api('POST', '/api/admin/requests/'+id, {status:status}).then(function(r){
    if(!r.ok){ toast(r.body.error || 'Could not update'); return; }
    openAdminRequests(); loadAdminCounts();
  });
}

function openChangePassword(){
  openSheet('Change password',
    '<div class="field"><label>Current password</label><input type="password" id="cpCur" autocomplete="current-password"></div>' +
    '<div class="field"><label>New password</label><input type="password" id="cpNew1" autocomplete="new-password" placeholder="At least 8 characters"></div>' +
    '<div class="field"><label>Confirm new password</label><input type="password" id="cpNew2" autocomplete="new-password"></div>',
    '<button class="btn primary" id="cpBtn">Update password</button>');
  document.getElementById('cpBtn').onclick = function(){
    var btn = this, cur = val('cpCur'), n1 = val('cpNew1'), n2 = val('cpNew2');
    if(!cur){ toast('Enter your current password'); return; }
    if(n1.length<8){ toast('Password must be at least 8 characters'); return; }
    if(n1!==n2){ toast("Passwords don't match"); return; }
    authBusy(btn, true, 'Saving…');
    api('POST', '/api/account/password', {currentPassword:cur, newPassword:n1}).then(function(r){
      authBusy(btn, false);
      if(!r.ok){ toast(r.body.error || 'Could not change password'); return; }
      closeSheet(); toast('Password updated');
    }).catch(function(){ authBusy(btn, false); toast('Could not reach the server'); });
  };
}

/* ================================ NAV ================================ */
var currentTab = 'dashboard';
var renderers = {}; // tab -> render fn

var PAGE_LABELS = {dashboard:'Home', insights:'Insights', inquiries:'Inquiries', bookings:'Bookings', expenses:'Expenses', resources:'Resources', more:'Settings & more'};
function nav(tab){
  currentTab = tab;
  document.querySelectorAll('.view').forEach(function(v){ v.hidden = true; });
  document.getElementById('view-'+tab).hidden = false;
  document.getElementById('view-'+tab).scrollTop = 0;
  document.querySelectorAll('.tab').forEach(function(t){ t.classList.toggle('active', t.dataset.tab===tab); });
  document.querySelectorAll('#sideNav .nav-item[data-tab]').forEach(function(t){ t.classList.toggle('on', t.dataset.tab===tab); });
  closeDrawers(); updateClock(); renderSideMonth();
  document.getElementById('fabBtn').style.display = (tab==='resources') ? 'none' : 'flex';
  document.getElementById('fabBtn').setAttribute('aria-label', tab==='expenses' ? 'New expense' : 'New inquiry');
  if(renderers[tab]) renderers[tab]();
}

/* ---------------- side menu, Quick actions, appearance ---------------- */
var NAV_ICONS = {
  dashboard:'<path d="M3 11l9-7 9 7M5 10v10h14V10" stroke-linecap="round" stroke-linejoin="round"/>',
  insights:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2" stroke-linecap="round"/>',
  inquiries:'<path d="M8 10h8M8 14h5M21 12a9 9 0 1 1-4.2-7.6L21 3l-1 4.8" stroke-linecap="round" stroke-linejoin="round"/>',
  bookings:'<rect x="4" y="5" width="16" height="16" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4" stroke-linecap="round"/>',
  expenses:'<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10h18M16 14.5h2" stroke-linecap="round"/>',
  resources:'<rect x="3" y="7" width="13" height="12" rx="2"/><path d="M16 11l5-3v10l-5-3" stroke-linejoin="round"/>',
  more:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.8 1.2V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3.2 14H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 3.2V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0 1.2 2.9H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6" stroke-linecap="round"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5h.01" stroke-linecap="round"/>',
  backup:'<path d="M12 3v12M7 10l5 5 5-5M4 17v3h16v-3" stroke-linecap="round" stroke-linejoin="round"/>'
};
function navItem(key, label, onclick, extra){
  return '<button type="button" class="nav-item" '+(NAV_ICONS[key] && PAGE_LABELS[key] ? 'data-tab="'+key+'" ' : '')+'onclick="'+onclick+'" title="'+esc(label)+'">' +
    '<svg viewBox="0 0 24 24">'+(NAV_ICONS[key]||'')+'</svg><span>'+esc(label)+'</span>'+(extra||'')+'</button>';
}
function renderSideNav(){
  var el = document.getElementById('sideNav');
  if(!el || !DB) return;
  var due = getDueFollowups().length;
  var html =
    '<div class="nav-group">Overview</div>' + navItem('dashboard','Home',"nav('dashboard')") + navItem('insights','Insights',"openInsights()") +
    '<div class="nav-group">Work</div>' +
      navItem('inquiries','Inquiries',"nav('inquiries')", '<i class="nb" id="sideInqDot"'+(due?'':' hidden')+'></i>') +
      navItem('bookings','Bookings',"nav('bookings')") +
    '<div class="nav-group">Money</div>' + navItem('expenses','Expenses',"nav('expenses')") +
    '<div class="nav-group">Settings</div>' + navItem('resources','Resources',"nav('resources')") + navItem('more','Settings & more',"nav('more')");
  if(IS_ADMIN){
    html += '<div class="nav-group">Admin</div>' +
      navItem('users','Users & approvals',"closeDrawers();openAdminUsers()", '<span class="nc" id="sidePending" hidden></span>') +
      navItem('help','Help requests',"closeDrawers();openAdminRequests()", '<span class="nc" id="sideReqs" hidden></span>') +
      navItem('backup','Backup of all users',"closeDrawers();openAllUsersBackup()");
  }
  el.innerHTML = html;
  el.querySelectorAll('.nav-item[data-tab]').forEach(function(t){ t.classList.toggle('on', t.dataset.tab===currentTab); });
  if(IS_ADMIN) loadAdminCounts();
}
// This month at a glance, in the side menu: events, what they're worth and how much is in.
function monthTotals(){
  var m = todayStr().slice(0,7);
  var list = liveBookings().filter(function(b){ return (b.eventDate||'').slice(0,7)===m; });
  var net = list.reduce(function(s,b){return s+bookingNet(b);},0);
  var paid = list.reduce(function(s,b){return s+paidSoFarAll(b);},0);
  return {m:m, count:list.length, net:net, paid:paid, due:Math.max(net-paid,0),
    label:new Date(m+'-01T00:00:00').toLocaleDateString('en-IN',{month:'long', year:'numeric'})};
}
function renderSideMonth(){
  var el = document.getElementById('sideMonth');
  if(!el || !DB) return;
  var t = monthTotals(), p = t.net ? Math.min(100, Math.round(t.paid/t.net*100)) : 0;
  el.innerHTML = '<div class="sc-top"><span>📅 '+esc(t.label)+'</span><span class="sc-pill">'+t.count+' event'+(t.count===1?'':'s')+'</span></div>' +
    '<div class="sc-big">'+fmtMoney(t.paid)+' <small>of '+fmtMoney(t.net)+'</small></div>' +
    '<div class="sc-bar"><i style="width:'+p+'%"></i></div>' +
    '<div class="sc-note">'+(t.count ? (t.due ? fmtMoney(t.due)+' still to collect' : 'All collected 🎉') : 'No events booked this month yet')+'</div>' +
    '<button type="button" onclick="nav(\'bookings\')">Open bookings</button>';
}
function isDesktop(){ return window.matchMedia && matchMedia('(min-width:1024px)').matches; }
function toggleMenu(){
  var app = document.getElementById('app');
  if(isDesktop()){
    app.classList.toggle('collapsed');
    try{ localStorage.setItem('rey-events-nav', app.classList.contains('collapsed') ? 'collapsed' : 'open'); }catch(e){}
  } else app.classList.add('nav-open');
}
function closeDrawers(){ var app = document.getElementById('app'); if(app) app.classList.remove('nav-open','tools-open'); }
(function(){
  try{ if(localStorage.getItem('rey-events-nav')==='collapsed') document.getElementById('app').classList.add('collapsed'); }catch(e){}
  document.addEventListener('keydown', function(e){ if(e.key==='Escape') closeDrawers(); });
})();

var QUICK_ACTIONS = [
  ['➕', 'New inquiry', function(){ openInquiryForm(); }],
  ['⏰', 'Follow-ups to do', function(){ inquiryFilter='duefollowups'; nav('inquiries'); }],
  ['💰', 'Bookings with balance due', function(){ bookingFilter='pending'; nav('bookings'); }],
  ['🧾', 'Add an expense', function(){ openExpenseForm(); }],
  ['📊', 'Spend & profit summary', function(){ openSpendSummary(); }],
  ['🔍', 'Search everything', function(){ openSearchSheet(); }],
  ['📅', 'Calendar settings', function(){ nav('more'); setTimeout(function(){ var c = document.getElementById('calMethod'); if(c) c.scrollIntoView({block:'center'}); }, 60); }],
  ['⬇️', 'Export my data to Excel', function(){ exportExcelBackup(); }],
  ['🔄', 'Refresh (get the latest)', function(){ refreshNow(); }]
];
function openQuickActions(){
  var t = document.getElementById('tools');
  var ui = window.AppTheme ? AppTheme.get() : {mode:'auto', accent:'purple'};
  var acts = QUICK_ACTIONS.slice();
  if(IS_ADMIN) acts.push(['🗄️', 'Backup of all users', function(){ openAllUsersBackup(); }]);
  t.innerHTML = '<div class="tools-head"><b>⚡ Quick actions</b><button class="iconbtn" type="button" onclick="closeDrawers()" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" stroke-linecap="round"/></svg></button></div>' +
    acts.map(function(a, i){ return '<button type="button" class="tool" data-qa="'+i+'"><span class="te">'+a[0]+'</span><span>'+esc(a[1])+'</span></button>'; }).join('') +
    '<div class="tools-sec">Appearance</div>' +
    '<div class="seg">'+Object.keys(AppTheme.MODES).map(function(k){ return '<button type="button" data-mode="'+k+'" class="'+(ui.mode===k?'on':'')+'">'+AppTheme.MODES[k]+'</button>'; }).join('')+'</div>' +
    '<div class="swatches">'+Object.keys(AppTheme.ACCENTS).filter(function(k){ return k!=='custom'; }).map(function(k){ var a = AppTheme.ACCENTS[k];
      return '<button type="button" class="swatch'+(ui.accent===k?' on':'')+'" data-accent="'+k+'" style="--sw:'+a.sw+'"><i></i><span>'+esc(a.label)+'</span></button>'; }).join('')+'</div>' +
    '<label class="swatch custom'+(ui.accent==='custom'?' on':'')+'" style="--sw:'+esc(ui.custom)+'" title="Pick any colour">' +
      '<i class="rainbow"><input type="color" id="customCol" value="'+esc(ui.custom)+'" aria-label="Pick any colour"></i>' +
      '<span><b>Custom colour</b><small>'+(ui.accent==='custom' ? esc(ui.custom.toUpperCase()) : 'Pick any colour')+'</small></span></label>' +
    '<div class="hint">'+(VIEW_USER ? 'Saved on this device only while you\'re viewing another user\'s workspace.' : 'Saved to your account, so it follows you to your other devices.')+'</div>';
  t.querySelectorAll('[data-qa]').forEach(function(b){ b.onclick = function(){ closeDrawers(); acts[Number(b.dataset.qa)][2](); }; });
  t.querySelectorAll('[data-mode]').forEach(function(b){ b.onclick = function(){ setAppearance({mode:b.dataset.mode}); }; });
  t.querySelectorAll('[data-accent]').forEach(function(b){ b.onclick = function(){ setAppearance({accent:b.dataset.accent}); }; });
  var cc = document.getElementById('customCol');
  cc.oninput = function(){ AppTheme.preview(cc.value); };                 // live preview while dragging
  cc.onchange = function(){ setAppearance({accent:'custom', custom:cc.value}); };
  document.getElementById('app').classList.add('tools-open');
}
function setAppearance(patch){
  var ui = AppTheme.set(patch);
  if(DB && !VIEW_USER){ DB.settings.ui = ui; saveData(); }
  openQuickActions();
  if(currentTab==='dashboard') renderDashboard(); // gauges pick up the new colours
}

function fabAction(){ if(currentTab==='expenses') openExpenseForm(); else openInquiryForm(); }
function openSheet(title, bodyHtml, footHtml){
  closeDrawers(); if(typeof svStop==='function') svStop();
  document.getElementById('sheetTitle').textContent = title;
  document.getElementById('sheetBody').innerHTML = bodyHtml;
  var foot = document.getElementById('sheetFoot');
  if(footHtml){ foot.innerHTML = footHtml; foot.hidden = false; } else { foot.hidden = true; foot.innerHTML=''; }
  document.getElementById('sheetHeadExtra').innerHTML = '';
  document.getElementById('sheetRoot').hidden = false;
}
function closeSheet(){
  if(typeof svStop==='function') svStop(); document.getElementById('sheetRoot').hidden = true; }
function setSheetHeadExtra(html){ document.getElementById('sheetHeadExtra').innerHTML = html; }

/* ================================ CHIP HELPER ================================ */
function chips(id, options, selected, multi){
  var html = '<div class="chipwrap" id="'+id+'">';
  options.forEach(function(o){
    var sel = multi ? (selected||[]).indexOf(o)>-1 : selected===o;
    html += '<button type="button" class="chip'+(sel?' sel':'')+'" data-val="'+esc(o)+'">'+esc(o)+'</button>';
  });
  html += '</div>';
  return html;
}
function wireChips(id, multi, onChange){
  var wrap = document.getElementById(id);
  wrap.querySelectorAll('.chip').forEach(function(btn){
    btn.onclick = function(){
      if(multi){
        btn.classList.toggle('sel');
      } else {
        var wasSel = btn.classList.contains('sel');
        wrap.querySelectorAll('.chip').forEach(function(b){b.classList.remove('sel');});
        if(!wasSel) btn.classList.add('sel');
      }
      onChange(getChipValue(id, multi));
    };
  });
}
function getChipValue(id, multi){
  var wrap = document.getElementById(id);
  var sel = Array.prototype.slice.call(wrap.querySelectorAll('.chip.sel')).map(function(b){return b.dataset.val;});
  return multi ? sel : (sel[0]||'');
}

/* ---- "type your own" fallback for a single-select chip group: when the chip picked is one of
   triggerValues (e.g. "Other", "Others", "Out of Station"), reveal a free-text box under the
   chips, and the effective value becomes "<label>: <typed text>" so it's still filterable/
   recognizable as that category. ---- */
function otherBox(inputId, placeholder, visible){
  return '<div class="field" id="'+inputId+'_wrap" style="margin:10px 0 0;'+(visible?'':'display:none;')+'">' +
    '<input type="text" id="'+inputId+'" placeholder="'+esc(placeholder)+'" value="">' +
  '</div>';
}
function wireOtherBox(chipId, inputId, triggerValues){
  var wrap = document.getElementById(chipId);
  var box = document.getElementById(inputId+'_wrap');
  function sync(){
    var val = getChipValue(chipId, false);
    box.style.display = (triggerValues.indexOf(val) > -1) ? '' : 'none';
  }
  wrap.querySelectorAll('.chip').forEach(function(btn){ btn.addEventListener('click', sync); });
  sync();
}
function chipValueWithOther(chipId, inputId, triggerValues){
  var val = getChipValue(chipId, false);
  if(triggerValues.indexOf(val) > -1){
    var el = document.getElementById(inputId);
    var custom = el ? el.value.trim() : '';
    return custom ? (val+': '+custom) : val;
  }
  return val;
}

/* ---- Client name: type it, or pick someone from the phone's contacts.
   The contact picker is a browser feature (Chrome on Android has it; Safari on iPhone doesn't yet), so the
   button only appears where it works. Picking fills name, phone, alternate number and email; you can
   still edit everything afterwards. ---- */
function canPickContacts(){ return !!(navigator.contacts && navigator.contacts.select && window.ContactsManager); }
function isIOS(){ return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1); }
function clientNameFieldHtml(pfx, name){
  return '<div class="field"><label style="display:flex;align-items:center;justify-content:space-between;gap:8px;">Client name' +
      (canPickContacts() ? '<button type="button" class="btn ghost sm" id="'+pfx+'PickContact" style="text-transform:none;letter-spacing:0;">📇 From contacts</button>' : '') +
    '</label>' +
    '<input type="text" id="'+pfx+'Name" placeholder="Full name — type it'+(canPickContacts()?' or pick from contacts':'')+'" value="'+esc(name||'')+'" autocomplete="off">' +
    (!canPickContacts() && isIOS() ? '<div class="hint" style="margin-top:6px;">On iPhone you can fill this from a contact: tap the box, tap it again (or hold), then <b>AutoFill → Contacts</b>.</div>' : '') +
  '</div>';
}
function cleanPhone(t){ return String(t||'').replace(/[^\d+]/g,'').replace(/^00/,'+'); }
/* ---- AutoFill guard. iPhone "AutoFill → Contacts" fills boxes by guessing from their labels: it puts the
   contact's name into "Party hall / venue name" and the same number into every phone box. Undo just those
   two mistakes as they happen (and again when saving). ---- */
function samePhone(a, b){ var x = String(a||'').replace(/\D/g,'').slice(-10); return !!x && x.length>=6 && x===String(b||'').replace(/\D/g,'').slice(-10); }
function altPhoneOf(pfx){
  var alt = document.getElementById(pfx+'AltPhone'), ph = document.getElementById(pfx+'Phone');
  var v = alt ? alt.value.trim() : '';
  return samePhone(v, ph && ph.value) ? '' : v;
}
function wireAutofillGuard(pfx, hallId){
  var nameEl = document.getElementById(pfx+'Name'), ph = document.getElementById(pfx+'Phone'), alt = document.getElementById(pfx+'AltPhone'), hall = document.getElementById(hallId);
  var hallTyped = false, lastNote = 0;
  if(hall){ hall.setAttribute('autocomplete','off'); hall.setAttribute('name','venue_hall'); hall.addEventListener('keydown', function(){ hallTyped = true; }); }
  if(alt){ alt.setAttribute('autocomplete','off'); alt.setAttribute('name','second_number'); }
  if(nameEl) nameEl.setAttribute('autocomplete','name');
  if(ph) ph.setAttribute('autocomplete','tel');
  var check = function(){
    var fixed = [];
    if(alt && ph && alt.value.trim() && samePhone(alt.value, ph.value)){ alt.value = ''; fixed.push('the alternate number (same as the phone)'); }
    if(hall && nameEl && !hallTyped && hall.value.trim() && hall.value.trim().toLowerCase()===nameEl.value.trim().toLowerCase()){ hall.value = ''; fixed.push('the party hall (it had the client\'s name)'); }
    if(fixed.length && Date.now()-lastNote > 1500){ lastNote = Date.now(); toast('AutoFill: cleared '+fixed.join(' and ')); }
  };
  var later = function(){ setTimeout(check, 60); };
  [nameEl, ph, alt, hall].forEach(function(el){ if(el){ el.addEventListener('input', later); el.addEventListener('change', later); el.addEventListener('blur', later); } });
}
function wireContactPicker(pfx){
  var btn = document.getElementById(pfx+'PickContact');
  if(!btn) return;
  btn.onclick = function(){
    var want = ['name','tel','email'];
    var go = function(props){
      return navigator.contacts.select(props, {multiple:false}).then(function(list){
        var c = list && list[0]; if(!c) return;
        var set = function(id, v){ var el = document.getElementById(id); if(el && v){ el.value = v; el.dispatchEvent(new Event('input', {bubbles:true})); } };
        set(pfx+'Name', (c.name||[])[0]);
        // Phones often list one number twice (+91 98… and 098…): keep each number once, compared on its last 10 digits.
        var seen = {}, tels = (c.tel||[]).map(cleanPhone).filter(function(t){
          var k = String(t||'').replace(/\D/g,'').slice(-10); if(!k || seen[k]) return false; seen[k] = true; return true; });
        set(pfx+'Phone', tels[0]);
        var alt = document.getElementById(pfx+'AltPhone');
        var same = function(a, b){ var x = String(a||'').replace(/\D/g,'').slice(-10); return x && x===String(b||'').replace(/\D/g,'').slice(-10); };
        if(alt && tels[0] && same(alt.value, tels[0])) alt.value = '';
        if(alt && tels[1] && !alt.value.trim()) set(pfx+'AltPhone', tels[1]);
        set(pfx+'Email', (c.email||[])[0]);
        toast('Filled from contacts — check and edit if needed');
      });
    };
    (navigator.contacts.getProperties ? navigator.contacts.getProperties() : Promise.resolve(want))
      .then(function(avail){ return go(want.filter(function(p){ return avail.indexOf(p)>-1; })); })
      .catch(function(){ toast('Couldn\'t open contacts — type the details instead'); });
  };
}

/* ---- Location picker: type a few letters, pick a Chennai locality and its area fills in.
   "Other" switches to free text for both the location and the area. ---- */
function findLoc(name){
  var n = String(name||'').trim().toLowerCase();
  if(!n) return null;
  return LOCATION_LIST.find(function(x){ return x[0].toLowerCase()===n; }) || null;
}
function locationPickerHtml(pfx, loc, area){
  loc = String(loc||'').replace(/^(Other|Out of Station):\s*/,''); // older entries were saved as "Other: <typed text>"
  var known = findLoc(loc);
  var other = !!(loc && !known);
  return '<div class="field"><label>Event location</label>' +
      '<div class="loc-wrap">' +
        '<input type="text" id="'+pfx+'Loc" autocomplete="off" data-mode="'+(other?'other':'list')+'" placeholder="Start typing, e.g. Anna Nagar" value="'+esc(known?known[0]:(loc||''))+'">' +
        '<div class="loc-sugg" id="'+pfx+'LocSugg" hidden></div>' +
      '</div>' +
      '<div class="hint" id="'+pfx+'LocOtherHint" style="'+(other?'':'display:none;')+'">Typing your own location and area. <a href="#" id="'+pfx+'LocBack">Pick from the list instead</a></div>' +
    '</div>' +
    '<div class="field"><label>Area</label><input type="text" id="'+pfx+'Area" placeholder="'+(other?'Type the area':'Fills in when you pick a location')+'" value="'+esc(known?known[1]:(area||''))+'"'+(other?'':' readonly')+'></div>';
}
function wireLocationPicker(pfx){
  var inp = document.getElementById(pfx+'Loc'), sugg = document.getElementById(pfx+'LocSugg');
  var area = document.getElementById(pfx+'Area'), hint = document.getElementById(pfx+'LocOtherHint');
  function setMode(m){
    inp.dataset.mode = m; area.readOnly = m!=='other';
    area.placeholder = m==='other' ? 'Type the area' : 'Fills in when you pick a location';
    hint.style.display = m==='other' ? '' : 'none';
  }
  function render(){
    if(inp.dataset.mode==='other'){ sugg.hidden = true; return; }
    var q = inp.value.trim().toLowerCase(), starts = [], contains = [];
    LOCATION_LIST.forEach(function(x, k){
      var n = x[0].toLowerCase();
      if(!q || n.indexOf(q)===0) starts.push(k); else if(n.indexOf(q)>-1) contains.push(k);
    });
    var ks = starts.concat(contains).slice(0, 8);
    sugg.innerHTML = ks.map(function(k){
      return '<button type="button" class="loc-opt" data-k="'+k+'"><b>'+esc(LOCATION_LIST[k][0])+'</b><span>'+esc(LOCATION_LIST[k][1])+'</span></button>';
    }).join('') + '<button type="button" class="loc-opt loc-other" data-k="other"><b>Other</b><span>Not in the list — type the location &amp; area</span></button>';
    sugg.hidden = false;
  }
  inp.addEventListener('input', function(){
    if(inp.dataset.mode==='other' && !inp.value.trim()){ setMode('list'); area.value = ''; }
    if(inp.dataset.mode!=='other'){ var m = findLoc(inp.value); area.value = m ? m[1] : ''; }
    render();
  });
  inp.addEventListener('focus', render);
  inp.addEventListener('blur', function(){ setTimeout(function(){ sugg.hidden = true; }, 200); });
  sugg.addEventListener('mousedown', function(e){ e.preventDefault(); });
  sugg.addEventListener('click', function(e){
    var btn = e.target.closest('.loc-opt'); if(!btn) return;
    if(btn.dataset.k==='other'){ setMode('other'); area.value = ''; sugg.hidden = true; inp.focus(); return; }
    var x = LOCATION_LIST[Number(btn.dataset.k)];
    inp.value = x[0]; area.value = x[1]; sugg.hidden = true; inp.blur();
  });
  document.getElementById(pfx+'LocBack').addEventListener('click', function(e){
    e.preventDefault(); setMode('list');
    var m = findLoc(inp.value); area.value = m ? m[1] : '';
    inp.focus();
  });
}
// Returns {location, area} or {error}. Pass optional=true to allow an empty location.
function readLocationPicker(pfx, optional){
  var inp = document.getElementById(pfx+'Loc');
  var loc = inp.value.trim(), area = document.getElementById(pfx+'Area').value.trim();
  if(!loc) return optional ? {location:'', area:''} : {error:'Pick an event location'};
  if(inp.dataset.mode==='other') return {location:loc, area:area};
  var m = findLoc(loc);
  if(!m) return {error:'Pick "'+loc+'" from the list, or choose Other to type it yourself'};
  return {location:m[0], area:m[1]};
}

/* ================================ CONFLICT CHECK ================================ */
function findConflictingBooking(eventDate, excludeId){
  return DB.bookings.find(function(b){
    return b.eventDate === eventDate && isLiveBooking(b) && b.id !== excludeId;
  });
}

/* ================================ DASHBOARD ================================ */
function computeHealth(){
  var s = DB.settings;
  var now = new Date();
  var y1start = new Date(now); y1start.setFullYear(y1start.getFullYear()-1);
  var y2start = new Date(now); y2start.setFullYear(y2start.getFullYear()-2);
  function revInRange(from,to){
    return liveBookings().filter(function(b){ return b.eventDate>=from.toISOString().slice(0,10) && b.eventDate<to.toISOString().slice(0,10); })
      .reduce(function(sum,b){return sum+bookingNet(b);},0);
  }
  var thisYearRev = revInRange(y1start, now);
  var lastYearRev = revInRange(y2start, y1start);
  var revScore;
  if(lastYearRev<=0){ revScore = thisYearRev>0 ? 22 : 15; }
  else { var growth = (thisYearRev-lastYearRev)/lastYearRev; revScore = clamp(15+growth*30,0,30); }

  var totalLeads = DB.inquiries.length;
  var converted = DB.inquiries.filter(function(i){return i.status==='converted';}).length;
  var convRate = totalLeads>0 ? converted/totalLeads : 0;
  var convScore = clamp((convRate/0.30)*20,0,20);

  var activeBookings = liveBookings();
  var totalDue = activeBookings.reduce(function(s2,b){return s2+bookingNet(b);},0);
  var totalCollected = activeBookings.reduce(function(s2,b){return s2+paidSoFar(b);},0);
  var payRate = totalDue>0 ? totalCollected/totalDue : 1;
  var payScore = clamp(payRate,0,1)*20;

  var equipPace = paybackPace('equipment');
  var transPace = paybackPace('transport');
  var equipScore = clamp(equipPace,0,1)*15;
  var transScore = clamp(transPace,0,1)*15;

  var total = Math.round(revScore+convScore+payScore+equipScore+transScore);
  return {
    total: clamp(total,0,100),
    parts: [
      {label:'Revenue trend (yr/yr)', score:Math.round(revScore), max:30},
      {label:'Inquiry → booking rate', score:Math.round(convScore), max:20},
      {label:'Payment collection', score:Math.round(payScore), max:20},
      {label:'Equipment payback pace', score:Math.round(equipScore), max:15},
      {label:'Transport payback pace', score:Math.round(transScore), max:15}
    ],
    convRate: convRate, payRate: payRate
  };
}

function recoveredSoFar(kind){
  var s = DB.settings;
  var already = Number(kind==='equipment'? s.equipmentAlreadyRecovered : s.transportAlreadyRecovered)||0;
  var fromBookings = liveBookings().reduce(function(sum,b){
    var alloc = s.eventTypeAlloc[b.eventType] || DEFAULT_ALLOC.Other;
    return sum + (kind==='equipment'? (Number(alloc.equip)||0) : (Number(alloc.transport)||0));
  },0);
  return already + fromBookings;
}
function paybackPace(kind){
  var s = DB.settings;
  var total = Number(kind==='equipment'? s.equipmentTotalInvestment : s.transportTotalInvestment)||1;
  var cycle = Number(kind==='equipment'? s.equipmentCycleYears : s.transportCycleYears)||1;
  // Pace is measured against the real clock the asset ages on — years since it was actually
  // bought — not years since this app was set up. Using the app's own setup date here was the
  // bug that made the payback bar show ~150% after a single booking: "required so far" collapsed
  // to almost nothing because almost no time had passed since the account was created.
  var acquiredYear = Number(kind==='equipment'? s.equipmentAcquiredYear : s.transportAcquiredYear) || new Date().getFullYear();
  var acquired = new Date(acquiredYear, 0, 1);
  var yearsElapsed = Math.max((Date.now()-acquired.getTime())/(365.25*86400000), 1/365);
  var requiredAnnual = total/cycle;
  var requiredToDate = requiredAnnual*yearsElapsed;
  var recovered = recoveredSoFar(kind);
  return requiredToDate>0 ? recovered/requiredToDate : 0;
}
function paidSoFar(b){
  // The advance is always also recorded as its own entry in b.payments (see openConvertForm /
  // seedSampleData), so adding b.advanceAmount on top of the payments total here used to
  // double-count it. paidSoFarAll already sums the payments list correctly — use that.
  return paidSoFarAll(b);
}
function balanceDue(b){ return Math.max(bookingNet(b) - paidSoFarAll(b), 0); }
function paidSoFarAll(b){
  return (b.payments||[]).reduce(function(s,p){return s+(Number(p.amount)||0);},0);
}

/* ---- Booking state: an inquiry only counts as a booking once money has been paid against it.
   Delete every payment (e.g. the advance is cancelled) and it drops back to the inquiry list.
   The booking record is kept as a draft so its quote, allocation and expenses aren't lost. ---- */
function hasPayment(b){ return paidSoFarAll(b) > 0; }
function isLiveBooking(b){ return b.status!=='cancelled' && hasPayment(b); }
function liveBookings(){ return DB.bookings.filter(isLiveBooking); }
function confirmedBookings(){ return liveBookings().filter(function(b){ return b.status==='confirmed'; }); }
function bookingForInquiry(inqId, d){
  d = d || DB;
  var list = d.bookings.filter(function(b){ return inqId && b.inquiryId===inqId; });
  return list.find(isLiveBooking) || list.find(hasPayment) || list.find(function(b){return b.status!=='cancelled';}) || list[0] || null;
}
function syncInquiryStatus(inq, d){
  d = d || DB;
  if(!inq) return;
  var booked = d.bookings.some(function(b){ return b.inquiryId===inq.id && hasPayment(b); });
  if(booked){ inq.status = 'converted'; return; }
  if(inq.status==='converted'){
    var hasFu = d.followups.some(function(f){ return f.inquiryId===inq.id && !f.done; });
    inq.status = hasFu ? 'followup' : 'open';
  }
}
// Call after any payment change. Keeps the inquiry's status and the advance fields in step.
function afterPaymentChange(b){
  var adv = (b.payments||[]).find(function(p){ return p.isAdvance || p.note==='Advance payment' || p.method==='Advance'; });
  b.advanceAmount = adv ? (Number(adv.amount)||0) : 0;
  b.advanceDate = adv ? adv.date : '';
  var inq = DB.inquiries.find(function(x){return x.id===b.inquiryId;});
  var before = inq ? inq.status : null;
  syncInquiryStatus(inq);
  if(inq && before==='converted' && inq.status!=='converted') toast('No payment left — moved back to Inquiries');
  if(inq && before!=='converted' && inq.status==='converted') toast('Payment received — now a booking');
}

/* ---- Money: discounts lower what the client pays; resources marked "money in" add to it,
   resources marked "money out" (e.g. complimentary items) are a cost against profit. ---- */
function discountTotal(b){ return (b.discounts||[]).reduce(function(s,x){return s+(Number(x.amount)||0);},0); }
function allocIds(b){ return [].concat(b.equipmentResourceIds||[], b.transportResourceIds||[], b.extraResourceIds||[]); }
function allocatedResources(b){
  var ids = allocIds(b);
  return DB.resources.filter(function(r){ return ids.indexOf(r.id)>-1; });
}
function bookingNet(b){ return Math.max((Number(b.totalAmount)||0) - discountTotal(b), 0); }
function bookingCosts(b){ return expenseTotal(expensesFor(b.id)); }

function healthColor(v){ return v>=80? getCss('--good') : v>=60? getCss('--primary') : v>=40? getCss('--warn') : getCss('--bad'); }
function getCss(v){ return getComputedStyle(document.documentElement).getPropertyValue(v).trim(); }
function healthLabel(v){ return v>=80?'Excellent': v>=60?'Good': v>=40?'Fair':'Needs attention'; }

function drawRing(svgEl, pct, size, stroke, color){
  var r = (size-stroke)/2, c = 2*Math.PI*r, off = c*(1-pct/100);
  svgEl.setAttribute('viewBox','0 0 '+size+' '+size);
  svgEl.innerHTML =
    '<circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" fill="none" stroke="'+getCss('--surface3')+'" stroke-width="'+stroke+'"/>' +
    '<circle cx="'+size/2+'" cy="'+size/2+'" r="'+r+'" fill="none" stroke="'+color+'" stroke-width="'+stroke+'" stroke-linecap="round" ' +
      'stroke-dasharray="'+c+'" stroke-dashoffset="'+off+'" transform="rotate(-90 '+size/2+' '+size/2+')"/>';
}

function renderDashboard(){
  var el = document.getElementById('view-dashboard');
  var health = computeHealth();
  var openInq = DB.inquiries.filter(isOpenInquiry).length;
  // Total events = every paid booking that isn't cancelled (confirmed + completed).
  // Active bookings = confirmed only — completed events are no longer active.
  var totalEvents = liveBookings().length;
  var totalBookings = confirmedBookings().length;
  var totalRevenue = liveBookings().reduce(function(s,b){return s+bookingNet(b);},0);
  var convRate = health.convRate*100;
  var avgBooking = totalEvents>0 ? totalRevenue/totalEvents : 0;
  var pendingBookings = liveBookings().filter(function(b){return balanceDue(b)>0;});
  var pendingTotal = pendingBookings.reduce(function(s,b){return s+balanceDue(b);},0);
  var equipPace = clamp(paybackPace('equipment'),0,1.5)*100;
  var transPace = clamp(paybackPace('transport'),0,1.5)*100;

  var dueList = getDueFollowups();
  var hr = new Date().getHours(), hello = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
  var who = (VIEW_USER ? VIEW_USER.username : (DB.settings.ownerName || (ME && ME.username) || '')).trim().split(/\s+/)[0];
  if(who) who = who.charAt(0).toUpperCase() + who.slice(1);
  var mt = monthTotals(), mp = mt.net ? Math.min(100, Math.round(mt.paid/mt.net*100)) : 0;
  var upcoming = liveBookings().filter(function(b){ return b.status==='confirmed' && b.eventDate >= todayStr(); }).sort(byDateAsc('eventDate'));
  var nextEv = upcoming[0];

  el.innerHTML =
    '<div class="hello"><h2>'+hello+(who?', '+esc(who):'')+' 👋</h2>' +
      '<p>'+(dueList.length ? dueList.length+' follow-up'+(dueList.length===1?'':'s')+' due' : 'No follow-ups due')+' · '+upcoming.length+' upcoming event'+(upcoming.length===1?'':'s')+
        (nextEv ? ' · next: '+esc(nextEv.name)+' on '+fmtDateShort(nextEv.eventDate) : '')+'</p>' +
      '<div class="qchips">' +
        '<button class="qchip" onclick="openInquiryForm()">➕ New inquiry</button>' +
        '<button class="qchip" onclick="inquiryFilter=\'duefollowups\';nav(\'inquiries\')">⏰ Follow-ups</button>' +
        '<button class="qchip" onclick="bookingFilter=\'active\';nav(\'bookings\')">📅 Bookings</button>' +
        '<button class="qchip" onclick="openExpenseForm()">🧾 Add expense</button>' +
        '<button class="qchip" onclick="openSearchSheet()">🔍 Search</button>' +
      '</div></div>' +
    '<div class="hero" onclick="bookingFilter=\'active\';nav(\'bookings\')">' +
      '<div class="hk">📅 '+esc(mt.label)+' · '+mt.count+' event'+(mt.count===1?'':'s')+'</div>' +
      '<div class="hv">'+fmtMoney(mt.paid)+'</div>' +
      '<div class="hd">collected of '+fmtMoney(mt.net)+' booked this month · '+mp+'%</div>' +
      '<div class="hbar"><i style="width:'+mp+'%"></i></div>' +
      '<div class="hrow"><div><b>'+fmtMoney(mt.due)+'</b>still to collect</div><div><b>'+fmtMoney(pendingTotal)+'</b>due across all bookings</div></div>' +
    '</div>' +
    (dueList.length ? (
      '<div class="card" style="margin-bottom:14px; border-color:var(--warn);">' +
        '<div class="section-title" style="margin-top:0;color:var(--warn)">Follow-ups due</div>' +
        dueList.slice(0,4).map(function(f){
          var inq = DB.inquiries.find(function(i){return i.id===f.inquiryId;});
          return '<div class="linkrow">' +
            '<span style="cursor:pointer;flex:1;" onclick="openInquiryDetail(\''+f.inquiryId+'\')">'+esc(inq?inq.name:'Unknown')+' — '+esc(f.note||'Follow up')+
              '<br><span style="color:var(--warn);font-weight:700;font-size:12px;">'+fmtDateTime(f.dueAt)+'</span></span>' +
            '<span style="display:flex;gap:6px;">' +
              '<button class="btn ghost sm" onclick="openFollowupForm(\''+f.inquiryId+'\',\''+f.id+'\',\'close\')">Edit</button>' +
              '<button class="btn ghost sm" onclick="markFollowupDone(\''+f.id+'\',\''+f.inquiryId+'\',true)">Done</button>' +
            '</span></div>';
        }).join('') +
      '</div>'
    ) : '') +
    '<div class="card" style="margin-bottom:14px;">' +
      '<div class="gauge-wrap">' +
        '<svg class="gauge" id="dashGauge" width="76" height="76"></svg>' +
        '<div class="gauge-label"><b id="dashHealthLbl"></b><br>Business health score — combines revenue trend, conversion, payment collection and equipment/transport payback pace.</div>' +
      '</div>' +
    '</div>' +
    '<div class="section-title">Insights</div>' +
    '<div class="insbtns">' + INSIGHT_SECTIONS.map(function(x){ return '<button class="insbtn" onclick="openInsights(\''+x.key+'\')"><span>'+x.icon+'</span>'+esc(x.label)+'</button>'; }).join('') + '</div>' +
    '<div class="section-title">Overview</div>' +
    '<div class="tiles">' +
      tile('Total events', totalEvents, 'confirmed + completed', 'events') +
      tile('Open inquiries', openInq, 'awaiting follow-up', 'openInquiries') +
      tile('Active bookings', totalBookings, 'confirmed (not yet completed)', 'activeBookings') +
      tile('Revenue so far', fmtMoney(totalRevenue), 'all events (confirmed + completed)', 'revenue') +
      tile('Inquiry → booking', convRate.toFixed(0)+'%', 'conversion rate', 'conversion') +
      tile('Avg. booking value', fmtMoney(avgBooking), 'revenue per event', 'avgBooking') +
    '</div>' +
    spendDashHtml() +
    '<div class="section-title">Capital payback</div>' +
    '<div class="card" style="margin-bottom:10px;">' +
      paybackRow('Equipment', equipPace, DB.settings.equipmentTotalInvestment, 'equipmentPayback') +
      '<div style="height:12px"></div>' +
      paybackRow('Transport', transPace, DB.settings.transportTotalInvestment, 'transportPayback') +
    '</div>' +
    (pendingBookings.length ? (
      '<div class="section-title">Pending payments</div>' +
      '<div class="card">' +
        '<div class="kv"><span class="k">'+pendingBookings.length+' booking(s) with balance due</span><span class="v" style="color:var(--warn)">'+fmtMoney(pendingTotal)+'</span></div>' +
        '<button class="btn ghost sm" style="margin-top:10px;width:100%" onclick="nav(\'bookings\');setBookingFilter(\'pending\')">View pending bookings</button>' +
      '</div>'
    ) : '');

  drawRing(document.getElementById('dashGauge'), health.total, 76, 8, healthColor(health.total));
  document.getElementById('dashHealthLbl').textContent = health.total + '/100 · ' + healthLabel(health.total);
  drawRing(document.getElementById('healthRingMini'), health.total, 22, 3, healthColor(health.total));
  document.getElementById('healthValMini').textContent = health.total;
  document.getElementById('healthValMini').style.color = healthColor(health.total);
}
function spendDashHtml(){
  var t = spendTotals();
  var spentPct = t.revenue>0 ? clamp(t.total/t.revenue*100,0,100) : (t.total>0?100:0);
  return '<div class="section-title">Spend &amp; profit</div>' +
    '<div class="card" style="margin-bottom:10px;cursor:pointer;" onclick="openSpendSummary()">' +
      '<div class="tiles" style="grid-template-columns:1fr 1fr 1fr;gap:8px;">' +
        '<div><div class="tlabel" style="font-size:11px;color:var(--ink-dim);font-weight:600;">Revenue</div><div class="num" style="font-weight:700;font-family:Sora,sans-serif;">'+fmtMoney(t.revenue)+'</div></div>' +
        '<div><div class="tlabel" style="font-size:11px;color:var(--ink-dim);font-weight:600;">Expenses</div><div class="num" style="font-weight:700;font-family:Sora,sans-serif;color:var(--warn)">'+fmtMoney(t.total)+'</div></div>' +
        '<div><div class="tlabel" style="font-size:11px;color:var(--ink-dim);font-weight:600;">Profit</div><div class="num" style="font-weight:700;font-family:Sora,sans-serif;color:'+profitColor(t.profit)+'">'+fmtMoney(t.profit)+'</div></div>' +
      '</div>' +
      '<div class="segbar"><i style="width:'+spentPct+'%;background:var(--warn)"></i></div>' +
      '<div style="display:flex;justify-content:space-between;font-size:11.5px;color:var(--ink-dim);margin-top:6px;">' +
        '<span>'+(t.revenue>0 ? spentPct.toFixed(0)+'% of revenue spent · '+t.margin.toFixed(0)+'% margin' : 'No revenue yet')+'</span><span style="color:var(--primary);font-weight:700;">Per event ›</span></div>' +
    '</div>';
}
function tile(label, val, sub, kind){
  var click = kind ? ' onclick="openTileDetail(\''+kind+'\')" style="cursor:pointer;"' : '';
  return '<div class="tile"'+click+'><div class="tlabel">'+esc(label)+'</div><div class="tval num">'+val+'</div><div class="tsub">'+esc(sub)+'</div></div>';
}
function paybackRow(label, pct, total, kind){
  var barPct = clamp(pct,0,100);
  var color = pct>=100 ? getCss('--good') : pct>=60 ? getCss('--primary') : getCss('--warn');
  var click = kind ? ' onclick="openTileDetail(\''+kind+'\')" style="cursor:pointer;"' : '';
  return '<div'+click+'><div style="display:flex;justify-content:space-between;font-size:13px;"><span style="font-weight:700">'+label+'</span>' +
    '<span class="num" style="font-weight:700;color:'+color+'">'+pct.toFixed(0)+'% of '+fmtMoney(total)+'</span></div>' +
    '<div class="segbar"><i style="width:'+barPct+'%;background:'+color+'"></i></div></div>';
}
renderers.dashboard = renderDashboard;

/* ---- Dashboard tile drill-down: tabular detail behind each stat ---- */
// Every list in the app runs oldest date first (soonest event at the top). Undated items go last.
function byDateAsc(key){
  return function(a,b){
    var ad = a[key] || '', bd = b[key] || '';
    if(ad!==bd){ if(!ad) return 1; if(!bd) return -1; return ad < bd ? -1 : 1; }
    return (a.createdAt||'').localeCompare(b.createdAt||'');
  };
}
var byEventDateDesc = byDateAsc('eventDate');
// Expenses: by the date of the event they belong to; general expenses by their own date.
function expenseEventDate(e){
  var b = e.bookingId ? DB.bookings.find(function(x){return x.id===e.bookingId;}) : null;
  return (b && b.eventDate) || e.date || '';
}
function byExpenseEventDate(a,b){
  var ad = expenseEventDate(a), bd = expenseEventDate(b);
  if(ad!==bd){ if(!ad) return 1; if(!bd) return -1; return ad < bd ? -1 : 1; }
  return (a.date||'').localeCompare(b.date||'');
}
// Follow-ups: by the event date of their inquiry, then by when they're due.
function byFollowupEventDate(a,b){
  var ia = DB.inquiries.find(function(x){return x.id===a.inquiryId;}), ib = DB.inquiries.find(function(x){return x.id===b.inquiryId;});
  var ad = (ia && ia.eventDate) || '', bd = (ib && ib.eventDate) || '';
  if(ad!==bd){ if(!ad) return 1; if(!bd) return -1; return ad < bd ? -1 : 1; }
  return new Date(a.dueAt)-new Date(b.dueAt);
} // name kept for existing call sites; now ascending
function bookingsTableHtml(list){
  if(!list.length) return emptyState('Nothing here yet','');
  var rows = list.map(function(b){
    return '<tr onclick="openBookingDetail(\''+b.id+'\')">' +
      '<td>'+fmtDateShort(b.eventDate)+'</td>' +
      '<td>'+esc(b.name)+'</td>' +
      '<td>'+esc(b.eventType)+'</td>' +
      '<td class="num">'+fmtMoney(bookingNet(b))+'</td>' +
      '<td class="num">'+fmtMoney(balanceDue(b))+'</td>' +
      '<td><span class="badge '+b.status+'">'+b.status+'</span></td>' +
    '</tr>';
  }).join('');
  var total = list.reduce(function(s,b){return s+bookingNet(b);},0);
  var avg = list.length ? total/list.length : 0;
  return '<div style="overflow-x:auto;"><table class="dtable"><thead><tr>' +
    '<th>Date</th><th>Client</th><th>Event Type</th><th class="num">Amount</th><th class="num">Balance Due</th><th>Status</th>' +
    '</tr></thead><tbody>'+rows+'</tbody>' +
    '<tfoot><tr><td colspan="6">'+list.length+' booking(s) &middot; Total '+fmtMoney(total)+' &middot; Avg '+fmtMoney(avg)+'</td></tr></tfoot>' +
    '</table></div>';
}
function inquiriesTableHtml(list){
  if(!list.length) return emptyState('Nothing here yet','');
  var rows = list.map(function(i){
    return '<tr onclick="openInquiryDetail(\''+i.id+'\')">' +
      '<td>'+fmtDateShort(i.eventDate)+'</td>' +
      '<td>'+esc(i.name)+'</td>' +
      '<td>'+esc(i.eventType)+'</td>' +
      '<td>'+esc(i.channel||'—')+'</td>' +
      '<td><span class="badge '+i.status+'">'+statusLabel(i.status)+'</span></td>' +
    '</tr>';
  }).join('');
  return '<div style="overflow-x:auto;"><table class="dtable"><thead><tr>' +
    '<th>Event Date</th><th>Client</th><th>Event Type</th><th>Channel</th><th>Status</th>' +
    '</tr></thead><tbody>'+rows+'</tbody>' +
    '<tfoot><tr><td colspan="5">'+list.length+' inquiry(ies)</td></tr></tfoot>' +
    '</table></div>';
}
function conversionTableHtml(){
  var total = DB.inquiries.length;
  var statuses = ['open','followup','converted','lost'];
  var rows = statuses.map(function(st){
    var count = DB.inquiries.filter(function(i){return i.status===st;}).length;
    var pct = total ? (count/total*100) : 0;
    return '<tr><td><span class="badge '+st+'">'+statusLabel(st)+'</span></td><td class="num">'+count+'</td><td class="num">'+pct.toFixed(1)+'%</td></tr>';
  }).join('');
  var converted = DB.inquiries.filter(function(i){return i.status==='converted';}).length;
  return '<div style="overflow-x:auto;"><table class="dtable"><thead><tr><th>Status</th><th class="num">Count</th><th class="num">% of total</th></tr></thead>' +
    '<tbody>'+rows+'</tbody>' +
    '<tfoot><tr><td colspan="3">'+total+' total inquiries &middot; '+converted+' converted to bookings</td></tr></tfoot></table></div>';
}
function paybackTableHtml(kind){
  var s = DB.settings;
  var list = liveBookings().slice().sort(byEventDateDesc);
  var label = kind==='equipment' ? 'Equipment' : 'Transport';
  if(!list.length) return emptyState('No bookings yet', 'Recovery builds up as you add bookings.');
  var rows = list.map(function(b){
    var alloc = s.eventTypeAlloc[b.eventType] || DEFAULT_ALLOC.Other;
    var amt = kind==='equipment' ? (Number(alloc.equip)||0) : (Number(alloc.transport)||0);
    return '<tr onclick="openBookingDetail(\''+b.id+'\')">' +
      '<td>'+fmtDateShort(b.eventDate)+'</td>' +
      '<td>'+esc(b.name)+'</td>' +
      '<td>'+esc(b.eventType)+'</td>' +
      '<td class="num">'+fmtMoney(amt)+'</td>' +
    '</tr>';
  }).join('');
  var fromBookings = list.reduce(function(sum,b){
    var alloc = s.eventTypeAlloc[b.eventType] || DEFAULT_ALLOC.Other;
    return sum + (kind==='equipment' ? (Number(alloc.equip)||0) : (Number(alloc.transport)||0));
  },0);
  var already = Number(kind==='equipment' ? s.equipmentAlreadyRecovered : s.transportAlreadyRecovered)||0;
  return '<div class="hint" style="margin-bottom:10px;">Each booking contributes the '+label.toLowerCase()+' cost allocated to its event type (set in More &rarr; Settings). The amount already recovered before this app ('+fmtMoney(already)+') is added on top and is not tied to a specific booking.</div>' +
    '<div style="overflow-x:auto;"><table class="dtable"><thead><tr><th>Event Date</th><th>Client</th><th>Event Type</th><th class="num">'+label+' Allocation</th></tr></thead>' +
    '<tbody>'+rows+'</tbody>' +
    '<tfoot><tr><td colspan="4">From bookings: '+fmtMoney(fromBookings)+' + already recovered: '+fmtMoney(already)+' = '+fmtMoney(fromBookings+already)+' total</td></tr></tfoot></table></div>';
}
function openTileDetail(kind){
  var activeBookings = liveBookings().slice().sort(byEventDateDesc);
  var title, html;
  if(kind==='events'){
    title = 'Total Events — confirmed + completed'; html = bookingsTableHtml(activeBookings);
  } else if(kind==='openInquiries'){
    var openInqs = DB.inquiries.filter(isOpenInquiry)
      .slice().sort(byEventDateAsc);
    title = 'Open Inquiries'; html = inquiriesTableHtml(openInqs);
  } else if(kind==='activeBookings'){
    title = 'Active Bookings — confirmed'; html = bookingsTableHtml(confirmedBookings().slice().sort(byEventDateDesc));
  } else if(kind==='revenue'){
    title = 'Revenue — All Events'; html = bookingsTableHtml(activeBookings);
  } else if(kind==='avgBooking'){
    title = 'Booking Values'; html = bookingsTableHtml(activeBookings);
  } else if(kind==='conversion'){
    title = 'Inquiry → Booking Breakdown'; html = conversionTableHtml();
  } else if(kind==='equipmentPayback'){
    title = 'Equipment Payback Detail'; html = paybackTableHtml('equipment');
  } else if(kind==='transportPayback'){
    title = 'Transport Payback Detail'; html = paybackTableHtml('transport');
  } else { return; }
  openSheet(title, html);
}

/* ================================ FOLLOW-UP DUE CHECK ================================ */
function getDueFollowups(){
  var now = Date.now();
  return DB.followups.filter(function(f){ return !f.done && new Date(f.dueAt).getTime() <= now; })
    .sort(function(a,b){return new Date(a.dueAt)-new Date(b.dueAt);});
}
var notifiedIds = {};
function checkFollowupsDue(silent){
  if(!DB) return;
  var due = getDueFollowups();
  var dot = document.getElementById('inqDot');
  dot.hidden = due.length===0;
  var sdot = document.getElementById('sideInqDot'); if(sdot) sdot.hidden = due.length===0;
  if(currentTab==='dashboard') renderDashboard();
  if(!silent && due.length){
    if('Notification' in window && Notification.permission==='granted'){
      due.forEach(function(f){
        if(notifiedIds[f.id]) return;
        notifiedIds[f.id]=true;
        try{
          var inq = DB.inquiries.find(function(i){return i.id===f.inquiryId;});
          new Notification('Follow-up due: '+(inq?inq.name:'Inquiry'), {body: f.note||'Tap to open '+APP_NAME});
        }catch(e){}
      });
    }
  }
}

/* ================================ INQUIRIES ================================ */
var inquiryFilter = 'active';
// One "Follow-ups" chip (the reminder list). The old separate "Followup" status chip was a duplicate.
var INQ_FILTERS = ['active','duefollowups','open','converted','lost','all'];
var INQ_FILTER_LABELS = {active:'Active', duefollowups:'Follow-ups', open:'Open', converted:'Booked', lost:'Lost', all:'All'};
var STATUS_LABELS = {open:'open', followup:'follow-up', converted:'booked', lost:'lost'};
function statusLabel(st){ return STATUS_LABELS[st] || st; }
function isOpenInquiry(i){ return i.status==='open' || i.status==='followup'; }
// Soonest event first; inquiries without an event date go to the end (by inquiry date).
function byEventDateAsc(a,b){
  var ad = a.eventDate || '', bd = b.eventDate || '';
  if(ad && bd && ad!==bd) return ad < bd ? -1 : 1;
  if(!ad !== !bd) return ad ? -1 : 1;
  return (a.inquiryDate||'').localeCompare(b.inquiryDate||'');
}
function locationText(rec){
  if(!rec) return '';
  return [rec.partyHall, rec.location, rec.area].filter(function(x){return x && String(x).trim();}).join(', ');
}
function renderInquiries(){
  var el = document.getElementById('view-inquiries');
  var chipsHtml = '<div class="chipwrap" id="inqFilterChips" style="margin-bottom:14px;">' +
      INQ_FILTERS.map(function(f){
        return '<button class="chip'+(inquiryFilter===f?' sel':'')+'" data-f="'+f+'">'+esc(INQ_FILTER_LABELS[f]||f)+'</button>';
      }).join('') +
    '</div>';

  if(inquiryFilter==='duefollowups'){
    el.innerHTML =
      '<h2 class="disp" style="margin:2px 0 12px;">Inquiries</h2>' + chipsHtml +
      '<div class="hint" style="margin-bottom:10px;">Everything you still need to follow up on, by event date (soonest first).</div>' +
      '<div class="card" style="padding:6px 10px;">' + renderFollowupTaskRows() + '</div>';
  } else {
    if(INQ_FILTERS.indexOf(inquiryFilter)===-1) inquiryFilter = 'active';
    var list = DB.inquiries.slice().sort(byEventDateAsc);
    if(inquiryFilter==='all'){}
    else if(inquiryFilter==='active') list = list.filter(isOpenInquiry);
    else if(inquiryFilter==='open') list = list.filter(isOpenInquiry).filter(function(i){return i.status==='open';});
    else list = list.filter(function(i){return i.status===inquiryFilter;});

    el.innerHTML =
      '<h2 class="disp" style="margin:2px 0 12px;">Inquiries</h2>' + chipsHtml +
      '<div class="card" style="padding:6px 10px;">' +
        (list.length ? list.map(inquiryRow).join('') : emptyState('No inquiries here', 'Tap the + button to log a new inquiry.')) +
      '</div>';
  }

  el.querySelectorAll('#inqFilterChips .chip').forEach(function(btn){
    btn.onclick = function(){ inquiryFilter = btn.dataset.f; renderInquiries(); };
  });
}
function followupTaskRow(f){
  var inq = DB.inquiries.find(function(x){return x.id===f.inquiryId;});
  var overdue = !f.done && new Date(f.dueAt).getTime() <= Date.now();
  return '<div class="list-row"'+(f.done?' style="opacity:.6"':'')+'>' +
    '<div class="avatar" style="cursor:pointer;" onclick="openInquiryDetail(\''+f.inquiryId+'\')">'+initials(inq?inq.name:'?')+'</div>' +
    '<div class="row-main">' +
      '<div class="row-title" style="cursor:pointer;" onclick="openInquiryDetail(\''+f.inquiryId+'\')">'+esc(inq?inq.name:'Unknown')+'</div>' +
      (inq ? eventLinesHtml(inq) : '') +
      '<div class="row-sub" style="cursor:pointer;white-space:normal;" onclick="openFollowupForm(\''+f.inquiryId+'\',\''+f.id+'\',\'close\')">'+
        (f.done?'<s>':'')+esc(f.note||'Follow up')+(f.done?'</s>':'')+' · <span style="color:'+(overdue?'var(--bad)':'var(--ink-dim)')+';font-weight:'+(overdue?'700':'600')+'">'+fmtDateTime(f.dueAt)+'</span></div>' +
    '</div>' +
    '<div class="row-end" style="display:flex;flex-direction:column;gap:6px;align-items:flex-end;">' +
      '<button class="btn ghost sm" onclick="openFollowupForm(\''+f.inquiryId+'\',\''+f.id+'\',\'close\')">Edit</button>' +
      (f.done ? '' :
        calButton(followupCalEvent(f, inq?inq.name:''), usesGoogleCal() ? 'Add to cal' : 'Calendar') +
        calEditButton(followupCalEvent(f, inq?inq.name:''), 'Edit in cal') +
        '<button class="btn ghost sm" onclick="markFollowupDone(\''+f.id+'\',\''+f.inquiryId+'\',true)">Done</button>') +
    '</div>' +
  '</div>';
}
var showDoneFollowups = false;
function toggleDoneFollowups(){ showDoneFollowups = !showDoneFollowups; renderInquiries(); }
function renderFollowupTaskRows(){
  var due = DB.followups.filter(function(f){return !f.done;}).sort(byFollowupEventDate);
  var done = DB.followups.filter(function(f){return f.done;}).sort(byFollowupEventDate);
  var html = due.length ? due.map(followupTaskRow).join('')
    : emptyState('No follow-ups pending', 'Set a reminder from an inquiry, or when creating a new one.');
  if(done.length){
    html += '<button class="btn ghost sm" style="width:100%;margin-top:10px;" onclick="toggleDoneFollowups()">'+(showDoneFollowups?'Hide':'Show')+' completed follow-ups ('+done.length+')</button>';
    if(showDoneFollowups) html += done.map(followupTaskRow).join('');
  }
  return html;
}
function emptyState(title, sub){
  return '<div class="empty"><svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9" stroke-width="1.6"/><path d="M9 12h6M12 9v6" stroke-width="1.6" stroke-linecap="round"/></svg><p><b>'+esc(title)+'</b><br>'+esc(sub)+'</p></div>';
}
// Two lines under the name on the Inquiries and Bookings lists:
// "Event type · Event date" and "Party hall · Location · Area" (blank parts are skipped).
function eventLinesHtml(rec){
  var venue = [rec.partyHall, rec.location, rec.area].filter(function(x){return x && String(x).trim();});
  return '<div class="row-sub">'+esc(rec.eventType||'—')+' · '+fmtDateShort(rec.eventDate)+'</div>' +
    '<div class="row-sub" style="white-space:normal;">'+(venue.length ? esc(venue.join(' · ')) : '<span style="opacity:.6">No venue yet</span>')+'</div>';
}
function inquiryRow(i){
  var b = bookingForInquiry(i.id);
  var money = b ? ('<div class="row-sub num" style="margin-top:3px;">'+(hasPayment(b) ? fmtMoney(paidSoFarAll(b))+' paid' : 'Quote '+fmtMoney(bookingNet(b)))+'</div>') : '';
  return '<div class="list-row" onclick="openInquiryDetail(\''+i.id+'\')" style="cursor:pointer;">' +
    '<div class="avatar">'+initials(i.name)+'</div>' +
    '<div class="row-main">' +
      '<div class="row-title">'+esc(i.name)+'</div>' +
      eventLinesHtml(i) +
    '</div>' +
    '<div class="row-end"><span class="badge '+i.status+'">'+statusLabel(i.status)+'</span>'+money+'</div>' +
  '</div>';
}
renderers.inquiries = renderInquiries;

function setBookingFilter(f){ bookingFilter=f; nav('bookings'); }

/* ---- New / edit inquiry form ---- */
function openInquiryForm(prefill, editId){
  var editing = editId ? DB.inquiries.find(function(x){return x.id===editId;}) : null;
  if(editId && !editing) return;
  prefill = editing || prefill || {};
  var ownBooking = editing ? bookingForInquiry(editing.id) : null;
  var f = {
    inquiryDate: prefill.inquiryDate || todayStr(),
    name: prefill.name||'', phone: prefill.phone||'', altPhone: prefill.altPhone||'', email: prefill.email||'',
    location: prefill.location||'', area: prefill.area||'', partyHall: prefill.partyHall||'', eventType: prefill.eventType||'', channel: prefill.channel||'',
    inquiryType: prefill.inquiryType||'New Client', eventDate: prefill.eventDate||'', eventSlot: prefill.eventSlot||(prefill.eventTime?'Other':''), eventTime: prefill.eventTime||'', notes: prefill.notes||'',
    clientId: prefill.clientId||'', referredByClientId: prefill.referredByClientId||'', referredByName: prefill.referredByName||''
  };
  function presetOr(list, v){ return !v || list.indexOf(v)>-1 ? v : null; }
  // Values typed into an "Other" box come back as free text: select the Other chip and refill the box.
  var etSel = presetOr(EVENT_TYPES, f.eventType), etOther = etSel===null ? f.eventType.replace(/^Other:\s*/,'') : '';
  var chSel = presetOr(CHANNELS, f.channel), chOther = chSel===null ? f.channel.replace(/^Others:\s*/,'') : '';
  if(etSel===null) etSel = 'Other'; if(chSel===null) chSel = 'Others';
  var body =
    '<div class="field"><label>Inquiry date</label><input type="date" id="fInqDate" value="'+f.inquiryDate+'"></div>' +
    clientNameFieldHtml('f', f.name) +
    '<div class="field"><label>Phone</label><input type="tel" id="fPhone" placeholder="10-digit mobile" value="'+esc(f.phone)+'"></div>' +
    '<div class="field"><label>Alternate contact <span style="opacity:.6">(optional)</span></label><input type="tel" id="fAltPhone" value="'+esc(f.altPhone)+'"></div>' +
    '<div class="field"><label>Email <span style="opacity:.6">(optional)</span></label><input type="text" id="fEmail" placeholder="name@example.com" value="'+esc(f.email)+'"></div>' +
    '<div class="field"><label>Party hall / venue <span style="opacity:.6">(optional)</span></label><input type="text" id="fPartyHall" placeholder="e.g. Sri Lakshmi Mahal" value="'+esc(f.partyHall)+'"></div>' +
    locationPickerHtml('f', f.location, f.area) +
    '<div class="field"><label>Event type</label>' + chips('fEventType', EVENT_TYPES, etSel) +
      otherBox('fEventTypeOther', 'Type the event type', etSel==='Other') + '</div>' +
    '<div class="field"><label>Enquiry channel</label>' + chips('fChannel', CHANNELS, chSel) +
      otherBox('fChannelOther', 'Type the channel', chSel==='Others') + '</div>' +
    '<div class="field"><label>Inquiry type</label>' + chips('fInquiryType', INQUIRY_TYPES, f.inquiryType) +
      '<div class="hint" id="fCliNote"></div></div>' +
    clientPickerHtml('fCli', 'Client ID', 'Create a new ID, or pick the client from the closest matches to the name and phone above.') +
    clientPickerHtml('fRef', 'Referred by', 'Search for the client who referred them. If the referrer isn\'t a client, type their name and pick “Not an existing client”.') +
    (editing && editing.status==='lost' ? lostReasonHtml('fl', editing.lostReason) : '') +
    '<div class="field"><label>Event date <span style="opacity:.6">(optional)</span></label><input type="date" id="fEventDate" value="'+esc(f.eventDate)+'"></div>' +
    slotPickerHtml('fEv', 'Event start time', f.eventSlot, f.eventTime, true) +
    '<div id="conflictBox"></div>' +
    (editing ? '' : '<div class="section-title" style="margin-top:6px;">Follow-up reminder <span style="opacity:.6;text-transform:none;font-weight:600;">(optional)</span></div>' +
    fuWhenHtml('fFu', '', followupDefaultTime(), true) +
    '<div class="field"><label>Reminder note <span style="opacity:.6">(optional)</span></label><input type="text" id="fFollowupNote" placeholder="e.g. Call back with quote"></div>' +
    '<div id="fCalLinkWrap" style="display:none;margin:-6px 0 14px;"><button type="button" class="btn ghost sm" id="fCalLink">Add reminder to calendar</button></div>') +
    (ownBooking ? '<div class="hint" style="margin-bottom:14px;">This inquiry has a booking. Name, phone, venue, location, event type and channel changes are copied to the booking too.</div>' : '') +
    '<div class="field"><label>Notes <span style="opacity:.6">(optional)</span></label><textarea id="fNotes" placeholder="Anything else to remember">'+esc(f.notes)+'</textarea></div>';
  var foot = '<button class="btn primary" id="saveInqBtn">'+(editing?'Save changes':'Save inquiry')+'</button>';
  openSheet(editing?'Edit Inquiry':'New Inquiry', body, foot);
  if(etOther) document.getElementById('fEventTypeOther').value = etOther;
  if(chOther) document.getElementById('fChannelOther').value = chOther;
  wireLocationPicker('f');
  wireContactPicker('f');
  wireAutofillGuard('f', 'fPartyHall');
  wireSlotPicker('fEv');
  if(editing && editing.status==='lost') wireLostReason('fl', editing.lostReason);
  wireChips('fEventType', false, function(){});
  wireOtherBox('fEventType', 'fEventTypeOther', ['Other']);
  wireChips('fChannel', false, function(){});
  wireOtherBox('fChannel', 'fChannelOther', ['Others']);
  // ---- client ID / referred-by pickers
  var nameEl = document.getElementById('fName'), phoneEl = document.getElementById('fPhone');
  var ownIds = [f.clientId].filter(Boolean);
  var cliPick = wireClientPicker('fCli', {
    selected: (editing || f.inquiryType==='Repeat Client') ? f.clientId : '',
    getName: function(){ return nameEl.value; }, getPhone: function(){ return phoneEl.value; },
    newLabel: 'Create a new client ID', newSub: 'Not in the list — give this client the next ID', newFirst: true
  });
  var refPick = wireClientPicker('fRef', {
    selected: f.referredByClientId || (f.referredByName ? '__new' : ''),
    exclude: ownIds,
    newLabel: 'Not an existing client', newSub: 'Keep only the name typed in the search box', newFirst: true
  });
  if(f.referredByName && !f.referredByClientId) document.getElementById('fRefFilter').value = f.referredByName;
  function syncClientBoxes(){
    var t = getChipValue('fInquiryType', false);
    var showCli = t==='Repeat Client' || !!editing; // when editing, the client ID can be changed for any inquiry type
    document.getElementById('fCliWrap').style.display = showCli ? '' : 'none';
    document.getElementById('fRefWrap').style.display = t==='Referral' ? '' : 'none';
    if(showCli){
      if(!cliPick.sel && !editing) cliPick.sel = strongClientMatch(nameEl.value, phoneEl.value);
      cliPick.draw();
    }
    if(t==='Referral') refPick.draw();
    var note = document.getElementById('fCliNote'), txt = '';
    if(t!=='Repeat Client'){
      var m = strongClientMatch(nameEl.value, phoneEl.value), mc = m && ownIds.indexOf(m)===-1 ? clientById(m) : null;
      if(mc && normPhone(phoneEl.value) && mc.phones[normPhone(phoneEl.value)])
        txt = 'This phone number belongs to '+mc.id+' ('+mc.name+'). If it\'s the same person, choose Repeat Client.';
      else if(!editing) txt = 'A new client ID will be given when you save.';
    }
    note.textContent = txt; note.style.display = txt ? '' : 'none';
  }
  // Editing: changing the inquiry type can de-link the inquiry from its client ID, so ask first; on Yes the
  // client ID is cleared and has to be picked again, on Cancel the previous type is put back.
  var prevType = f.inquiryType;
  function setTypeChip(v){ document.querySelectorAll('#fInquiryType .chip').forEach(function(b){ b.classList.toggle('sel', b.dataset.val===v); }); }
  wireChips('fInquiryType', false, function(t){
    if(t===prevType){ syncClientBoxes(); return; }
    if(editing && cliPick.sel && cliPick.sel!=='__new'){
      var c = clientById(cliPick.sel);
      var others = DB.inquiries.filter(function(x){ return x!==editing && x.clientId===cliPick.sel; }).length +
        DB.bookings.filter(function(b){ return b!==ownBooking && b.clientId===cliPick.sel; }).length;
      confirmModal({
        title:'Change the inquiry type?',
        warn:'This inquiry is linked to client ID '+cliPick.sel+(c && c.name ? ' ('+c.name+')' : '')+'. Changing the type from '+(prevType||'—')+' to '+(t||'—')+' could de-link it from that client'+(others ? ', which '+others+' other record'+(others===1?'':'s')+' also belong'+(others===1?'s':'')+' to' : '')+'.',
        message:'Do you want to go ahead? The client ID is cleared for this inquiry only (and its own booking) so you can pick it again'+(others ? '; the other records keep '+cliPick.sel : '')+'.',
        okText:'Yes, change it', cancelText:'Keep '+(prevType||'as is'),
        onOk:function(){ prevType = t; cliPick.sel = ''; syncClientBoxes(); toast('Client ID cleared — pick it again'); },
        onCancel:function(){ setTypeChip(prevType); syncClientBoxes(); }
      });
      return;
    }
    prevType = t; syncClientBoxes();
  });
  nameEl.addEventListener('input', syncClientBoxes); phoneEl.addEventListener('input', syncClientBoxes);
  syncClientBoxes();
  document.getElementById('fEventDate').addEventListener('change', checkFormConflict);
  checkFormConflict();

  function syncCalLink(){
    if(!document.getElementById('fFuDay')) return;
    var at = readFuWhen('fFu');
    var wrap = document.getElementById('fCalLinkWrap');
    if(!at){ wrap.style.display = 'none'; return; }
    var note = document.getElementById('fFollowupNote').value.trim();
    var nm = document.getElementById('fName').value.trim() || 'Inquiry';
    var ev = followupCalEvent({dueAt: at, note: note}, nm);
    document.getElementById('fCalLink').onclick = function(){ openCalendarEvent(ev); };
    wrap.style.display = '';
  }
  if(!editing){
    wireFuWhen('fFu', syncCalLink);
    document.getElementById('fFollowupNote').addEventListener('input', syncCalLink);
    document.getElementById('fName').addEventListener('input', syncCalLink);
  }

  function checkFormConflict(){
    var d = document.getElementById('fEventDate').value;
    var box = document.getElementById('conflictBox');
    if(!d){ box.innerHTML=''; return; }
    var conflict = findConflictingBooking(d, ownBooking ? ownBooking.id : null);
    if(conflict){
      box.innerHTML = '<div class="modal warnbox" style="margin:0 0 16px;padding:11px 13px;">Already booked on '+fmtDate(d)+': <b>'+esc(conflict.name)+'</b> ('+esc(conflict.eventType)+'). You can still take this inquiry.</div>';
    } else box.innerHTML = '';
  }

  document.getElementById('saveInqBtn').onclick = function(){
    var inquiryDate = document.getElementById('fInqDate').value;
    var name = document.getElementById('fName').value.trim();
    var phone = document.getElementById('fPhone').value.trim();
    var eventDate = document.getElementById('fEventDate').value;
    var locPick = readLocationPicker('f');
    var location = locPick.location, area = locPick.area;
    var partyHall = document.getElementById('fPartyHall').value.trim();
    var eventType = chipValueWithOther('fEventType','fEventTypeOther',['Other']);
    var channel = chipValueWithOther('fChannel','fChannelOther',['Others']);
    var inquiryType = getChipValue('fInquiryType', false);
    if(!inquiryDate){ toast('Pick the inquiry date'); return; }
    if(!name){ toast('Enter the client name'); return; }
    if(!phone){ toast('Enter the phone number'); return; }
    if(locPick.error){ toast(locPick.error); return; }
    if(!eventType){ toast('Pick an event type'); return; }
    if(!channel){ toast('Pick an enquiry channel'); return; }
    if(!inquiryType){ toast('Pick an inquiry type'); return; }
    if((inquiryType==='Repeat Client' || editing) && !cliPick.sel){ toast('Pick the client ID, or create a new one'); return; }
    var lostR = (editing && editing.status==='lost') ? readLostReason('fl') : null;
    if(lostR && lostR.error){ toast(lostR.error); return; }
    var refName = document.getElementById('fRefFilter').value.trim();
    if(inquiryType==='Referral' && !refPick.sel){ toast('Pick who referred them'); return; }
    if(inquiryType==='Referral' && refPick.sel==='__new' && !refName){ toast('Type the referrer\'s name in the search box'); return; }
    // Which client this inquiry belongs to.
    function resolveClientId(){
      // Editing: whatever is picked in the list (the current ID is pre-selected). New inquiry: the picked
      // client for a repeat client, otherwise the next ID.
      if((editing || inquiryType==='Repeat Client') && cliPick.sel && cliPick.sel!=='__new') return cliPick.sel;
      return nextClientId();
    }
    function referral(){
      if(inquiryType!=='Referral' || !refPick.sel) return {id:'', name:''};
      if(refPick.sel==='__new') return {id:'', name:refName};
      var rc = clientById(refPick.sel); return {id:refPick.sel, name: rc ? rc.name : ''};
    }
    var save = function(){
      var clientId = resolveClientId(), ref = referral();
      if(editing){
        editing.inquiryDate = inquiryDate; editing.name = name; editing.phone = phone;
        editing.altPhone = altPhoneOf('f');
        editing.email = document.getElementById('fEmail').value.trim();
        editing.location = location; editing.area = area; editing.partyHall = partyHall;
        editing.eventType = eventType; editing.channel = channel; editing.inquiryType = inquiryType;
        editing.clientId = clientId; editing.referredByClientId = ref.id; editing.referredByName = ref.name;
        if(lostR) editing.lostReason = lostR.value;
        editing.eventDate = eventDate; var evSlot = readSlotPicker('fEv'); editing.eventSlot = evSlot.slot; editing.eventTime = evSlot.time;
        editing.notes = document.getElementById('fNotes').value.trim(); editing.updatedAt = nowIso();
        if(ownBooking){
          ownBooking.name = name; ownBooking.phone = phone; ownBooking.altPhone = editing.altPhone;
          ownBooking.location = location; ownBooking.area = area; ownBooking.partyHall = partyHall;
          ownBooking.channel = channel; ownBooking.eventType = eventType; ownBooking.clientId = clientId;
        }
        saveData(); openInquiryDetail(editing.id); if(renderers[currentTab]) renderers[currentTab]();
        toast('Inquiry updated');
        return;
      }
      var followupAt = readFuWhen('fFu');
      var rec = {
        id: uid('INQ'), createdAt: nowIso(),
        inquiryDate: inquiryDate || todayStr(),
        name:name, phone:phone, altPhone: altPhoneOf('f'),
        email: document.getElementById('fEmail').value.trim(),
        location: location, area: area, partyHall: partyHall,
        eventType: eventType,
        channel: channel,
        inquiryType: inquiryType,
        clientId: clientId, referredByClientId: ref.id, referredByName: ref.name,
        eventDate: eventDate, eventSlot: readSlotPicker('fEv').slot, eventTime: readSlotPicker('fEv').time, notes: document.getElementById('fNotes').value.trim(),
        status: followupAt ? 'followup' : 'open'
      };
      DB.inquiries.push(rec);
      if(followupAt){
        DB.followups.push({id:uid('FU'), inquiryId:rec.id, dueAt:followupAt,
          note: document.getElementById('fFollowupNote').value.trim(), done:false, createdAt:nowIso()});
        maybeAskNotifPermission();
      }
      saveData(); closeSheet(); nav('inquiries'); checkFollowupsDue(true);
      toast(followupAt ? 'Inquiry saved with a follow-up reminder' : 'Inquiry saved');
    };
    var conflict = eventDate ? findConflictingBooking(eventDate, ownBooking ? ownBooking.id : null) : null;
    if(editing && editing.eventDate===eventDate) conflict = null; // date unchanged — don't nag again
    if(conflict){
      confirmModal({
        title:'Already booked that day',
        warn: fmtDate(eventDate)+' is already booked for '+conflict.name+' ('+conflict.eventType+').',
        message:'Do you still want to take this inquiry?', okText:'Take inquiry anyway',
        onOk: save
      });
    } else save();
  };
}

/* ---- Inquiry detail ---- */
function openInquiryDetail(id){
  var i = DB.inquiries.find(function(x){return x.id===id;});
  if(!i) return;
  var fups = DB.followups.filter(function(f){return f.inquiryId===id;}).sort(function(a,b){return new Date(a.dueAt)-new Date(b.dueAt);});
  var bk = bookingForInquiry(id);
  var body =
    '<div class="card" style="margin-bottom:14px;">' +
      '<div style="display:flex;align-items:center;gap:12px;margin-bottom:10px;">' +
        '<div class="avatar" style="width:46px;height:46px;font-size:16px;">'+initials(i.name)+'</div>' +
        '<div><div style="font-weight:700;font-size:16px;">'+esc(i.name)+'</div><span class="badge '+i.status+'">'+statusLabel(i.status)+'</span></div>' +
      '</div>' +
      '<div class="kv"><span class="k">Phone</span><span class="v">'+esc(i.phone||'—')+(i.altPhone?(' / '+esc(i.altPhone)):'')+'</span></div>' +
      (i.email ? '<div class="kv"><span class="k">Email</span><span class="v">'+esc(i.email)+'</span></div>' : '') +
      '<div class="kv"><span class="k">Party hall</span><span class="v">'+esc(i.partyHall||'—')+'</span></div>' +
      '<div class="kv"><span class="k">Location</span><span class="v">'+esc(i.location||'—')+'</span></div>' +
      '<div class="kv"><span class="k">Area</span><span class="v">'+esc(i.area||'—')+'</span></div>' +
      '<div class="kv"><span class="k">Event type</span><span class="v">'+esc(i.eventType)+'</span></div>' +
      '<div class="kv"><span class="k">Event date</span><span class="v">'+fmtDate(i.eventDate)+(slotText(i.eventSlot,i.eventTime)?' · '+esc(slotText(i.eventSlot,i.eventTime)):'')+'</span></div>' +
      '<div class="kv"><span class="k">Channel</span><span class="v">'+esc(i.channel||'—')+'</span></div>' +
      '<div class="kv"><span class="k">Inquiry type</span><span class="v">'+esc(i.inquiryType||'—')+'</span></div>' +
      '<div class="kv"><span class="k">Client ID</span><span class="v">'+esc(i.clientId||'—')+(i.clientId?' <span style="opacity:.65">· '+esc(clientSummary(i.clientId))+'</span>':'')+'</span></div>' +
      (i.status==='lost' ? '<div class="kv"><span class="k">Lost reason</span><span class="v">'+esc(lostReasonLabel(i.lostReason))+' <button class="btn ghost sm" style="margin-left:6px;" onclick="editLostReason(\''+i.id+'\')">Edit</button></span></div>' : '') +
      (i.referredByClientId || i.referredByName ? '<div class="kv"><span class="k">Referred by</span><span class="v">'+esc(i.referredByClientId ? (i.referredByClientId+' · '+((clientById(i.referredByClientId)||{}).name||i.referredByName||'')) : i.referredByName)+'</span></div>' : '') +
      '<div class="kv"><span class="k">Inquiry date</span><span class="v">'+fmtDate(i.inquiryDate)+'</span></div>' +
      (i.notes ? '<div class="kv"><span class="k">Notes</span><span class="v" style="text-align:right;max-width:60%;">'+esc(i.notes)+'</span></div>' : '') +
    '</div>' +
    (bk ? inquiryBookingCardHtml(bk) : '') +
    '<div class="section-title">Follow-ups <span style="opacity:.6;text-transform:none;font-weight:600;">— tap one to edit</span></div>' +
    '<div class="card" style="margin-bottom:14px;">' +
      (fups.length ? fups.map(function(f){
        return '<div class="linkrow">' +
          '<span style="cursor:pointer;flex:1;text-decoration:'+(f.done?'line-through':'none')+';opacity:'+(f.done?'.5':'1')+'" onclick="openFollowupForm(\''+id+'\',\''+f.id+'\')">'+esc(f.note||'Follow up')+' — '+fmtDateTime(f.dueAt)+' <span class="edit-ic" style="color:var(--primary);font-size:11.5px;">Edit</span></span>' +
          (!f.done ? (
            '<span style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;">' +
            calButton(followupCalEvent(f, i.name), usesGoogleCal() ? 'Add to cal' : 'Calendar') +
            calEditButton(followupCalEvent(f, i.name), 'Edit in cal') +
            '<button class="btn ghost sm" onclick="markFollowupDone(\''+f.id+'\',\''+id+'\')">Done</button>' +
            '</span>'
          ) : '') +
        '</div>';
      }).join('') : emptyState('No follow-ups yet','Set a reminder below.')) +
      '<button class="btn ghost sm" style="margin-top:10px;width:100%" onclick="openFollowupForm(\''+id+'\')">+ Set follow-up reminder</button>' +
    '</div>' +
    inquiryActionsHtml(i, bk);

  openSheet('Inquiry', body);
  setSheetHeadExtra('<button class="btn ghost sm" onclick="editInquiry(\''+id+'\')">Edit</button>');
}
// Money side of an inquiry: the quote while there's no payment, or the booking once there is.
function inquiryBookingCardHtml(b){
  var paid = paidSoFarAll(b), disc = discountTotal(b), due = balanceDue(b);
  var title = hasPayment(b) ? ('Booking · '+b.status) : 'Quote — no payment yet';
  return '<div class="section-title">'+esc(title)+'</div>' +
    '<div class="card" style="margin-bottom:14px;">' +
      '<div class="kv"><span class="k">Event date</span><span class="v">'+fmtDate(b.eventDate)+(slotText(b.startSlot,b.startTime)?' · '+esc(slotText(b.startSlot,b.startTime)):'')+'</span></div>' +
      '<div class="kv"><span class="k">Booking amount</span><span class="v">'+fmtMoney(b.totalAmount)+'</span></div>' +
      (disc ? '<div class="kv"><span class="k">Discount</span><span class="v" style="color:var(--bad)">−'+fmtMoney(disc)+'</span></div>' : '') +
      '<div class="kv"><span class="k">Client pays</span><span class="v">'+fmtMoney(bookingNet(b))+'</span></div>' +
      '<div class="kv"><span class="k">Paid so far</span><span class="v" style="color:var(--good)">'+fmtMoney(paid)+'</span></div>' +
      '<div class="kv"><span class="k">Balance due</span><span class="v" style="color:'+(due>0?'var(--warn)':'var(--good)')+'">'+fmtMoney(due)+'</span></div>' +
      ((b.payments||[]).length ? '<div style="height:6px"></div>' + paymentRowsHtml(b, 'inquiry') : '') +
      '<div class="btnrow" style="margin-top:10px;">' +
        (due>0 || !hasPayment(b) ? '<button class="btn ghost sm" onclick="openPaymentForm(\''+b.id+'\',null,\'inquiry\')">'+(hasPayment(b)?'+ Add payment':'+ Record advance')+'</button>' : '') +
        '<button class="btn ghost sm" onclick="openBookingDetail(\''+b.id+'\')">'+(hasPayment(b)?'Open booking':'Open quote details')+'</button>' +
      '</div>' +
    '</div>';
}
function inquiryActionsHtml(i, bk){
  if(i.status==='converted') return '<div class="hint">This inquiry is a booking — it has a payment recorded. Delete all its payments and it moves back to the inquiry list.</div>';
  if(i.status==='lost') return '<button class="btn ghost" onclick="reopenInquiry(\''+i.id+'\')">Reopen inquiry</button>';
  return '<div class="btnrow" style="margin-bottom:10px;">' +
      '<button class="btn danger" onclick="markInquiryLost(\''+i.id+'\')">Mark lost</button>' +
      (bk ? '<button class="btn primary" onclick="openPaymentForm(\''+bk.id+'\',null,\'inquiry\')">Record advance</button>'
          : '<button class="btn primary" onclick="openConvertForm(\''+i.id+'\')">Convert to booking</button>') +
    '</div>' +
    '<div class="hint">It becomes a booking (and leaves this list) as soon as a payment such as an advance is recorded.</div>';
}
function reopenInquiry(id){
  var i = DB.inquiries.find(function(x){return x.id===id;});
  if(!i) return;
  i.status = DB.followups.some(function(f){return f.inquiryId===id && !f.done;}) ? 'followup' : 'open';
  syncInquiryStatus(i);
  saveData(); openInquiryDetail(id); if(renderers[currentTab]) renderers[currentTab](); toast('Inquiry reopened');
}
function editInquiry(id){ openInquiryForm(null, id); }
function markFollowupDone(fid, inqId, refreshListOnly){
  var f = DB.followups.find(function(x){return x.id===fid;});
  if(!f) return;
  f.done = true; syncFollowupStatus(f.inquiryId); saveData(); checkFollowupsDue(true);
  if(refreshListOnly){ if(renderers[currentTab]) renderers[currentTab](); toast('Marked done'); }
  else { openInquiryDetail(inqId); }
}
/* ---- Lost reason: Price, Date taken, No reply, Went elsewhere, or Other (typed). Asked when an inquiry is
   marked lost; editable later from the inquiry detail or the edit form. Stored as inquiry.lostReason
   ("Other: <text>" for typed reasons). ---- */
function lostReasonHtml(pfx, current){
  current = current || '';
  var sel = current ? (LOST_REASONS.indexOf(current)>-1 ? current : 'Other') : '';
  return '<div class="field"><label>Why was it lost?</label>' + chips(pfx+'Reason', LOST_REASONS, sel) +
    otherBox(pfx+'ReasonOther', 'Type the reason', sel==='Other') + '</div>';
}
function wireLostReason(pfx, current){
  wireChips(pfx+'Reason', false, function(){});
  wireOtherBox(pfx+'Reason', pfx+'ReasonOther', ['Other']);
  if(current && LOST_REASONS.indexOf(current)===-1) document.getElementById(pfx+'ReasonOther').value = String(current).replace(/^Other:\s*/,'');
}
function readLostReason(pfx){
  var v = chipValueWithOther(pfx+'Reason', pfx+'ReasonOther', ['Other']);
  if(v==='Other') return {error:'Type the reason, or pick one of the options'};
  return v ? {value:v} : {error:'Pick why the inquiry was lost'};
}
function lostReasonLabel(r){ return r ? String(r).replace(/^Other:\s*/,'') : 'No reason recorded'; }
function openLostReasonModal(id, isEdit){
  var i = DB.inquiries.find(function(x){return x.id===id;});
  if(!i) return;
  var back = document.getElementById('modalBack'), box = document.getElementById('modalBox');
  box.innerHTML = '<h3>'+(isEdit ? 'Why was it lost?' : 'Mark as lost?')+'</h3>' +
    (isEdit ? '' : '<p>This inquiry will be moved to Lost. You can still find it under the Lost filter and reopen it later.</p>') +
    lostReasonHtml('ml', i.lostReason) +
    '<div class="btnrow"><button class="btn ghost" id="mCancel">Cancel</button><button class="btn '+(isEdit?'primary':'danger')+'" id="mOk">'+(isEdit?'Save reason':'Mark lost')+'</button></div>';
  back.hidden = false;
  wireLostReason('ml', i.lostReason);
  document.getElementById('mCancel').onclick = function(){ back.hidden = true; };
  document.getElementById('mOk').onclick = function(){
    var r = readLostReason('ml');
    if(r.error){ toast(r.error); return; }
    back.hidden = true;
    i.lostReason = r.value; i.updatedAt = nowIso();
    if(isEdit){ saveData(); openInquiryDetail(id); if(renderers[currentTab]) renderers[currentTab](); toast('Reason saved'); return; }
    i.status = 'lost'; saveData(); closeSheet(); renderInquiries(); toast('Inquiry marked lost');
  };
}
function markInquiryLost(id){ openLostReasonModal(id, false); }
function editLostReason(id){ openLostReasonModal(id, true); }

/* ---- Follow-up form (new, or edit an existing one when fid is given) ---- */
function openFollowupForm(inquiryId, fid, backTo){
  var editing = fid ? DB.followups.find(function(x){return x.id===fid;}) : null;
  var tz = bizTz();
  var defDay = editing ? dateInTz(new Date(editing.dueAt), tz) : addDaysStr(todayInBiz(), 1);
  var defTime = editing ? timeInTz(new Date(editing.dueAt), tz) : followupDefaultTime();
  var i0 = DB.inquiries.find(function(x){return x.id===inquiryId;});
  // backTo: a booking id → back to that booking; 'close' → just close (opened from a list); else → the inquiry
  function back(){
    syncFollowupStatus(inquiryId);
    if(backTo==='close'){ closeSheet(); return; }
    if(backTo){ openBookingDetail(backTo); return; }
    openInquiryDetail(inquiryId);
  }
  var body =
    (i0 ? '<div class="hint" style="margin-bottom:14px;">For <b>'+esc(i0.name)+'</b> · '+esc(i0.eventType||'')+' · '+fmtDate(i0.eventDate)+'</div>' : '') +
    fuWhenHtml('fu', defDay, defTime, false) +
    '<div class="field"><label>Note <span style="opacity:.6">(optional)</span></label><textarea id="fuNote" placeholder="e.g. Call back with revised quote">'+esc(editing?editing.note:'')+'</textarea></div>' +
    (editing ? '<div class="field"><label>Status</label>' + chips('fuDone', ['Pending','Done'], editing.done?'Done':'Pending') + '</div>' : '') +
    '<div id="fuCalLinkWrap" style="display:none;margin:-6px 0 14px;gap:8px;flex-wrap:wrap;"><button type="button" class="btn ghost sm" id="fuCalLink">Add reminder to calendar</button>' +
      (usesGoogleCal() ? '<button type="button" class="btn ghost sm" id="fuCalEdit">Edit in Google Calendar</button>' : '') + '</div>' +
    (editing && usesGoogleCal() ? '<div class="hint" style="margin:-6px 0 14px;">Changed the date? Use <b>Edit in Google Calendar</b> before saving to fix the old entry on '+fmtDateTime(editing.dueAt)+'.</div>' : '');
  var foot = editing ? '<div class="btnrow"><button class="btn danger" id="fuDelBtn">Delete</button><button class="btn primary" id="fuSaveBtn">Save changes</button></div>'
                     : '<button class="btn primary" id="fuSaveBtn">Save reminder</button>';
  openSheet(editing ? 'Edit Follow-up' : 'Set Follow-up', body, foot);
  if(editing) wireChips('fuDone', false, function(){});
  function syncFuCalLink(){
    var at = readFuWhen('fu');
    var wrap = document.getElementById('fuCalLinkWrap');
    if(!at){ wrap.style.display = 'none'; return; }
    var note = document.getElementById('fuNote').value.trim();
    var ev = followupCalEvent({dueAt:at, note:note}, i0 ? i0.name : 'Inquiry');
    document.getElementById('fuCalLink').onclick = function(){ openCalendarEvent(ev); };
    var editBtn = document.getElementById('fuCalEdit');
    // While editing, "Edit" goes to the day the reminder is saved on (where its existing entry is).
    if(editBtn) editBtn.onclick = function(){ openGoogleDay(calEventDay(editing ? {start:new Date(editing.dueAt)} : ev)); };
    wrap.style.display = 'flex';
  }
  wireFuWhen('fu', syncFuCalLink);
  document.getElementById('fuNote').addEventListener('input', syncFuCalLink);
  syncFuCalLink();
  document.getElementById('fuSaveBtn').onclick = function(){
    var dt = readFuWhen('fu');
    if(!dt){ toast('Pick a date'); return; }
    var note = document.getElementById('fuNote').value.trim();
    if(editing){
      editing.dueAt = dt; editing.note = note;
      editing.done = getChipValue('fuDone', false)==='Done';
      editing.updatedAt = nowIso();
      if(!editing.done) delete notifiedIds[editing.id];
    } else {
      var i = DB.inquiries.find(function(x){return x.id===inquiryId;});
      DB.followups.push({id:uid('FU'), inquiryId:inquiryId, dueAt:dt, note:note, done:false, createdAt:nowIso()});
      maybeAskNotifPermission();
    }
    saveData();
    back(); checkFollowupsDue(true); if(renderers[currentTab]) renderers[currentTab]();
    toast(editing ? 'Follow-up updated' : 'Reminder set');
  };
  if(editing) document.getElementById('fuDelBtn').onclick = function(){
    confirmModal({title:'Delete this follow-up?', message:(editing.note||'Follow up')+' — '+fmtDateTime(editing.dueAt), okText:'Delete', danger:true,
      onOk:function(){
        DB.followups = DB.followups.filter(function(x){return x.id!==editing.id;});
        saveData(); back(); checkFollowupsDue(true); if(renderers[currentTab]) renderers[currentTab](); toast('Follow-up deleted');
      }});
  };
}
// An inquiry shows as "follow-up" while it has a pending reminder, and "open" once none are left.
function syncFollowupStatus(inquiryId){
  var i = DB.inquiries.find(function(x){return x.id===inquiryId;});
  if(!i || (i.status!=='open' && i.status!=='followup')) return;
  var pending = DB.followups.some(function(f){ return f.inquiryId===inquiryId && !f.done; });
  var st = pending ? 'followup' : 'open';
  if(i.status!==st){ i.status = st; saveData(); }
}
function maybeAskNotifPermission(){
  if(DB.settings.notifPermAsked) return;
  DB.settings.notifPermAsked = true; saveData();
  if('Notification' in window && Notification.permission==='default'){
    Notification.requestPermission().catch(function(){});
  }
}

/* ---- Convert to booking ---- */
function openConvertForm(inquiryId){
  var i = DB.inquiries.find(function(x){return x.id===inquiryId;});
  var body =
    '<div class="hint" style="margin-bottom:14px;">Converting <b>'+esc(i.name)+'</b> — details are prefilled from the inquiry; adjust anything that changed.</div>' +
    '<div class="field"><label>Event date</label><input type="date" id="cEventDate" value="'+esc(i.eventDate)+'"></div>' +
    slotPickerHtml('c', 'Start time', i.eventSlot || (i.eventTime?'Other':''), i.eventTime) +
    '<div id="cConflictBox"></div>' +
    '<div class="field"><label>Total amount (₹)</label><input type="number" id="cTotal" placeholder="e.g. 12000"></div>' +
    '<div class="field"><label>Advance received (₹)</label><input type="number" id="cAdvance" value="0"></div>' +
    '<div class="field"><label>Advance date</label><input type="date" id="cAdvDate" value="'+todayStr()+'"></div>' +
    '<div class="field"><label>Advance paid by</label>' + chips('cAdvMethod', PAY_METHODS, 'UPI') + '</div>' +
    '<div class="hint" style="margin-bottom:14px;">It becomes a booking once an advance is entered. Leave the advance at 0 to save this as a quote — it stays in Inquiries until a payment comes in.</div>';
  var foot = '<button class="btn primary" id="cSaveBtn">Confirm booking</button>';
  openSheet('Convert to Booking', body, foot);
  wireSlotPicker('c');

  function checkConv(){
    var d = document.getElementById('cEventDate').value;
    var box = document.getElementById('cConflictBox');
    var conflict = findConflictingBooking(d);
    box.innerHTML = conflict ? '<div class="modal warnbox" style="margin:0 0 16px;padding:11px 13px;">Already booked on '+fmtDate(d)+': <b>'+esc(conflict.name)+'</b>.</div>' : '';
  }
  document.getElementById('cEventDate').addEventListener('change', checkConv);
  checkConv();
  wireChips('cAdvMethod', false, function(){});
  function syncBtn(){ document.getElementById('cSaveBtn').textContent = (Number(document.getElementById('cAdvance').value)||0) > 0 ? 'Confirm booking' : 'Save as quote'; }
  document.getElementById('cAdvance').addEventListener('input', syncBtn); syncBtn();

  document.getElementById('cSaveBtn').onclick = function(){
    var eventDate = document.getElementById('cEventDate').value;
    var total = Number(document.getElementById('cTotal').value)||0;
    var advance = Number(document.getElementById('cAdvance').value)||0;
    var advDate = document.getElementById('cAdvDate').value;
    if(!eventDate){ toast('Pick the event date'); return; }
    if(total<=0){ toast('Enter the total amount'); return; }
    var save = function(){
      var b = {
        id: uid('BK'), inquiryId: inquiryId, createdAt: nowIso(), bookingDate: todayStr(),
        eventDate: eventDate, startSlot: readSlotPicker('c').slot, startTime: readSlotPicker('c').time, endTime: '',
        eventType: i.eventType, name: i.name, phone: i.phone, altPhone: i.altPhone, clientId: i.clientId||'',
        location: i.location, area: i.area||'', partyHall: i.partyHall||'', channel: i.channel, totalAmount: total, advanceAmount: advance, advanceDate: advDate,
        payments: advance>0 ? [{id:uid('PAY'), amount:advance, date:advDate||todayStr(), method:getChipValue('cAdvMethod', false)||'Cash', note:'Advance payment', isAdvance:true}] : [],
        discounts:[], equipmentResourceIds:[], transportResourceIds:[], extraResourceIds:[], allocCustom:{equipment:'',transport:'',other:''},
        status:'confirmed', calendarAdded:false, notes:''
      };
      DB.bookings.push(b); syncInquiryStatus(i); saveData();
      if(advance>0){ closeSheet(); nav('bookings'); toast('Booking created'); openBookingDetail(b.id); }
      else { openInquiryDetail(i.id); if(renderers[currentTab]) renderers[currentTab](); toast('Quote saved — it becomes a booking once an advance is recorded'); }
    };
    var conflict = advance>0 ? findConflictingBooking(eventDate) : null;
    if(conflict){
      confirmModal({
        title:'Already booked that day', warn: fmtDate(eventDate)+' already has a booking for '+conflict.name+'.',
        message:'Do you still want to confirm this booking for the same day?', okText:'Book anyway', onOk: save
      });
    } else save();
  };
}

/* ================================ BOOKINGS ================================ */
var bookingFilter = 'active';
function renderBookings(){
  var el = document.getElementById('view-bookings');
  // Only bookings with money paid show here; quotes with no payment stay under Inquiries ("All" shows them too).
  var list = DB.bookings.slice().sort(byDateAsc('eventDate'));
  if(bookingFilter==='active') list = list.filter(function(b){ return isLiveBooking(b) && b.status==='confirmed'; }); // same as the Home "Active bookings" tile
  else if(bookingFilter==='pending') list = list.filter(function(b){return isLiveBooking(b) && balanceDue(b)>0;});
  else if(bookingFilter==='cancelled') list = list.filter(function(b){return b.status==='cancelled';});
  else if(bookingFilter!=='all') list = list.filter(function(b){return b.status===bookingFilter && hasPayment(b);});

  el.innerHTML =
    '<h2 class="disp" style="margin:2px 0 12px;">Bookings</h2>' +
    '<div class="chipwrap" id="bkFilterChips" style="margin-bottom:14px;">' +
      ['active','pending','confirmed','completed','cancelled','all'].map(function(f){
        return '<button class="chip'+(bookingFilter===f?' sel':'')+'" data-f="'+f+'">'+f.charAt(0).toUpperCase()+f.slice(1)+'</button>';
      }).join('') +
    '</div>' +
    '<div class="card" style="padding:6px 10px;">' +
      (list.length ? list.map(bookingRow).join('') : emptyState('No bookings here','Convert an inquiry to create your first booking.')) +
    '</div>';

  el.querySelectorAll('#bkFilterChips .chip').forEach(function(btn){
    btn.onclick = function(){ bookingFilter = btn.dataset.f; renderBookings(); };
  });
}
function bookingRow(b){
  var due = balanceDue(b);
  return '<div class="list-row" onclick="openBookingDetail(\''+b.id+'\')" style="cursor:pointer;">' +
    '<div class="avatar">'+initials(b.name)+'</div>' +
    '<div class="row-main">' +
      '<div class="row-title">'+esc(b.name)+'</div>' +
      eventLinesHtml(b) +
    '</div>' +
    '<div class="row-end">' +
      '<div class="row-amt num">'+fmtMoney(bookingNet(b))+'</div>' +
      (!hasPayment(b) ? '<span class="badge open">No payment</span>' : b.status==='cancelled' ? '<span class="badge cancelled">cancelled</span>' :
        '<span class="badge '+(due>0?'pending':'paid')+'">'+(due>0?'Due '+fmtMoney(due):'Paid')+'</span>') +
    '</div>' +
  '</div>';
}
renderers.bookings = renderBookings;

/* ================================ CALENDAR ================================ */
// Wall-clock date+time in a given time zone -> the real moment (Date). Used so an 8 PM Chennai
// event lands at 8 PM Chennai time even when the phone/laptop is set to another zone.
function zonedTimeToDate(dateStr, timeStr, tz){
  var d = dateStr.split('-').map(Number), t = (timeStr||'00:00').split(':').map(Number);
  var guess = Date.UTC(d[0], d[1]-1, d[2], t[0]||0, t[1]||0);
  function offsetAt(ms){
    try{
      var parts = new Intl.DateTimeFormat('en-US',{timeZone:tz, hourCycle:'h23', year:'numeric', month:'2-digit', day:'2-digit', hour:'2-digit', minute:'2-digit', second:'2-digit'}).formatToParts(new Date(ms));
      var m = {}; parts.forEach(function(p){ m[p.type] = p.value; });
      return Date.UTC(+m.year, +m.month-1, +m.day, +m.hour % 24, +m.minute, +m.second) - ms;
    }catch(e){ return -new Date(ms).getTimezoneOffset()*60000; }
  }
  var ms = guess - offsetAt(guess);
  ms = guess - offsetAt(ms); // second pass handles DST edges
  return new Date(ms);
}
function calUtc(d){ return d.toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'; }
function calDay(dateStr){ return dateStr.replace(/-/g,''); }
function nextDay(dateStr){ var dt = new Date(dateStr+'T00:00:00Z'); dt.setUTCDate(dt.getUTCDate()+1); return dt.toISOString().slice(0,10); }

// ev: {title, details, location, date, startTime, endTime} (timed or all-day) or {title, details, start:Date, end:Date}
function calEventTimes(ev){
  var cal = DB.settings.calendar || {};
  if(ev.start) return {allDay:false, start:ev.start, end:ev.end || new Date(ev.start.getTime()+30*60000)};
  if(!ev.startTime) return {allDay:true, startDay:ev.date, endDay:nextDay(ev.date)};
  var tz = cal.timezone || browserTz();
  var start = zonedTimeToDate(ev.date, ev.startTime, tz);
  var end;
  if(ev.endTime){
    end = zonedTimeToDate(ev.date, ev.endTime, tz);
    if(end <= start) end = new Date(end.getTime()+86400000); // finishes after midnight
  } else end = new Date(start.getTime() + (Number(cal.defaultDurationHrs)||5)*3600000);
  return {allDay:false, start:start, end:end};
}
function googleCalUrl(ev, classic){
  var cal = DB.settings.calendar || {};
  var t = calEventTimes(ev);
  var dates = t.allDay ? calDay(t.startDay)+'/'+calDay(t.endDay) : calUtc(t.start)+'/'+calUtc(t.end);
  var q = 'text='+encodeURIComponent(ev.title||'')+'&dates='+dates+
    '&details='+encodeURIComponent(ev.details||'')+'&location='+encodeURIComponent(ev.location||'');
  if(!t.allDay && cal.timezone) q += '&ctz='+encodeURIComponent(cal.timezone);
  if(cal.account) q += '&authuser='+encodeURIComponent(cal.account);
  return classic ? 'https://calendar.google.com/calendar/render?action=TEMPLATE&'+q
                 : 'https://calendar.google.com/calendar/r/eventedit?'+q;
}
function icsText(ev){
  var t = calEventTimes(ev);
  function icsEsc(x){ return String(x||'').replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/([,;])/g,'\\$1'); }
  return [
    'BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//DJ Events Manager//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH',
    'BEGIN:VEVENT',
    'UID:'+uid('EV')+'@dj-events',
    'DTSTAMP:'+calUtc(new Date()),
    t.allDay ? 'DTSTART;VALUE=DATE:'+calDay(t.startDay) : 'DTSTART:'+calUtc(t.start),
    t.allDay ? 'DTEND;VALUE=DATE:'+calDay(t.endDay) : 'DTEND:'+calUtc(t.end),
    'SUMMARY:'+icsEsc(ev.title),
    'DESCRIPTION:'+icsEsc(ev.details),
    'LOCATION:'+icsEsc(ev.location),
    'END:VEVENT','END:VCALENDAR'
  ].join('\r\n');
}
// Every "Add to calendar" button goes through here so the method chosen in More → Calendar applies everywhere.
var CAL_PENDING = {};
function calButton(ev, label, cls){
  var key = uid('CAL'); CAL_PENDING[key] = ev;
  return '<button type="button" class="'+(cls||'btn ghost sm')+'" onclick="openCalendar(\''+key+'\')">'+esc(label)+'</button>';
}
function openCalendar(key){ if(CAL_PENDING[key]) openCalendarEvent(CAL_PENDING[key]); }

/* ---- "Edit in Google Calendar": Google's links can't open one particular existing entry, so this
   opens Google Calendar (in the account from More → Calendar) on the day the entry is on; tap it there
   to change or delete it. Not shown when the method is the phone-calendar (.ics) file. ---- */
function usesGoogleCal(){ return ((DB.settings.calendar||{}).method || 'google') !== 'ics'; }
// The calendar day an event falls on, in the calendar's timezone.
function calEventDay(ev){
  if(ev.date && !ev.start) return ev.date;
  var tz = (DB.settings.calendar||{}).timezone || browserTz();
  try{
    var parts = new Intl.DateTimeFormat('en-CA',{timeZone:tz, year:'numeric', month:'2-digit', day:'2-digit'}).formatToParts(ev.start);
    var m = {}; parts.forEach(function(p){ m[p.type] = p.value; });
    return m.year+'-'+m.month+'-'+m.day;
  }catch(e){ return localDateTimeStr(ev.start).slice(0,10); }
}
function googleDayUrl(dateStr){
  var cal = DB.settings.calendar || {};
  var d = String(dateStr||todayStr()).split('-');
  var url = 'https://calendar.google.com/calendar/r/day/'+Number(d[0])+'/'+Number(d[1])+'/'+Number(d[2]);
  if(cal.account) url += '?authuser='+encodeURIComponent(cal.account);
  return url;
}
function openGoogleDay(dateStr){
  window.open(googleDayUrl(dateStr), '_blank', 'noopener');
  toast('Opening Google Calendar on '+fmtDate(dateStr)+' — tap the entry to edit or delete it');
}
function calEditButton(ev, label, cls){
  if(!usesGoogleCal()) return '';
  return '<button type="button" class="'+(cls||'btn ghost sm')+'" onclick="openGoogleDay(\''+calEventDay(ev)+'\')">'+esc(label||'Edit in Google Calendar')+'</button>';
}
function openCalendarEvent(ev){
  var method = (DB.settings.calendar||{}).method || 'google';
  if(method==='ics'){
    var fname = (ev.title||'event').replace(/[^\w\- ]+/g,'').trim().replace(/\s+/g,'-').slice(0,40) + '.ics';
    withDownloads(function(downloads){
      downloads.save({filename: fname, data: new Blob([icsText(ev)], {type:'text/calendar'})})
        .then(function(){ toast('Calendar file saved — open it to add the event'); })
        .catch(function(){ toast('Could not create the calendar file'); });
    });
  } else {
    window.open(googleCalUrl(ev, method==='google-classic'), '_blank', 'noopener');
  }
  if(ev.bookingId){
    var b = DB.bookings.find(function(x){return x.id===ev.bookingId;});
    if(b && !b.calendarAdded){ b.calendarAdded = true; saveData(); }
  }
}
function bookingCalEvent(b){
  var inq = DB.inquiries.find(function(x){return x.id===b.inquiryId;});
  var details = [
    'Client: '+b.name+' ('+(b.phone||'no phone')+')',
    'Event type: '+b.eventType,
    'Venue: '+(locationText(b)||'—'),
    (slotText(b.startSlot,b.startTime) ? 'Start: '+slotText(b.startSlot,b.startTime) : ''),
    'Total amount: '+fmtMoney(bookingNet(b))+(discountTotal(b)?' (after '+fmtMoney(discountTotal(b))+' discount)':'')+' | Advance: '+fmtMoney(b.advanceAmount)+(b.advanceDate?' on '+fmtDate(b.advanceDate):''),
    allocSummary(b) ? 'Allocated: '+allocSummary(b) : '',
    'Booking date: '+fmtDate(b.bookingDate),
    inq ? ('Inquiry date: '+fmtDate(inq.inquiryDate)+' via '+inq.channel) : '',
    'Balance due: '+fmtMoney(balanceDue(b))
  ].filter(Boolean).join('\n');
  return {title: b.eventType+' — '+b.name, details: details, location: locationText(b),
    date: b.eventDate, startTime: slotCalTime(b.startSlot, b.startTime), endTime: '', bookingId: b.id};
}
function calLabel(){ var m = (DB.settings.calendar||{}).method; return m==='ics' ? 'Add to phone calendar' : 'Add to Google Calendar'; }
// Follow-ups go into the calendar at 10:00 in the morning on the follow-up's date.
function followupCalEvent(f, inquiryName){
  var tz = (DB.settings.calendar||{}).timezone || browserTz();
  return {title:'Follow up: '+(inquiryName||'Inquiry'), details: f.note || 'Follow-up reminder from '+APP_NAME,
    date: dateInTz(new Date(f.dueAt), tz), startTime: timeInTz(new Date(f.dueAt), tz), endTime: timeInTz(new Date(new Date(f.dueAt).getTime()+30*60000), tz)};
}

var ALLOC_OTHER = '__other';
function allocGroups(){
  return resGroups().map(function(g, i){
    var a = RES_ALLOC.find(function(x){ return x.key===g.alloc; }) || RES_ALLOC[2];
    return {key:g.key, field:a.field, label:g.label, chip:'bkGrp'+i, types:[g.key], empty:'Nothing in '+g.label+' yet'};
  });
}
function allocGroupHtml(g, b){
  var list = DB.resources.filter(function(r){ return g.types.indexOf(r.type)>-1; });
  var sel = b[g.field] || [], custom = (b.allocCustom||{})[g.key] || '';
  var html = '<div class="field"><label>'+esc(g.label)+' <span style="opacity:.6;text-transform:none;">— pick any number</span></label><div class="chipwrap" id="'+g.chip+'">';
  list.forEach(function(r){
    html += '<button type="button" class="chip'+(sel.indexOf(r.id)>-1?' sel':'')+'" data-val="'+esc(r.id)+'">'+esc(r.name)+(r.active?'':' · inactive')+'</button>';
  });
  html += '<button type="button" class="chip'+(custom?' sel':'')+'" data-val="'+ALLOC_OTHER+'">Other</button></div>' +
    (list.length ? '' : '<div class="hint">'+esc(g.empty)+' — add them under Resources, or tap Other to type one in.</div>') +
    otherBox(g.chip+'Custom', 'Type something new, e.g. Smoke machine', !!custom) + '</div>';
  return html;
}
function wireAllocGroup(g, b){
  wireChips(g.chip, true, function(vals){
    document.getElementById(g.chip+'Custom_wrap').style.display = vals.indexOf(ALLOC_OTHER)>-1 ? '' : 'none';
  });
  document.getElementById(g.chip+'Custom').value = (b.allocCustom||{})[g.key] || '';
}
function allocSummary(b){
  var names = allocatedResources(b).map(function(r){return r.name;});
  Object.keys(b.allocCustom||{}).forEach(function(k){ var c = b.allocCustom[k]; if(c) names.push(c); });
  return names.join(', ');
}
function paymentRowsHtml(b, ctx){
  return (b.payments||[]).slice().sort(function(x,y){return (x.date||'').localeCompare(y.date||'');}).map(function(p){
    return '<div class="kv tap" onclick="openPaymentForm(\''+b.id+'\',\''+p.id+'\',\''+(ctx||'')+'\')"><span class="k">'+fmtDate(p.date)+' · '+esc(p.method||'—')+(p.isAdvance?' · Advance':'')+(p.note && p.note!=='Advance payment'?' — '+esc(p.note):'')+'<span class="edit-ic">Edit</span></span><span class="v">'+fmtMoney(p.amount)+'</span></div>';
  }).join('');
}

function openBookingDetail(id){
  var b = DB.bookings.find(function(x){return x.id===id;});
  if(!b) return;
  var inq = DB.inquiries.find(function(x){return x.id===b.inquiryId;});
  var fups = inq ? DB.followups.filter(function(f){return f.inquiryId===inq.id;}) : [];
  var due = balanceDue(b), paid = hasPayment(b), disc = discountTotal(b);

  // Every timeline entry opens the form that edits it.
  var timeline = '<div class="timeline">';
  if(inq) timeline += '<div class="tl-item tap" onclick="editInquiry(\''+inq.id+'\')"><div class="tl-date">'+fmtDate(inq.inquiryDate)+'</div><div class="tl-body">Inquiry received via '+esc(inq.channel)+'</div></div>';
  fups.forEach(function(f){
    timeline += '<div class="tl-item tap" onclick="openFollowupForm(\''+inq.id+'\',\''+f.id+'\',\''+b.id+'\')"><div class="tl-date">'+fmtDateTime(f.dueAt)+'</div><div class="tl-body">Follow-up: '+esc(f.note||'—')+(f.done?' (done)':'')+'</div></div>';
  });
  timeline += '<div class="tl-item tap" onclick="openBookingEditForm(\''+b.id+'\')"><div class="tl-date">'+fmtDate(b.bookingDate)+'</div><div class="tl-body">'+(paid?'Booking confirmed':'Quote saved')+' — '+fmtMoney(b.totalAmount)+' total</div></div>';
  (b.payments||[]).slice().sort(function(x,y){return (x.date||'').localeCompare(y.date||'');}).forEach(function(p){
    timeline += '<div class="tl-item tap" onclick="openPaymentForm(\''+b.id+'\',\''+p.id+'\')"><div class="tl-date">'+fmtDate(p.date)+'</div><div class="tl-body">'+(p.isAdvance||p.note==='Advance payment'?'Advance':'Payment')+' received: '+fmtMoney(p.amount)+' ('+esc(p.method||'—')+')</div></div>';
  });
  (b.discounts||[]).forEach(function(d){
    timeline += '<div class="tl-item tap" onclick="openDiscountForm(\''+b.id+'\',\''+d.id+'\')"><div class="tl-date">'+fmtDate(d.date)+'</div><div class="tl-body">Discount given: '+fmtMoney(d.amount)+(d.note?' — '+esc(d.note):'')+'</div></div>';
  });
  timeline += '</div>';

  var body =
    (!paid ? '<div class="card" style="margin-bottom:14px;border-color:var(--warn);">' +
        '<div style="font-weight:700;color:var(--warn);margin-bottom:4px;">Quote — no payment yet</div>' +
        '<div class="hint" style="margin:0 0 10px;">This is still an inquiry. It becomes a booking as soon as you record an advance or any payment.</div>' +
        '<button class="btn primary sm" style="width:100%" onclick="openPaymentForm(\''+b.id+'\')">+ Record advance</button>' +
      '</div>' : '') +
    '<div class="card" style="margin-bottom:14px;">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">' +
        '<div style="font-weight:700;font-size:16px;">'+esc(b.name)+'</div><span class="badge '+(paid?b.status:'open')+'">'+(paid?b.status:'quote')+'</span>' +
      '</div>' +
      '<div class="kv"><span class="k">Event</span><span class="v">'+esc(b.eventType)+' · '+fmtDate(b.eventDate)+'</span></div>' +
      (slotText(b.startSlot,b.startTime) ? '<div class="kv"><span class="k">Start</span><span class="v">'+esc(slotText(b.startSlot,b.startTime))+'</span></div>' : '') +
      '<div class="kv"><span class="k">Party hall</span><span class="v">'+esc(b.partyHall||'—')+'</span></div>' +
      '<div class="kv"><span class="k">Location</span><span class="v">'+esc(b.location||'—')+(b.area?' · '+esc(b.area):'')+'</span></div>' +
      '<div class="kv"><span class="k">Phone</span><span class="v">'+esc(b.phone||'—')+(b.altPhone?' / '+esc(b.altPhone):'')+'</span></div>' +
      '<div class="kv"><span class="k">Client ID</span><span class="v">'+esc(b.clientId||'—')+(b.clientId?' <span style="opacity:.65">· '+esc(clientSummary(b.clientId))+'</span>':'')+'</span></div>' +
      '<div class="kv"><span class="k">Booking amount</span><span class="v">'+fmtMoney(b.totalAmount)+'</span></div>' +
      (disc ? '<div class="kv"><span class="k">Discounts</span><span class="v" style="color:var(--bad)">−'+fmtMoney(disc)+'</span></div>' : '') +
      (disc ? '<div class="kv"><span class="k"><b>Client pays</b></span><span class="v">'+fmtMoney(bookingNet(b))+'</span></div>' : '') +
      '<div class="kv"><span class="k">Paid so far</span><span class="v" style="color:var(--good)">'+fmtMoney(paidSoFarAll(b))+'</span></div>' +
      '<div class="kv"><span class="k">Balance due</span><span class="v" style="color:'+(due>0?'var(--warn)':'var(--good)')+'">'+fmtMoney(due)+'</span></div>' +
      (b.notes ? '<div class="kv"><span class="k">Notes</span><span class="v" style="text-align:right;max-width:60%;">'+esc(b.notes)+'</span></div>' : '') +
    '</div>' +
    '<div style="margin-bottom:14px;display:flex;flex-direction:column;gap:8px;">'+calButton(bookingCalEvent(b), calLabel()+(b.calendarAdded?' again':''), 'btn ghost')+
      calEditButton(bookingCalEvent(b), 'Edit in Google Calendar ('+fmtDateShort(b.eventDate)+')', 'btn ghost')+
      (slotCalTime(b.startSlot,b.startTime) ? '' : '<div class="hint" style="margin-top:6px;">No start time set, so this goes in as an all-day event. Tap Edit (top right) to add one.</div>')+'</div>' +
    '<div class="section-title">Send to client</div>' +
    '<div class="card" style="margin-bottom:14px;"><div class="btnrow">' +
      (paid ? '<button class="btn ghost" onclick="openClientConfirmation(\''+b.id+'\')">Confirmation</button>' : '') +
      '<button class="btn ghost" onclick="openTeaserPoster(\''+b.id+'\')">Teaser poster</button></div>' +
      '<div class="hint" style="margin:8px 0 0;">'+(paid ? 'Confirmation: a message to copy or a card to screenshot, with the event details, the items marked “share with client” and the payments so far. ' : '')+'Poster: a party-style teaser to download and forward.</div></div>' +
    '<div class="section-title">Timeline <span style="opacity:.6;text-transform:none;font-weight:600;">— tap an entry to edit</span></div>' +
    '<div class="card" style="margin-bottom:14px;">'+timeline+'</div>' +
    '<div class="section-title">Allocation</div>' +
    '<div class="card" style="margin-bottom:14px;">' +
      allocGroups().map(function(g){ return allocGroupHtml(g, b); }).join('') +
      '<button class="btn ghost sm" style="width:100%;margin-top:4px;" onclick="saveAllocation(\''+b.id+'\')">Save allocation</button>' +
    '</div>' +
    '<div class="section-title">Payments <span style="opacity:.6;text-transform:none;font-weight:600;">— tap one to edit</span></div>' +
    '<div class="card" style="margin-bottom:14px;">' +
      ((b.payments||[]).length ? paymentRowsHtml(b) : emptyState('No payments recorded','')) +
      (due>0 || !paid ? '<button class="btn ghost sm" style="width:100%;margin-top:10px;" onclick="openPaymentForm(\''+b.id+'\')">'+(paid?'+ Add payment':'+ Record advance')+'</button>' : '') +
    '</div>' +
    '<div class="section-title">Discounts</div>' +
    '<div class="card" style="margin-bottom:14px;">' +
      ((b.discounts||[]).length ? b.discounts.slice().sort(byDateAsc('date')).map(function(d){
        return '<div class="kv tap" onclick="openDiscountForm(\''+b.id+'\',\''+d.id+'\')"><span class="k">'+fmtDate(d.date)+(d.note?' — '+esc(d.note):'')+'<span class="edit-ic">Edit</span></span><span class="v" style="color:var(--bad)">−'+fmtMoney(d.amount)+'</span></div>';
      }).join('') + '<div class="kv"><span class="k"><b>Total discount</b></span><span class="v">'+fmtMoney(disc)+'</span></div>'
        : '<div class="hint" style="margin:0;">No discount given. A discount lowers what the client pays and the revenue counted for this event.</div>') +
      '<button class="btn ghost sm" style="width:100%;margin-top:10px;" onclick="openDiscountForm(\''+b.id+'\')">+ Add discount</button>' +
    '</div>' +
    bookingSpendCardHtml(b) +
    '<div class="section-title">Status</div>' +
    '<div class="btnrow">' +
      (b.status!=='completed' ? '<button class="btn ghost" onclick="setBookingStatus(\''+b.id+'\',\'completed\')">Mark completed</button>' : '<button class="btn ghost" onclick="setBookingStatus(\''+b.id+'\',\'confirmed\')">Mark not completed</button>') +
      (b.status!=='cancelled' ? '<button class="btn danger" onclick="cancelBooking(\''+b.id+'\')">Cancel</button>' : '<button class="btn ghost" onclick="setBookingStatus(\''+b.id+'\',\'confirmed\')">Reinstate</button>') +
    '</div>';

  openSheet(paid ? 'Booking' : 'Quote', body);
  setSheetHeadExtra('<button class="btn ghost sm" onclick="openBookingEditForm(\''+b.id+'\')">Edit</button>');
  allocGroups().forEach(function(g){ wireAllocGroup(g, b); });
}
function openBookingEditForm(id){
  var b = DB.bookings.find(function(x){return x.id===id;});
  if(!b) return;
  var etSel = EVENT_TYPES.indexOf(b.eventType)>-1 ? b.eventType : 'Other';
  var etOther = etSel==='Other' && b.eventType!=='Other' ? String(b.eventType||'').replace(/^Other:\s*/,'') : '';
  var body =
    clientNameFieldHtml('be', b.name) +
    '<div class="field"><label>Phone</label><input type="tel" id="bePhone" value="'+esc(b.phone||'')+'"></div>' +
    '<div class="field"><label>Alternate contact <span style="opacity:.6">(optional)</span></label><input type="tel" id="beAltPhone" value="'+esc(b.altPhone||'')+'"></div>' +
    clientPickerHtml('beCli', 'Client ID', 'The client this booking belongs to. Create a new ID, or pick from the closest matches to the name and phone above. The inquiry is updated too.') +
    '<div class="field"><label>Event type</label>' + chips('beEventType', EVENT_TYPES, etSel) + otherBox('beEventTypeOther', 'Type the event type', etSel==='Other') + '</div>' +
    '<div class="field"><label>Party hall / venue <span style="opacity:.6">(optional)</span></label><input type="text" id="beHall" value="'+esc(b.partyHall||'')+'"></div>' +
    locationPickerHtml('be', b.location, b.area) +
    '<div class="field"><label>Booking date</label><input type="date" id="beBkDate" value="'+esc(b.bookingDate||'')+'"></div>' +
    '<div class="field"><label>Event date</label><input type="date" id="beDate" value="'+esc(b.eventDate)+'"></div>' +
    slotPickerHtml('be', 'Start time', b.startSlot, b.startTime) +
    '<div id="beConflict"></div>' +
    '<div class="field"><label>Booking amount (₹)</label><input type="number" id="beTotal" value="'+(Number(b.totalAmount)||0)+'"></div>' +
    '<div class="hint" style="margin:-8px 0 14px;">Before discounts. Payments and discounts are edited from their own sections on the booking.</div>' +
    '<div class="field"><label>Status</label>' + chips('beStatus', ['Confirmed','Completed','Cancelled'], b.status.charAt(0).toUpperCase()+b.status.slice(1)) + '</div>' +
    '<div class="field"><label>Notes <span style="opacity:.6">(optional)</span></label><textarea id="beNotes">'+esc(b.notes||'')+'</textarea></div>' +
    (b.calendarAdded ? '<div class="hint" style="margin-bottom:10px;">Already added to your calendar? After changing the date or time, update or delete the old calendar entry'+(usesGoogleCal()?' (the button below opens Google Calendar on '+fmtDate(b.eventDate)+')':'')+'.</div>' +
      calEditButton({date:b.eventDate}, 'Edit entry on '+fmtDateShort(b.eventDate)+' in Google Calendar', 'btn ghost sm') : '');
  openSheet(hasPayment(b) ? 'Edit Booking' : 'Edit Quote', body, '<button class="btn primary" id="beSave">Save changes</button>');
  if(etOther) document.getElementById('beEventTypeOther').value = etOther;
  wireChips('beEventType', false, function(){});
  wireOtherBox('beEventType', 'beEventTypeOther', ['Other']);
  wireChips('beStatus', false, function(){});
  wireLocationPicker('be');
  wireContactPicker('be');
  wireAutofillGuard('be', 'beHall');
  wireSlotPicker('be');
  var beNameEl = document.getElementById('beName'), bePhoneEl = document.getElementById('bePhone');
  var beCli = wireClientPicker('beCli', {
    selected: b.clientId || '', newFirst: true,
    getName: function(){ return beNameEl.value; }, getPhone: function(){ return bePhoneEl.value; },
    newLabel: 'Create a new client ID', newSub: 'Not in the list — give this client the next ID'
  });
  document.getElementById('beCliWrap').style.display = '';
  beCli.draw();
  beNameEl.addEventListener('input', beCli.draw); bePhoneEl.addEventListener('input', beCli.draw);
  function chk(){
    var d = document.getElementById('beDate').value, c = d ? findConflictingBooking(d, b.id) : null;
    document.getElementById('beConflict').innerHTML = c ? '<div class="modal warnbox" style="margin:0 0 16px;padding:11px 13px;">Already booked on '+fmtDate(d)+': <b>'+esc(c.name)+'</b>.</div>' : '';
  }
  document.getElementById('beDate').addEventListener('change', chk); chk();
  document.getElementById('beSave').onclick = function(){
    var d = document.getElementById('beDate').value, total = Number(document.getElementById('beTotal').value)||0;
    var name = document.getElementById('beName').value.trim();
    var loc = readLocationPicker('be', true);
    var eventType = chipValueWithOther('beEventType','beEventTypeOther',['Other']);
    var status = (getChipValue('beStatus', false)||'Confirmed').toLowerCase();
    if(!name){ toast('Enter the client name'); return; }
    if(!d){ toast('Pick the event date'); return; }
    if(total<=0){ toast('Enter the booking amount'); return; }
    if(!eventType){ toast('Pick an event type'); return; }
    if(loc.error){ toast(loc.error); return; }
    if(!beCli.sel){ toast('Pick the client ID, or create a new one'); return; }
    b.clientId = beCli.sel==='__new' ? nextClientId() : beCli.sel;
    b.name = name; b.phone = document.getElementById('bePhone').value.trim(); b.altPhone = altPhoneOf('be');
    b.eventType = eventType; b.partyHall = document.getElementById('beHall').value.trim();
    b.location = loc.location; b.area = loc.area;
    b.bookingDate = document.getElementById('beBkDate').value || b.bookingDate;
    b.eventDate = d; var bs = readSlotPicker('be'); b.startSlot = bs.slot; b.startTime = bs.time; b.endTime = '';
    b.totalAmount = total; b.status = status;
    b.notes = document.getElementById('beNotes').value.trim(); b.updatedAt = nowIso();
    var inq = DB.inquiries.find(function(x){return x.id===b.inquiryId;});
    if(inq){ // keep the client details the same in both places
      inq.name = b.name; inq.phone = b.phone; inq.altPhone = b.altPhone; inq.eventType = b.eventType;
      inq.partyHall = b.partyHall; inq.location = b.location; inq.area = b.area; inq.clientId = b.clientId; inq.updatedAt = nowIso();
    }
    saveData(); openBookingDetail(b.id); if(renderers[currentTab]) renderers[currentTab](); toast('Saved');
  };
}
function saveAllocation(bookingId){
  var b = DB.bookings.find(function(x){return x.id===bookingId;});
  if(!b) return;
  b.allocCustom = b.allocCustom || {};
  // Several groups can feed the same list, so rebuild each list from every group's picks.
  RES_ALLOC.forEach(function(a){ b[a.field] = []; });
  allocGroups().forEach(function(g){
    var vals = getChipValue(g.chip, true);
    vals.forEach(function(v){ if(v!==ALLOC_OTHER && DB.resources.some(function(r){return r.id===v;}) && b[g.field].indexOf(v)<0) b[g.field].push(v); });
    b.allocCustom[g.key] = vals.indexOf(ALLOC_OTHER)>-1 ? document.getElementById(g.chip+'Custom').value.trim() : '';
  });
  saveData(); openBookingDetail(bookingId); if(renderers[currentTab]) renderers[currentTab](); toast('Allocation saved');
}
// ctx 'inquiry' = opened from the inquiry screen (go back there while it's still an inquiry)
function openPaymentForm(bookingId, payId, ctx){
  var b = DB.bookings.find(function(x){return x.id===bookingId;});
  if(!b) return;
  var p = payId ? (b.payments||[]).find(function(x){return x.id===payId;}) : null;
  if(payId && !p) return;
  var due = balanceDue(b);
  var first = !hasPayment(b);
  var isAdv = p ? !!(p.isAdvance || p.note==='Advance payment' || p.method==='Advance') : first;
  var methods = PAY_METHODS.slice();
  if(p && p.method && p.method!=='Advance' && methods.indexOf(p.method)===-1) methods.push(p.method);
  var method = p ? (p.method==='Advance' ? 'Cash' : p.method) : (first ? 'UPI' : 'Cash');
  var amtVal = p ? (Number(p.amount)||0) : (first ? '' : due);
  var body =
    '<div class="hint" style="margin-bottom:14px;">Client pays <b>'+fmtMoney(bookingNet(b))+'</b> · balance due <b>'+fmtMoney(due)+'</b>'+(p?' (before this edit)':'')+'</div>' +
    '<div class="field"><label>Payment type</label>' + chips('pKind', ['Advance','Payment'], isAdv?'Advance':'Payment') + '</div>' +
    '<div class="field"><label>Amount (₹)</label><input type="number" id="pAmt" value="'+amtVal+'" placeholder="e.g. 5000"></div>' +
    '<div class="field"><label>Date</label><input type="date" id="pDate" value="'+esc(p ? p.date : todayStr())+'"></div>' +
    '<div class="field"><label>Method</label>' + chips('pMethod', methods, method) + '</div>' +
    '<div class="field"><label>Notes <span style="opacity:.6">(optional)</span></label><textarea id="pNote" placeholder="Anything else to remember">'+esc(p && p.note!=='Advance payment' ? (p.note||'') : '')+'</textarea></div>' +
    (p ? '<div class="hint">Deleting the only payment moves this back to Inquiries (e.g. the advance was cancelled or refunded).</div>' : '');
  var foot = p ? '<div class="btnrow"><button class="btn danger" id="pDelBtn">Delete</button><button class="btn primary" id="pSaveBtn">Save changes</button></div>'
               : '<button class="btn primary" id="pSaveBtn">Record payment</button>';
  openSheet(p ? 'Edit Payment' : (first ? 'Record Advance' : 'Add Payment'), body, foot);
  wireChips('pKind', false, function(){});
  wireChips('pMethod', false, function(){});
  function back(){
    if(ctx==='inquiry' && !hasPayment(b) && b.inquiryId) openInquiryDetail(b.inquiryId);
    else openBookingDetail(bookingId);
    if(renderers[currentTab]) renderers[currentTab]();
  }
  document.getElementById('pSaveBtn').onclick = function(){
    var amt = Number(document.getElementById('pAmt').value)||0;
    var m = getChipValue('pMethod', false);
    if(amt<=0){ toast('Enter an amount'); return; }
    if(!m){ toast('Pick a payment method'); return; }
    var adv = getChipValue('pKind', false)==='Advance';
    var note = document.getElementById('pNote').value.trim();
    b.payments = b.payments || [];
    var rec = p || {id:uid('PAY')};
    rec.amount = amt; rec.date = document.getElementById('pDate').value || todayStr(); rec.method = m;
    rec.isAdvance = adv; rec.note = note || (adv ? 'Advance payment' : '');
    if(p) rec.updatedAt = nowIso(); else b.payments.push(rec);
    if(adv) b.payments.forEach(function(x){ if(x!==rec && x.isAdvance){ x.isAdvance = false; if(x.note==='Advance payment') x.note = ''; } });
    afterPaymentChange(b); saveData(); back();
    toast(p ? 'Payment updated' : 'Payment recorded');
  };
  if(p) document.getElementById('pDelBtn').onclick = function(){
    var last = (b.payments||[]).length===1;
    confirmModal({title:'Delete this payment?', message:fmtMoney(p.amount)+' on '+fmtDate(p.date)+'.',
      warn: last ? 'This is the only payment — the booking will move back to Inquiries as a quote.' : '',
      okText:'Delete', danger:true,
      onOk:function(){
        b.payments = b.payments.filter(function(x){return x.id!==p.id;});
        afterPaymentChange(b); saveData(); back(); if(!last) toast('Payment deleted');
      }});
  };
}
function openDiscountForm(bookingId, discId){
  var b = DB.bookings.find(function(x){return x.id===bookingId;});
  if(!b) return;
  b.discounts = b.discounts || [];
  var d = discId ? b.discounts.find(function(x){return x.id===discId;}) : null;
  if(discId && !d) return;
  var body =
    '<div class="hint" style="margin-bottom:14px;">Booking amount <b>'+fmtMoney(b.totalAmount)+'</b> · discounts so far <b>'+fmtMoney(discountTotal(b))+'</b></div>' +
    '<div class="field"><label>Discount amount (₹)</label><input type="number" id="dAmt" value="'+(d?Number(d.amount)||'':'')+'" placeholder="e.g. 1000"></div>' +
    '<div class="field"><label>Date</label><input type="date" id="dDate" value="'+esc(d ? d.date : todayStr())+'"></div>' +
    '<div class="field"><label>Reason <span style="opacity:.6">(optional)</span></label><input type="text" id="dNote" value="'+esc(d?d.note:'')+'" placeholder="e.g. Repeat client, festive offer"></div>';
  var foot = d ? '<div class="btnrow"><button class="btn danger" id="dDelBtn">Delete</button><button class="btn primary" id="dSaveBtn">Save changes</button></div>'
               : '<button class="btn primary" id="dSaveBtn">Add discount</button>';
  openSheet(d ? 'Edit Discount' : 'Add Discount', body, foot);
  document.getElementById('dSaveBtn').onclick = function(){
    var amt = Number(document.getElementById('dAmt').value)||0;
    if(amt<=0){ toast('Enter the discount amount'); return; }
    var others = discountTotal(b) - (d ? (Number(d.amount)||0) : 0);
    if(others + amt > (Number(b.totalAmount)||0)){ toast('Discounts can\'t be more than the booking amount'); return; }
    var rec = d || {id:uid('DSC'), createdAt:nowIso()};
    rec.amount = amt; rec.date = document.getElementById('dDate').value || todayStr(); rec.note = document.getElementById('dNote').value.trim();
    if(d) rec.updatedAt = nowIso(); else b.discounts.push(rec);
    saveData(); openBookingDetail(b.id); if(renderers[currentTab]) renderers[currentTab](); toast(d ? 'Discount updated' : 'Discount added');
  };
  if(d) document.getElementById('dDelBtn').onclick = function(){
    confirmModal({title:'Delete this discount?', message:fmtMoney(d.amount)+(d.note?' — '+d.note:''), okText:'Delete', danger:true,
      onOk:function(){ b.discounts = b.discounts.filter(function(x){return x.id!==d.id;}); saveData(); openBookingDetail(b.id); if(renderers[currentTab]) renderers[currentTab](); toast('Discount deleted'); }});
  };
}
function setBookingStatus(id, status){
  var b = DB.bookings.find(function(x){return x.id===id;});
  b.status = status; saveData(); openBookingDetail(id); if(renderers[currentTab]) renderers[currentTab]();
}
function cancelBooking(id){
  confirmModal({
    title:'Cancel this booking?', message:'It will be excluded from active revenue and payback figures.',
    okText:'Cancel booking', danger:true,
    onOk:function(){ setBookingStatus(id,'cancelled'); toast('Booking cancelled'); }
  });
}


/* ================================ EXPENSES & PROFIT ================================ */
function expenseTotal(list){ return list.reduce(function(s,e){return s+(Number(e.amount)||0);},0); }
function bookingRevenue(b){ return isLiveBooking(b) ? bookingNet(b) : 0; }
function expensesFor(bookingId){ return DB.expenses.filter(function(e){return e.bookingId===bookingId;}); }
function byTypeRows(list){
  var map = {};
  list.forEach(function(e){ var k = e.type||'Other'; map[k] = (map[k]||0) + (Number(e.amount)||0); });
  return Object.keys(map).map(function(k){return {type:k, amount:map[k]};}).sort(function(a,b){return b.amount-a.amount;});
}
function profitColor(v){ return v>=0 ? 'var(--good)' : 'var(--bad)'; }
function spendTotals(){
  var active = liveBookings();
  var revenue = active.reduce(function(s,b){return s+bookingNet(b);},0);
  var collected = active.reduce(function(s,b){return s+paidSoFarAll(b);},0);
  var expenses = expenseTotal(DB.expenses);
  var eventSpend = expenseTotal(DB.expenses.filter(function(e){return e.bookingId;}));
  var discounts = active.reduce(function(s,b){return s+discountTotal(b);},0);
  var total = expenses;
  return {revenue:revenue, collected:collected, total:total, expenses:expenses, eventSpend:eventSpend, general:expenses-eventSpend,
    discounts:discounts,
    profit:revenue-total, cashProfit:collected-total, margin: revenue>0 ? (revenue-total)/revenue*100 : 0};
}
function typeBreakdownHtml(list){
  var rows = byTypeRows(list);
  if(!rows.length) return emptyState('No expenses yet','');
  var max = rows[0].amount || 1;
  return rows.map(function(r){
    return '<div style="margin-bottom:10px;"><div style="display:flex;justify-content:space-between;font-size:13px;"><span style="font-weight:600">'+esc(r.type)+'</span>' +
      '<span class="num" style="font-weight:700">'+fmtMoney(r.amount)+'</span></div>' +
      '<div class="segbar"><i style="width:'+clamp(r.amount/max*100,2,100)+'%;background:var(--warn)"></i></div></div>';
  }).join('');
}
function expenseRow(e, ctx){
  var b = e.bookingId ? DB.bookings.find(function(x){return x.id===e.bookingId;}) : null;
  var sub = fmtDateShort(e.date) + ' · ' + (b ? esc(b.name)+' ('+esc(b.eventType)+')' : 'General') + (e.note ? ' · '+esc(e.note) : '');
  return '<div class="list-row" style="cursor:pointer;" onclick="openExpenseForm(\''+e.id+'\',null,\''+(ctx||'')+'\')">' +
    '<div class="avatar">'+esc(initials(e.type||'?'))+'</div>' +
    '<div class="row-main"><div class="row-title">'+esc(e.type||'Expense')+'</div><div class="row-sub">'+sub+'</div></div>' +
    '<div class="row-end"><div class="row-amt num">'+fmtMoney(e.amount)+'</div></div>' +
  '</div>';
}

var expenseFilter = 'All';
function renderExpenses(){
  var el = document.getElementById('view-expenses');
  var all = DB.expenses.slice().sort(byExpenseEventDate);
  var usedTypes = [];
  all.forEach(function(e){ if(usedTypes.indexOf(e.type)===-1) usedTypes.push(e.type); });
  if(expenseFilter!=='All' && usedTypes.indexOf(expenseFilter)===-1) expenseFilter = 'All';
  var list = expenseFilter==='All' ? all : all.filter(function(e){return e.type===expenseFilter;});
  var month = todayStr().slice(0,7);
  var monthTotal = expenseTotal(DB.expenses.filter(function(e){return (e.date||'').slice(0,7)===month;}));
  var t = spendTotals();
  el.innerHTML =
    '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;">' +
      '<h2 class="disp" style="margin:0;">Expenses</h2>' +
      '<button class="btn primary sm" onclick="openExpenseForm()">+ Add</button></div>' +
    '<div class="tiles" style="margin-bottom:14px;">' +
      '<div class="tile" onclick="openSpendSummary()" style="cursor:pointer;"><div class="tlabel">Total spend</div><div class="tval num">'+fmtMoney(t.total)+'</div><div class="tsub">tap for summary</div></div>' +
      '<div class="tile"><div class="tlabel">This month</div><div class="tval num">'+fmtMoney(monthTotal)+'</div><div class="tsub">'+new Date().toLocaleDateString('en-IN',{month:'long',year:'numeric'})+'</div></div>' +
    '</div>' +
    (usedTypes.length>1 ? '<div class="chipwrap" id="exFilterChips" style="margin-bottom:14px;">' +
      ['All'].concat(usedTypes).map(function(f){
        return '<button class="chip'+(expenseFilter===f?' sel':'')+'" data-f="'+esc(f)+'">'+esc(f)+'</button>';
      }).join('') + '</div>' : '') +
    '<div class="card" style="padding:6px 10px;margin-bottom:10px;">' +
      (list.length ? list.map(function(e){return expenseRow(e,'');}).join('') +
        '<div class="kv" style="margin-top:6px;"><span class="k">'+list.length+' expense(s)</span><span class="v">'+fmtMoney(expenseTotal(list))+'</span></div>'
        : emptyState('No expenses yet','Tap + Add to record salary, fuel, rentals or anything else.')) +
    '</div>' +
    '<div class="linkrow" onclick="openExpenseTypes()"><span>Manage expense types</span><svg viewBox="0 0 24 24" fill="none"><path d="M9 18l6-6-6-6" stroke-linecap="round" stroke-linejoin="round"/></svg></div>';
  el.querySelectorAll('#exFilterChips .chip').forEach(function(btn){
    btn.onclick = function(){ expenseFilter = btn.dataset.f; renderExpenses(); };
  });
}
renderers.expenses = renderExpenses;

// A new expense for an event defaults to that event's date; otherwise today.
function defaultExpenseDate(bookingId){
  var b = bookingId ? DB.bookings.find(function(x){return x.id===bookingId;}) : null;
  return (b && b.eventDate) || todayStr();
}
// ctx: '' = back to current tab, 'event' = back to that event's spend summary, 'booking' = back to booking detail
function openExpenseForm(id, presetBookingId, ctx){
  var e = id ? DB.expenses.find(function(x){return x.id===id;}) : null;
  if(id && !e) return;
  var types = DB.settings.expenseTypes.slice();
  if(e && e.type && types.indexOf(e.type)===-1) types.push(e.type);
  var bookingId = e ? (e.bookingId||'') : (presetBookingId||'');
  if(!ctx && presetBookingId) ctx = 'event';
  var bookings = DB.bookings.filter(function(b){return b.status!=='cancelled' || b.id===bookingId;}).slice().sort(byEventDateDesc);
  var opts = '<option value="">General — not for a specific event</option>' + bookings.map(function(b){
    return '<option value="'+b.id+'"'+(b.id===bookingId?' selected':'')+'>'+esc(fmtDateShort(b.eventDate)+' · '+b.name+' · '+b.eventType)+'</option>';
  }).join('');
  var body =
    '<div class="field"><label>Expense type</label>' + chips('xType', types.concat([NEW_TYPE_CHIP]), e ? e.type : '') +
      otherBox('xTypeNew', 'Name the new type, e.g. Decor', false) + '</div>' +
    '<div class="field"><label>Amount (₹)</label><input type="number" id="xAmt" inputmode="decimal" value="'+(e?Number(e.amount)||'':'')+'" placeholder="e.g. 2500"></div>' +
    '<div class="field"><label>Date</label><input type="date" id="xDate" value="'+esc(e ? e.date : defaultExpenseDate(bookingId))+'"></div>' +
    '<div class="field"><label>For event</label><select id="xBooking">'+opts+'</select></div>' +
    '<div class="field"><label>Paid to / notes <span style="opacity:.6">(optional)</span></label><input type="text" id="xNote" value="'+esc(e?e.note:'')+'" placeholder="e.g. Ravi — sound tech"></div>';
  var foot = (e ? '<div class="btnrow"><button class="btn danger" id="xDelBtn">Delete</button><button class="btn primary" id="xSaveBtn">Save changes</button></div>'
                : '<button class="btn primary" id="xSaveBtn">Add expense</button>');
  openSheet(e ? 'Edit Expense' : 'Add Expense', body, foot);
  wireChips('xType', false, function(){});
  wireOtherBox('xType', 'xTypeNew', [NEW_TYPE_CHIP]);
  if(!e){ // picking another event moves the date to that event's date, unless you've typed your own
    var dateTouched = false;
    document.getElementById('xDate').addEventListener('change', function(){ dateTouched = true; });
    document.getElementById('xBooking').addEventListener('change', function(){
      if(!dateTouched) document.getElementById('xDate').value = defaultExpenseDate(this.value);
    });
  }
  function back(bid){
    if(ctx==='event' && bid) openEventSpend(bid);
    else if(ctx==='booking' && bid) openBookingDetail(bid);
    else if(ctx==='summary') openSpendSummary();
    else closeSheet();
    if(renderers[currentTab]) renderers[currentTab]();
  }
  document.getElementById('xSaveBtn').onclick = function(){
    var type = getChipValue('xType', false);
    if(type===NEW_TYPE_CHIP){
      type = document.getElementById('xTypeNew').value.trim();
      if(!type){ toast('Name the new expense type'); return; }
      var existing = DB.settings.expenseTypes.find(function(t){return t.toLowerCase()===type.toLowerCase();});
      if(existing) type = existing; else DB.settings.expenseTypes.push(type);
    }
    if(!type){ toast('Pick an expense type'); return; }
    var amt = Number(document.getElementById('xAmt').value)||0;
    if(amt<=0){ toast('Enter the amount'); return; }
    var rec = e || {id:uid('EXP'), createdAt:nowIso()};
    rec.type = type; rec.amount = amt; rec.date = document.getElementById('xDate').value || todayStr();
    rec.bookingId = document.getElementById('xBooking').value || null;
    rec.note = document.getElementById('xNote').value.trim();
    if(e) rec.updatedAt = nowIso(); else DB.expenses.push(rec);
    saveData(); back(rec.bookingId || bookingId); toast(e ? 'Expense updated' : 'Expense added');
  };
  if(e) document.getElementById('xDelBtn').onclick = function(){
    confirmModal({title:'Delete this expense?', message:fmtMoney(e.amount)+' — '+e.type+' on '+fmtDate(e.date)+'.', okText:'Delete', danger:true,
      onOk:function(){ DB.expenses = DB.expenses.filter(function(x){return x.id!==e.id;}); saveData(); back(e.bookingId); toast('Expense deleted'); }});
  };
}

function openExpenseTypes(){
  var types = DB.settings.expenseTypes;
  var body =
    '<div class="hint" style="margin-bottom:12px;">These show as choices when you add an expense. You can also create a type on the spot from the expense form. Removing a type here keeps any expenses already recorded under it.</div>' +
    '<div class="card" style="padding:6px 10px;margin-bottom:14px;">' +
      (types.length ? types.map(function(t, idx){
        var used = DB.expenses.filter(function(e){return e.type===t;}).length;
        return '<div class="list-row"><div class="row-main"><div class="row-title">'+esc(t)+'</div><div class="row-sub">'+(used?used+' expense(s)':'not used yet')+'</div></div>' +
          '<button class="iconbtn" aria-label="Remove" onclick="removeExpenseType('+idx+')"><svg viewBox="0 0 24 24" fill="none"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>';
      }).join('') : emptyState('No types yet','Add one below.')) +
    '</div>' +
    '<div class="field"><label>New expense type</label><input type="text" id="xtNew" placeholder="e.g. Decor, Venue fee, Tolls"></div>';
  openSheet('Expense Types', body, '<button class="btn primary" id="xtAdd">Add type</button>');
  document.getElementById('xtAdd').onclick = function(){
    var v = document.getElementById('xtNew').value.trim();
    if(!v){ toast('Type a name first'); return; }
    if(DB.settings.expenseTypes.some(function(t){return t.toLowerCase()===v.toLowerCase();})){ toast('That type already exists'); return; }
    DB.settings.expenseTypes.push(v); saveData(); openExpenseTypes(); toast('Type added');
  };
}
function removeExpenseType(idx){
  var t = DB.settings.expenseTypes[idx]; if(t==null) return;
  DB.settings.expenseTypes.splice(idx,1); saveData(); openExpenseTypes();
  if(renderers[currentTab]) renderers[currentTab](); toast('"'+t+'" removed');
}

/* ---- Overall spend summary → per-event list → per-event summary ---- */
function openSpendSummary(){
  var t = spendTotals();
  var events = DB.bookings.filter(function(b){ return isLiveBooking(b) || expensesFor(b.id).length; }).slice().sort(byEventDateDesc);
  var evSpend = 0;
  var rows = events.map(function(b){
    var spend = expenseTotal(expensesFor(b.id)), rev = bookingRevenue(b), pr = rev - spend;
    evSpend += spend;
    return '<tr onclick="openEventSpend(\''+b.id+'\')">' +
      '<td>'+fmtDateShort(b.eventDate)+'</td><td>'+esc(b.name)+(b.status==='cancelled'?' <span class="badge cancelled">cancelled</span>':(!hasPayment(b)?' <span class="badge pending">no payment</span>':''))+'</td><td>'+esc(b.eventType)+'</td>' +
      '<td class="num">'+fmtMoney(rev)+'</td><td class="num">'+fmtMoney(spend)+'</td>' +
      '<td class="num" style="color:'+profitColor(pr)+';font-weight:700">'+fmtMoney(pr)+'</td></tr>';
  }).join('');
  var evRev = events.reduce(function(s,b){return s+bookingRevenue(b);},0);
  var body =
    '<div class="card" style="margin-bottom:14px;">' +
      '<div class="kv"><span class="k">Revenue (active bookings)</span><span class="v">'+fmtMoney(t.revenue)+'</span></div>' +
      '<div class="kv"><span class="k">Collected so far</span><span class="v" style="color:var(--good)">'+fmtMoney(t.collected)+'</span></div>' +
      (t.discounts ? '<div class="kv"><span class="k">Discounts given (already taken off revenue)</span><span class="v">'+fmtMoney(t.discounts)+'</span></div>' : '') +
      '<div class="kv"><span class="k">Event expenses</span><span class="v">'+fmtMoney(t.eventSpend)+'</span></div>' +
      '<div class="kv"><span class="k">General expenses (salary, overheads…)</span><span class="v">'+fmtMoney(t.general)+'</span></div>' +
      '<div class="kv"><span class="k"><b>Total expenses</b></span><span class="v" style="color:var(--warn)">'+fmtMoney(t.total)+'</span></div>' +
      '<div class="kv"><span class="k"><b>Profit after expenses</b></span><span class="v" style="color:'+profitColor(t.profit)+'">'+fmtMoney(t.profit)+(t.revenue>0?' ('+t.margin.toFixed(0)+'%)':'')+'</span></div>' +
      '<div class="kv"><span class="k">Cash profit (collected − expenses)</span><span class="v" style="color:'+profitColor(t.cashProfit)+'">'+fmtMoney(t.cashProfit)+'</span></div>' +
    '</div>' +
    '<div class="section-title">Spend by type</div>' +
    '<div class="card" style="margin-bottom:14px;">'+typeBreakdownHtml(DB.expenses)+'</div>' +
    '<div class="section-title">Per-event summary <span style="opacity:.6;text-transform:none;font-weight:600;">— tap an event</span></div>' +
    (events.length ? '<div style="overflow-x:auto;margin-bottom:14px;"><table class="dtable"><thead><tr>' +
      '<th>Date</th><th>Client</th><th>Event</th><th class="num">Revenue</th><th class="num">Spend</th><th class="num">Profit</th>' +
      '</tr></thead><tbody>'+rows+'</tbody>' +
      '<tfoot><tr><td colspan="6">'+events.length+' event(s) &middot; Revenue '+fmtMoney(evRev)+' &middot; Event spend '+fmtMoney(evSpend)+' &middot; Profit before general expenses '+fmtMoney(evRev-evSpend)+'</td></tr></tfoot>' +
      '</table></div>' : emptyState('No bookings yet','')) +
    '<div class="hint">Revenue = booking amount − discounts. Profit = revenue minus every expense (event and general). Per-event profit only subtracts expenses linked to that event.</div>';
  openSheet('Spend Summary', body, '<button class="btn primary" onclick="openExpenseForm(null,null,\'summary\')">+ Add expense</button>');
}
function openEventSpend(bookingId){
  var b = DB.bookings.find(function(x){return x.id===bookingId;});
  if(!b) return;
  var list = expensesFor(b.id).sort(byDateAsc('date'));
  var disc = discountTotal(b);
  var spend = expenseTotal(list), rev = bookingRevenue(b), pr = rev - spend;
  var body =
    '<div class="card" style="margin-bottom:14px;">' +
      '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px;">' +
        '<div style="font-weight:700;font-size:16px;">'+esc(b.name)+'</div><span class="badge '+b.status+'">'+b.status+'</span></div>' +
      '<div class="kv"><span class="k">Event</span><span class="v">'+esc(b.eventType)+' · '+fmtDate(b.eventDate)+'</span></div>' +
      '<div class="kv"><span class="k">Revenue'+(disc?' <span style="opacity:.7">(after discounts)</span>':'')+'</span><span class="v">'+fmtMoney(rev)+'</span></div>' +
      '<div class="kv"><span class="k">Collected</span><span class="v" style="color:var(--good)">'+fmtMoney(paidSoFarAll(b))+'</span></div>' +
      '<div class="kv"><span class="k">Balance due</span><span class="v">'+fmtMoney(balanceDue(b))+'</span></div>' +
      '<div class="kv"><span class="k"><b>Expenses</b></span><span class="v" style="color:var(--warn)">'+fmtMoney(spend)+'</span></div>' +
      '<div class="kv"><span class="k"><b>Profit</b></span><span class="v" style="color:'+profitColor(pr)+'">'+fmtMoney(pr)+(rev>0?' ('+(pr/rev*100).toFixed(0)+'%)':'')+'</span></div>' +
    '</div>' +
    '<div class="section-title">Spend by type</div>' +
    '<div class="card" style="margin-bottom:14px;">'+typeBreakdownHtml(list)+'</div>' +
    '<div class="section-title">Expenses for this event</div>' +
    '<div class="card" style="padding:6px 10px;margin-bottom:14px;">' +
      (list.length ? list.map(function(e){return expenseRow(e,'event');}).join('') : emptyState('Nothing recorded yet','Add crew wages, fuel, food or any other cost for this event.')) +
    '</div>' +
    '<button class="btn ghost" style="margin-bottom:10px;" onclick="openBookingDetail(\''+b.id+'\')">Open booking</button>';
  openSheet('Event Spend', body, '<button class="btn primary" onclick="openExpenseForm(null,\''+b.id+'\',\'event\')">+ Add expense for this event</button>');
  setSheetHeadExtra('<button class="btn ghost sm" onclick="openSpendSummary()">All events</button>');
}
function bookingSpendCardHtml(b){
  var exp = expenseTotal(expensesFor(b.id));
  var spend = exp, pr = bookingRevenue(b) - spend;
  return '<div class="section-title">Spend &amp; profit</div>' +
    '<div class="card" style="margin-bottom:14px;">' +
      '<div class="kv"><span class="k">Expenses for this event</span><span class="v" style="color:var(--warn)">'+fmtMoney(exp)+'</span></div>' +
      (!isLiveBooking(b) ? '<div class="hint" style="margin:6px 0 0;">'+(b.status==='cancelled'?'Cancelled':'No payment yet')+' — this event isn\'t counted in revenue or profit.</div>' : '') +
      '<div class="kv"><span class="k">Profit</span><span class="v" style="color:'+profitColor(pr)+'">'+fmtMoney(pr)+'</span></div>' +
      '<div class="btnrow" style="margin-top:10px;">' +
        '<button class="btn ghost sm" onclick="openEventSpend(\''+b.id+'\')">Spend summary</button>' +
        '<button class="btn ghost sm" onclick="openExpenseForm(null,\''+b.id+'\',\'booking\')">+ Add expense</button>' +
      '</div>' +
    '</div>';
}

/* ================================ SEND TO CLIENT ================================ */
function longDate(d){ if(!d) return '—'; var dt = new Date(d+'T00:00:00'); return isNaN(dt) ? d : dt.toLocaleDateString('en-IN',{weekday:'long', day:'numeric', month:'long', year:'numeric'}); }
// Business contact details, set once under More → Business and shown to clients
// below "Thank you for choosing …" on the confirmation card, in the message and on the poster.
var BIZ_CONTACTS = [
  {key:'businessPhone', label:'Phone', type:'tel', ph:'e.g. 98400 12345'},
  {key:'businessWhatsapp', label:'WhatsApp', type:'tel', ph:'Leave blank if same as phone'},
  {key:'businessEmail', label:'Email', type:'email', ph:'e.g. bookings@yourbusiness.in'},
  {key:'businessInstagram', label:'Instagram', type:'text', ph:'e.g. @your_business'},
  {key:'businessWebsite', label:'Website', type:'text', ph:'e.g. yourbusiness.in', mode:'url'}
];
function bizContacts(){
  var st = DB.settings;
  var L = BIZ_CONTACTS.map(function(c){
    var v = String(st[c.key]||'').trim();
    if(c.key==='businessInstagram' && v) v = '@'+v.replace(/^@+/,'').replace(/^https?:\/\/(www\.)?instagram\.com\//i,'').replace(/\/$/,'');
    return {key:'ct:'+c.key, label:c.label, value:v};
  }).filter(function(c){ return c.value; });
  // WhatsApp left blank, or the same number as the phone → one "Phone & WhatsApp" line
  var ph = L.find(function(c){ return c.label==='Phone'; }), wa = L.find(function(c){ return c.label==='WhatsApp'; });
  var digits = function(x){ return String(x||'').replace(/\D/g,'').slice(-10); };
  if(ph && (!String(st.businessWhatsapp||'').trim() || (wa && digits(wa.value)===digits(ph.value)))){
    ph.label = 'Phone & WhatsApp'; L = L.filter(function(c){ return c!==wa; });
  }
  return L;
}
// Resources on the booking for the card. `def` = shown unless removed; others can be added while editing.
function cardResources(b){
  var list = [];
  allocatedResources(b).forEach(function(r){
    var g = resGroup(r.type);
    list.push({key:'res:'+r.id, group:resGroupLabel(r.type), name:r.name, def: groupCardAll(g) || !!r.shareWithClient});
  });
  var custom = b.allocCustom || {};
  RES_ALLOC.forEach(function(a){
    var t = String(custom[a.key]||'').trim();
    var g = resGroups().find(function(x){ return x.alloc===a.key; });
    if(t) list.push({key:'cus:'+a.key, group: g ? g.label : a.label, name:t, def: groupCardAll(g)});
  });
  return list;
}
function sharedResources(b){ // kept for callers that only need the default set
  var by = {};
  cardResources(b).filter(function(r){ return r.def; }).forEach(function(r){ (by[r.group] = by[r.group] || []).push({id:r.key.slice(4), name:r.name}); });
  return Object.keys(by).map(function(k){ return {group:k, items:by[k]}; });
}
function clientPayments(b){
  return (b.payments||[]).slice().sort(function(x,y){ return (x.date||'').localeCompare(y.date||''); }).map(function(p, i){
    return {key:'pay:'+(p.id||i), date:p.date, amount:Number(p.amount)||0, method:p.method||'', advance: !!(p.isAdvance || p.note==='Advance payment')};
  });
}
// Everything the confirmation can show, in order. Each item has a key; st.hid = removed, st.add = added
// (items that are off by default), st.notes = your own lines. st is saved on the booking (b.card).
function cardState(b){
  var c = b.card && typeof b.card==='object' ? b.card : {};
  return {hid: c.hid||{}, add: c.add||{}, notes: Array.isArray(c.notes) ? c.notes.slice() : []};
}
function cardOptional(b){
  // [key, label for the "Add to the card" list, value] — off unless added
  return [
    ['row:phone', 'Client phone', [b.phone, b.altPhone].filter(Boolean).join(' / ')],
    ['row:end', 'End time', b.endTime ? fmtTime(b.endTime) : ''],
    ['row:bookedon', 'Booked on', b.bookingDate ? longDate(b.bookingDate) : ''],
    ['row:ref', 'Booking ref.', String(b.id||'').slice(-6).toUpperCase()],
    ['row:notes', 'Booking notes', b.notes||''],
    ['sum:amount', 'Booking amount & discounts', discountTotal(b) ? 'yes' : '']
  ].filter(function(o){ return o[2]; });
}
function clientParts(b, st){
  st = st || cardState(b);
  var hid = st.hid, add = st.add;
  var on = function(k){ return !hid[k]; }, added = function(k){ return !!add[k] && !hid[k]; };
  var place = [b.location, b.area].filter(function(x){ return x && String(x).trim(); }).join(', ');
  var rows = [['row:event','Event',b.eventType||'—'], ['row:date','Date',longDate(b.eventDate)], ['row:start','Start',slotText(b.startSlot,b.startTime)],
    ['row:venue','Venue',b.partyHall||''], ['row:location','Location',place]].filter(function(r){ return r[2] && on(r[0]); });
  var opt = cardOptional(b), optVal = function(k){ var o = opt.find(function(x){ return x[0]===k; }); return o ? o[2] : ''; };
  [['row:end','Ends'], ['row:phone','Contact number'], ['row:bookedon','Booked on'], ['row:ref','Booking ref.'], ['row:notes','Notes']].forEach(function(r){
    if(added(r[0]) && optVal(r[0])) rows.push([r[0], r[1], optVal(r[0])]);
  });
  var by = {}, order = [];
  cardResources(b).forEach(function(r){
    if(!((r.def && on(r.key)) || added(r.key))) return;
    if(!by[r.group]){ by[r.group] = []; order.push(r.group); }
    by[r.group].push({key:r.key, name:r.name});
  });
  var res = order.map(function(g){ return {group:g, items:by[g]}; });
  var pays = clientPayments(b).filter(function(p){ return on(p.key); });
  var net = bookingNet(b), disc = discountTotal(b), showAmt = added('sum:amount');
  var sums = [];
  if(showAmt){
    sums.push(['sum:amount','Booking amount',fmtMoney(b.totalAmount)]);
    (b.discounts||[]).forEach(function(d, i){ sums.push(['sum:amount','Discount'+(d.note?' – '+d.note:''),'−'+fmtMoney(d.amount)]); });
  }
  sums = sums.concat([['sum:total', showAmt ? 'Total' : 'Total'+(disc?' (after '+fmtMoney(disc)+' discount)':''),fmtMoney(net)], ['sum:paid','Paid',fmtMoney(paidSoFarAll(b))], ['sum:balance','Balance',fmtMoney(balanceDue(b))]].filter(function(r){ return on(r[0]); }));
  var contacts = bizContacts().filter(function(c){ return on(c.key); });
  var notes = st.notes.map(function(t, i){ return {key:'note:'+i, text:t}; });
  return {rows:rows, res:res, pays:pays, showPays: on('sec:payments'), noPays: !clientPayments(b).length, sums:sums, bar: on('sum:bar'), foot: on('foot'), contacts:contacts, net:net, notes:notes};
}
// What can be added while editing: items that are off by default, plus anything removed.
function cardAddable(b, st){
  var out = [];
  cardOptional(b).forEach(function(o){ if(!st.add[o[0]] || st.hid[o[0]]) out.push({key:o[0], label:o[1]}); });
  cardResources(b).forEach(function(r){ var shown = (r.def && !st.hid[r.key]) || (st.add[r.key] && !st.hid[r.key]); if(!shown) out.push({key:r.key, label:r.group+': '+r.name}); });
  var labels = {'row:event':'Event','row:date':'Date','row:start':'Start','row:venue':'Venue','row:location':'Location','sec:payments':'Payments section','sum:total':'Total','sum:paid':'Paid','sum:balance':'Balance','sum:bar':'Progress bar','foot':'Thank-you line'};
  Object.keys(st.hid).forEach(function(k){
    if(out.some(function(o){ return o.key===k; })) return;
    if(labels[k]) out.push({key:k, label:labels[k]});
    else if(k.indexOf('pay:')===0){ var p = clientPayments(b).find(function(x){ return x.key===k; }); if(p) out.push({key:k, label:'Payment '+fmtMoney(p.amount)+' · '+fmtDate(p.date)}); }
    else if(k.indexOf('ct:')===0){ var c = bizContacts().find(function(x){ return x.key===k; }); if(c) out.push({key:k, label:c.label}); }
  });
  return out;
}
function clientMessage(b, st){
  var biz = bizName(), P = clientParts(b, st);
  var L = ['*'+biz+' – Booking confirmation*', '', 'Dear '+(b.name||'customer')+',', 'Thank you for booking with us. Here are your event details:', ''];
  P.rows.forEach(function(r){ L.push('*'+r[1]+':* '+r[2]); });
  if(P.res.length){ L.push('', '*Booked for you*'); P.res.forEach(function(r){ L.push('• '+r.group+': '+r.items.map(function(it){ return it.name; }).join(', ')); }); }
  if(P.showPays && (P.pays.length || P.sums.length || P.noPays)){
    L.push('', '*Payments*');
    if(P.pays.length) P.pays.forEach(function(p){ L.push('• '+fmtDate(p.date)+' – '+fmtMoney(p.amount)+(p.advance?' (advance)':'')+(p.method?' via '+p.method:'')); });
    else if(P.noPays) L.push('• No payment received yet');
    P.sums.forEach(function(r){ L.push(r[1]+': '+r[2]); });
  }
  if(P.notes.length){ L.push(''); P.notes.forEach(function(n){ L.push('📝 '+n.text); }); }
  if(P.foot) L.push('', 'Thank you for choosing '+biz+'.');
  if(P.contacts.length){ L.push(''); P.contacts.forEach(function(c){ L.push('*'+c.label+':* '+c.value); }); }
  else if(P.foot) L.push('Reply to this message for any questions.');
  L.push('– '+biz);
  return L.join('\n');
}
function clientCardHtml(b, st, editing){
  var biz = bizName(), P = clientParts(b, st);
  var x = function(k, label){ return editing ? '<button class="cc-x" data-hide="'+k+'" aria-label="Remove '+esc(label)+'">✕</button>' : ''; };
  var paid = paidSoFarAll(b);
  return '<div class="cconf'+(editing?' editing':'')+'" id="clientCard">' +
    '<div class="cc-top"><div class="cc-biz">'+esc(biz)+'</div><div class="cc-title">Booking confirmed</div><div class="cc-for">for '+esc(b.name||'')+'</div></div>' +
    '<div class="cc-body">' +
      P.rows.map(function(r){ return '<div class="cc-row"><span>'+r[1]+'</span><b>'+esc(r[2])+'</b>'+x(r[0], r[1])+'</div>'; }).join('') +
      (P.res.length ? '<div class="cc-h">Booked for you</div>' + P.res.map(function(g){ return '<div class="cc-res"><span>'+esc(g.group)+'</span><div>'+
        g.items.map(function(it){ return '<i>'+esc(it.name)+(editing ? '<button class="cc-x in" data-hide="'+it.key+'" aria-label="Remove '+esc(it.name)+'">✕</button>' : '')+'</i>'; }).join('')+'</div></div>'; }).join('') : '') +
      (P.showPays ? '<div class="cc-h">Payments'+x('sec:payments','the payments section')+'</div>' +
        '<div class="cc-tl">' + (P.pays.length ? P.pays.map(function(p){ return '<div class="cc-tli"><span class="cc-dot"></span><div><b>'+fmtMoney(p.amount)+'</b>'+(p.advance?' · advance':'')+'<small>'+fmtDate(p.date)+(p.method?' · '+esc(p.method):'')+'</small></div>'+x(p.key,'this payment')+'</div>'; }).join('')
          : (P.noPays ? '<div class="cc-tli"><span class="cc-dot off"></span><div>No payment received yet</div></div>' : '')) + '</div>' +
        ((P.sums.length || P.bar) ? '<div class="cc-sum">' + P.sums.map(function(r, i){ var first = P.sums.findIndex(function(z){ return z[0]===r[0]; })===i; return '<div'+(r[0]==='sum:balance'?' class="cc-bal"':'')+'><span>'+esc(r[1])+'</span><b>'+r[2]+'</b>'+(first?x(r[0], r[1]):(editing?'<span style="width:34px;flex:none;"></span>':''))+'</div>'; }).join('') +
          (P.bar ? '<div class="cc-barrow"><div class="cc-bar"><i style="width:'+(P.net ? Math.min(100, 100*paid/P.net) : 0)+'%"></i></div>'+x('sum:bar','the progress bar')+'</div>' : '') + '</div>' : '')
      : '') +
      (P.notes.length ? '<div class="cc-notes">' + P.notes.map(function(n){ return '<div class="cc-note"><span>📝</span><div>'+esc(n.text)+'</div>'+(editing ? '<button class="cc-x" data-note="'+n.key.slice(5)+'" aria-label="Remove note">✕</button>' : '')+'</div>'; }).join('') + '</div>' : '') +
    '</div>' +
    ((P.foot || P.contacts.length) ? '<div class="cc-foot">' + (P.foot ? '<div class="cc-thanks">Thank you for choosing '+esc(biz)+x('foot','the thank-you line')+'</div>' : '') +
      (P.contacts.length ? '<div class="cc-contacts">' + P.contacts.map(function(c){ return '<div class="cc-ct"><span>'+esc(c.label)+'</span><b>'+esc(c.value)+'</b>'+x(c.key, c.label)+'</div>'; }).join('') + '</div>' : '') +
    '</div>' : '') +
  '</div>';
}
// The card as a PNG (for sharing to WhatsApp etc.). html2canvas-pro loads only when first needed.
function loadScriptOnce(src){
  loadScriptOnce.p = loadScriptOnce.p || {};
  if(!loadScriptOnce.p[src]) loadScriptOnce.p[src] = new Promise(function(ok, no){ var sc = document.createElement('script'); sc.src = src; sc.onload = ok; sc.onerror = function(){ delete loadScriptOnce.p[src]; no(new Error('load')); }; document.head.appendChild(sc); });
  return loadScriptOnce.p[src];
}
function cardToBlob(el){
  return loadScriptOnce('/vendor/html2canvas-pro.min.js').then(function(){
    return (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve());
  }).then(function(){
    return window.html2canvas(el, {backgroundColor:'#ffffff', scale: Math.min(3, Math.max(2, window.devicePixelRatio||2)), useCORS:true, logging:false});
  }).then(function(cv){
    return new Promise(function(ok, no){ cv.toBlob(function(b){ b ? ok(b) : no(new Error('blob')); }, 'image/png'); });
  });
}
function waNumber(p){ var d = String(p||'').replace(/\D/g,''); if(d.length===10) d = '91'+d; if(d.length===11 && d[0]==='0') d = '91'+d.slice(1); return d.length>=11 ? d : ''; }
function copyText(t){
  if(navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(t);
  return new Promise(function(ok, no){ try{ var ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); ok(); }catch(e){ no(e); } });
}
function openClientConfirmation(id){
  var b = DB.bookings.find(function(x){ return x.id===id; }); if(!b) return;
  var st = cardState(b), editing = false, textTouched = false, wa = waNumber(b.phone), isCard = true;
  var first = String(b.name||'').split(' ')[0] || 'client';
  var body =
    '<div class="seg2" role="tablist"><button class="on" id="ccTabCard" role="tab">Snapshot</button><button id="ccTabText" role="tab">Message</button></div>' +
    '<div id="ccCardWrap"><div class="cc-tools"><button class="btn ghost sm" id="ccEdit">Edit card</button><button class="btn ghost sm" id="ccReset" style="display:none;">Reset card</button></div>' +
      '<div id="ccCardHost"></div><div id="ccAddHost"></div><div class="hint" id="ccHint" style="margin-top:10px;"></div></div>' +
    '<div id="ccTextWrap" style="display:none;"><textarea id="ccText" rows="16" style="font-size:13px;line-height:1.45;"></textarea>' +
      '<div class="hint">Matches the card (removed lines are left out, added ones included). You can still edit the text before sending. *Stars* show as bold in WhatsApp.</div></div>';
  var foot = '<div id="ccFoot" style="display:flex;gap:8px;width:100%;"></div>';
  openSheet('Confirmation for client', body, foot);
  var host = document.getElementById('ccCardHost'), addHost = document.getElementById('ccAddHost'), ta = document.getElementById('ccText');
  var save = function(){ b.card = {hid:st.hid, add:st.add, notes:st.notes}; saveData(); };
  function renderFoot(){
    var f = document.getElementById('ccFoot');
    if(isCard){
      f.innerHTML = '<button class="btn ghost" id="ccDl">Download</button>' +
        '<button class="btn primary" id="ccWa">'+(navigator.share ? 'WhatsApp / Share' : 'Download & open WhatsApp')+'</button>';
      document.getElementById('ccDl').onclick = function(){ shareCard('download'); };
      document.getElementById('ccWa').onclick = function(){ shareCard(navigator.share ? 'share' : 'wa'); };
    } else {
      f.innerHTML = '<button class="btn ghost" id="ccCopy">Copy</button>' +
        (wa ? '<a class="btn primary" id="ccWaT" target="_blank" rel="noopener" href="#">WhatsApp '+esc(first)+'</a>' : '') +
        (navigator.share ? '<button class="btn ghost" id="ccShareT">Share…</button>' : '');
      document.getElementById('ccCopy').onclick = function(){ copyText(ta.value).then(function(){ toast('Message copied'); }, function(){ toast('Select the text and copy it'); }); };
      var w = document.getElementById('ccWaT'); if(w) w.onclick = function(){ w.href = 'https://wa.me/'+wa+'?text='+encodeURIComponent(ta.value); };
      var s2 = document.getElementById('ccShareT'); if(s2) s2.onclick = function(){ navigator.share({text: ta.value}).catch(function(){}); };
    }
  }
  function render(){
    host.innerHTML = clientCardHtml(b, st, editing);
    if(!textTouched) ta.value = clientMessage(b, st);
    var changed = Object.keys(st.hid).length + Object.keys(st.add).length + st.notes.length;
    document.getElementById('ccEdit').textContent = editing ? 'Done' : 'Edit card';
    document.getElementById('ccReset').style.display = changed ? '' : 'none';
    if(editing){
      var opts = cardAddable(b, st);
      addHost.innerHTML = '<div class="cc-add"><div class="cc-add-h">Add to the card</div>' +
        (opts.length ? '<div class="chipwrap">' + opts.map(function(o){ return '<button type="button" class="chip" data-add="'+esc(o.key)+'">+ '+esc(o.label)+'</button>'; }).join('') + '</div>' : '<div class="hint" style="margin:0 0 8px;">Everything available is already on the card.</div>') +
        '<div style="display:flex;gap:8px;margin-top:10px;"><input type="text" id="ccNote" placeholder="Add your own line, e.g. Please keep 2 power points ready" style="flex:1;"><button class="btn ghost sm" id="ccNoteAdd" style="flex:none;width:auto;">Add</button></div></div>';
      document.getElementById('ccNoteAdd').onclick = function(){ var v = document.getElementById('ccNote').value.trim(); if(!v) return; st.notes.push(v); save(); render(); };
      document.getElementById('ccNote').onkeydown = function(e){ if(e.key==='Enter'){ e.preventDefault(); document.getElementById('ccNoteAdd').click(); } };
    } else addHost.innerHTML = '';
    document.getElementById('ccHint').innerHTML = editing ? 'Tap ✕ to remove a line, or add items below. Changes are kept for this booking. Tap <b>Done</b> when finished.'
      : 'Tap <b>WhatsApp / Share</b> to send this card as a picture (choose WhatsApp, then the client). <b>Edit card</b> lets you remove or add items.';
  }
  host.onclick = function(e){
    var t = e.target.closest('[data-hide]');
    if(t){ var k = t.getAttribute('data-hide'); delete st.add[k]; st.hid[k] = true; save(); render(); return; }
    var n = e.target.closest('[data-note]');
    if(n){ st.notes.splice(Number(n.getAttribute('data-note')), 1); save(); render(); }
  };
  addHost.onclick = function(e){
    var t = e.target.closest('[data-add]'); if(!t) return;
    var k = t.getAttribute('data-add'); delete st.hid[k];
    var isDefault = cardResources(b).some(function(r){ return r.key===k && r.def; }) || !/^(row:phone|row:end|row:bookedon|row:ref|row:notes|sum:amount|res:|cus:)/.test(k);
    if(!isDefault) st.add[k] = true;
    save(); render();
  };
  document.getElementById('ccEdit').onclick = function(){ editing = !editing; render(); };
  document.getElementById('ccReset').onclick = function(){ st = {hid:{}, add:{}, notes:[]}; save(); render(); };
  ta.oninput = function(){ textTouched = true; };
  function tab(card){
    isCard = card;
    document.getElementById('ccTabCard').classList.toggle('on', card); document.getElementById('ccTabText').classList.toggle('on', !card);
    document.getElementById('ccCardWrap').style.display = card ? '' : 'none'; document.getElementById('ccTextWrap').style.display = card ? 'none' : '';
    renderFoot();
  }
  document.getElementById('ccTabCard').onclick = function(){ tab(true); };
  document.getElementById('ccTabText').onclick = function(){ tab(false); };
  // Snapshot tab: send the card itself as a picture.
  function shareCard(how){
    var wasEditing = editing; if(editing){ editing = false; render(); }
    var btn = document.getElementById(how==='download' ? 'ccDl' : 'ccWa'), label = btn.textContent;
    btn.disabled = true; btn.textContent = 'Preparing picture…';
    var fname = 'Booking_'+String(b.name||'client').replace(/[^\w]+/g,'_')+'_'+(b.eventDate||'')+'.png';
    var done = function(){ btn.disabled = false; btn.textContent = label; if(wasEditing){ editing = true; render(); } };
    cardToBlob(document.getElementById('clientCard')).then(function(blob){
      var file = new File([blob], fname, {type:'image/png'});
      var download = function(){ var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fname; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 1500); };
      if(how==='share' && navigator.canShare && navigator.canShare({files:[file]})){
        return navigator.share({files:[file], title:'Booking confirmation – '+(b.name||'')}).catch(function(){}).then(done);
      }
      download();
      if(how==='wa' || how==='share'){
        toast('Picture saved — attach it in WhatsApp');
        if(wa) window.open('https://wa.me/'+wa, '_blank', 'noopener');
      } else toast('Picture downloaded');
      done();
    }).catch(function(){ done(); toast('Couldn\'t make the picture — take a screenshot instead'); });
  }
  tab(true); render();
}

/* ---- Teaser poster: a party background drawn on a canvas, with the event details on top. ---- */
var POSTER_THEMES = [
  {key:'concert', bg:['#1a0b3b','#3a0f5e','#0b0420'], beams:['#ff3ea5','#7c5cff','#29d3ff','#ffd23f'], crowd:'#07020f', accent:'#ffd23f'},
  {key:'wedding', bg:['#4a0d1a','#8a1c2b','#250509'], beams:['#ffcf66','#ffb347','#ffe3a3'], crowd:'#1a0306', accent:'#ffcf66', lights:true},
  {key:'confetti', bg:['#ff5f6d','#c9306f','#5b1a7a'], beams:['#ffffff','#ffe066'], crowd:'#2a0b33', accent:'#ffe066', confetti:true},
  {key:'neon', bg:['#020b1f','#06224a','#010612'], beams:['#00f0ff','#ff00c8','#39ff14'], crowd:'#00030a', accent:'#00f0ff', grid:true},
  {key:'sunset', bg:['#ff9a3c','#ff4e50','#3a0c4a'], beams:['#ffe29a','#ffb199'], crowd:'#1d0626', accent:'#ffe29a', confetti:true}
];
function rngFrom(seed){ var x = seed % 2147483647; if(x<=0) x += 2147483646; return function(){ x = x*16807 % 2147483647; return (x-1)/2147483646; }; }
function posterHeadline(t){
  t = String(t||'').toLowerCase();
  if(/wedding|reception|sangeet|mehendi|engagement/.test(t)) return 'SAVE THE DATE';
  if(/birthday/.test(t)) return "LET'S CELEBRATE";
  if(/corporate|college|school/.test(t)) return "YOU'RE INVITED";
  return 'GET READY TO PARTY';
}
function drawPosterBg(ctx, W, H, th, rnd){
  var g = ctx.createLinearGradient(0, 0, W*0.3, H);
  g.addColorStop(0, th.bg[0]); g.addColorStop(0.55, th.bg[1]); g.addColorStop(1, th.bg[2]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = 'lighter';
  // stage beams from the top
  var nb = 4 + Math.floor(rnd()*3);
  for(var i=0;i<nb;i++){
    var x0 = W*(0.1 + 0.8*rnd()), ang = (rnd()-0.5)*0.9, len = H*1.05, wid = 90 + rnd()*170;
    var col = th.beams[i % th.beams.length];
    ctx.save(); ctx.translate(x0, -20); ctx.rotate(ang);
    var bg = ctx.createLinearGradient(0, 0, 0, len); bg.addColorStop(0, col+'cc'); bg.addColorStop(0.6, col+'22'); bg.addColorStop(1, col+'00');
    ctx.fillStyle = bg; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(8, 0); ctx.lineTo(wid, len); ctx.lineTo(-wid, len); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // bokeh
  for(var k=0;k<46;k++){
    var bx = rnd()*W, by = rnd()*H*0.8, br = 6 + rnd()*34, bc = th.beams[k % th.beams.length];
    var rg = ctx.createRadialGradient(bx, by, 0, bx, by, br); rg.addColorStop(0, bc+'88'); rg.addColorStop(1, bc+'00');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI*2); ctx.fill();
  }
  ctx.globalCompositeOperation = 'source-over';
  if(th.lights){ // fairy-light strings
    for(var s2=0;s2<3;s2++){
      var y0 = 80 + s2*70 + rnd()*30, sag = 60 + rnd()*50;
      ctx.strokeStyle = 'rgba(255,230,170,.35)'; ctx.lineWidth = 2; ctx.beginPath();
      for(var x=0;x<=W;x+=10){ var y = y0 + sag*Math.sin(Math.PI*x/W); if(x===0) ctx.moveTo(x,y); else ctx.lineTo(x,y); } ctx.stroke();
      for(var x2=20;x2<W;x2+=46){ var y2 = y0 + sag*Math.sin(Math.PI*x2/W)+6;
        var lg = ctx.createRadialGradient(x2,y2,0,x2,y2,16); lg.addColorStop(0,'rgba(255,236,180,1)'); lg.addColorStop(0.3,'rgba(255,200,90,.7)'); lg.addColorStop(1,'rgba(255,200,90,0)');
        ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(x2,y2,16,0,Math.PI*2); ctx.fill(); }
    }
  }
  if(th.grid){ // neon floor
    ctx.strokeStyle = th.beams[0]+'55'; ctx.lineWidth = 2;
    var hz = H*0.68;
    for(var gx=-10; gx<=10; gx++){ ctx.beginPath(); ctx.moveTo(W/2 + gx*20, hz); ctx.lineTo(W/2 + gx*160, H); ctx.stroke(); }
    for(var gy=0; gy<9; gy++){ var yy = hz + (H-hz)*Math.pow(gy/8, 1.8); ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W, yy); ctx.stroke(); }
  }
  if(th.confetti){
    var cols = ['#ffe066','#ffffff','#4dd0e1','#ff8a65','#b388ff','#69f0ae'];
    for(var c=0;c<140;c++){
      ctx.save(); ctx.translate(rnd()*W, rnd()*H*0.85); ctx.rotate(rnd()*Math.PI);
      ctx.fillStyle = cols[c % cols.length]; ctx.globalAlpha = 0.55 + rnd()*0.45;
      if(c%3===0){ ctx.beginPath(); ctx.arc(0,0,5+rnd()*5,0,Math.PI*2); ctx.fill(); } else ctx.fillRect(-7,-3,14+rnd()*8,6);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }
  var style = rnd();
  if(style < 0.45) drawCrowd(ctx, W, H, th, rnd);
  else if(style < 0.75) drawDancers(ctx, W, H, th, rnd);
  else drawDjBooth(ctx, W, H, th, rnd);
}
// Silhouettes of a dancing crowd along the bottom: rows from the back (small, lighter) to the front.
function drawCrowd(ctx, W, H, th, rnd){
  var rows = [{y:H*0.80, s:0.62, a:0.55}, {y:H*0.87, s:0.82, a:0.8}, {y:H*0.95, s:1.05, a:1}];
  rows.forEach(function(row){
    ctx.fillStyle = th.crowd; ctx.globalAlpha = row.a;
    var x = -30 + rnd()*30;
    while(x < W+40){
      var sc = row.s*(0.85 + rnd()*0.3), hy = row.y - 92*sc + (rnd()-0.5)*14*sc;
      // shoulders/body
      ctx.beginPath(); ctx.ellipse(x, hy + 92*sc, 46*sc, 60*sc, 0, Math.PI, 0); ctx.fill();
      ctx.fillRect(x-46*sc, hy+92*sc-1, 92*sc, H);
      // neck + head
      ctx.fillRect(x-9*sc, hy+18*sc, 18*sc, 30*sc);
      ctx.beginPath(); ctx.ellipse(x, hy, 21*sc, 26*sc, 0, 0, Math.PI*2); ctx.fill();
      // raised arms on some
      var r = rnd();
      if(r < 0.45){
        ctx.lineCap = 'round'; ctx.strokeStyle = th.crowd; ctx.lineWidth = 15*sc;
        var side = r < 0.2 ? [-1, 1] : [rnd() < 0.5 ? -1 : 1];
        side.forEach(function(sd){
          var ex = x + sd*(44 + rnd()*20)*sc, ey = hy - (40 + rnd()*40)*sc, hx = x + sd*(30 + rnd()*40)*sc, hy2 = hy - (95 + rnd()*45)*sc;
          ctx.beginPath(); ctx.moveTo(x + sd*36*sc, hy + 62*sc); ctx.quadraticCurveTo(ex, ey + 40*sc, hx, hy2); ctx.stroke();
          ctx.beginPath(); ctx.arc(hx, hy2, 9*sc, 0, Math.PI*2); ctx.fill();
          if(rnd() < 0.3){ // phone light
            ctx.save(); ctx.globalAlpha = 0.9; var pl = ctx.createRadialGradient(hx, hy2-6*sc, 0, hx, hy2-6*sc, 26*sc);
            pl.addColorStop(0, 'rgba(255,255,255,.95)'); pl.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = pl;
            ctx.beginPath(); ctx.arc(hx, hy2-6*sc, 26*sc, 0, Math.PI*2); ctx.fill(); ctx.restore(); ctx.fillStyle = th.crowd;
          }
        });
      }
      x += (62 + rnd()*44)*row.s;
    }
  });
  ctx.globalAlpha = 1;
  var fade = ctx.createLinearGradient(0, H*0.72, 0, H); fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(1, 'rgba(0,0,0,.55)');
  ctx.fillStyle = fade; ctx.fillRect(0, H*0.72, W, H*0.28);
}
// Full-body dancers in different poses on a lit floor.
function drawDancers(ctx, W, H, th, rnd){
  var floorY = H*0.97;
  var glow = ctx.createRadialGradient(W/2, floorY, 10, W/2, floorY, W*0.7);
  glow.addColorStop(0, th.beams[0]+'55'); glow.addColorStop(1, th.beams[0]+'00');
  ctx.fillStyle = glow; ctx.fillRect(0, H*0.6, W, H*0.4);
  var n = 5 + Math.floor(rnd()*3), slots = [];
  for(var i=0;i<n;i++) slots.push((i+0.5)/n*W + (rnd()-0.5)*60);
  slots.forEach(function(x, i){
    var sc = 0.85 + rnd()*0.45, back = i%2===0 ? 0 : 1;
    dancer(ctx, x, floorY - back*26, sc*(back?0.86:1), th.crowd, rnd, back ? 0.8 : 1);
  });
  var fade = ctx.createLinearGradient(0, H*0.85, 0, H); fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(1, 'rgba(0,0,0,.5)');
  ctx.fillStyle = fade; ctx.fillRect(0, H*0.85, W, H*0.15);
}
function dancer(ctx, x, footY, sc, col, rnd, alpha){
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = col; ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  var hip = {x:x, y:footY - 150*sc}, neck = {x:x + (rnd()-0.5)*24*sc, y:hip.y - 120*sc};
  // torso
  ctx.lineWidth = 46*sc; ctx.beginPath(); ctx.moveTo(hip.x, hip.y); ctx.lineTo(neck.x, neck.y + 18*sc); ctx.stroke();
  // head
  ctx.beginPath(); ctx.ellipse(neck.x + (rnd()-0.5)*10*sc, neck.y - 26*sc, 22*sc, 26*sc, 0, 0, Math.PI*2); ctx.fill();
  // legs
  ctx.lineWidth = 22*sc;
  var lk = {x:hip.x - (14 + rnd()*30)*sc, y:hip.y + 75*sc}, rk = {x:hip.x + (14 + rnd()*30)*sc, y:hip.y + 70*sc - rnd()*40*sc};
  ctx.beginPath(); ctx.moveTo(hip.x-8*sc, hip.y); ctx.lineTo(lk.x, lk.y); ctx.lineTo(lk.x - rnd()*25*sc, footY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hip.x+8*sc, hip.y); ctx.lineTo(rk.x, rk.y); ctx.lineTo(rk.x + rnd()*35*sc, footY - (rnd()<0.3 ? 40*sc : 0)); ctx.stroke();
  // arms: up, out or bent
  ctx.lineWidth = 16*sc;
  [-1, 1].forEach(function(sd){
    var sh = {x:neck.x + sd*20*sc, y:neck.y + 16*sc}, pose = rnd(), el, hd;
    if(pose < 0.5){ el = {x:sh.x + sd*(30+rnd()*20)*sc, y:sh.y - (40+rnd()*25)*sc}; hd = {x:el.x + sd*(rnd()*20-5)*sc, y:el.y - (55+rnd()*20)*sc}; }
    else if(pose < 0.8){ el = {x:sh.x + sd*55*sc, y:sh.y + 10*sc}; hd = {x:el.x + sd*55*sc, y:el.y - (rnd()*50)*sc}; }
    else { el = {x:sh.x + sd*35*sc, y:sh.y + 45*sc}; hd = {x:sh.x + sd*5*sc, y:sh.y + 20*sc}; }
    ctx.beginPath(); ctx.moveTo(sh.x, sh.y); ctx.lineTo(el.x, el.y); ctx.lineTo(hd.x, hd.y); ctx.stroke();
  });
  ctx.restore();
}
// A DJ behind the deck, with the front of the crowd below.
function drawDjBooth(ctx, W, H, th, rnd){
  var cx = W/2, topY = H*0.875;
  var halo = ctx.createRadialGradient(cx, topY - 60, 10, cx, topY - 60, 360);
  halo.addColorStop(0, th.beams[0]+'88'); halo.addColorStop(1, th.beams[0]+'00');
  ctx.fillStyle = halo; ctx.fillRect(0, topY - 420, W, 600);
  ctx.fillStyle = th.crowd; ctx.strokeStyle = th.crowd; ctx.lineCap = 'round';
  // DJ: head with headphones, shoulders, one hand up
  ctx.beginPath(); ctx.ellipse(cx, topY - 150, 34, 40, 0, 0, Math.PI*2); ctx.fill();
  ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(cx, topY - 152, 44, Math.PI*1.05, Math.PI*1.95); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(cx - 42, topY - 146, 12, 18, 0, 0, Math.PI*2); ctx.ellipse(cx + 42, topY - 146, 12, 18, 0, 0, Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx, topY - 30, 95, 95, 0, Math.PI, 0); ctx.fill(); ctx.fillRect(cx - 95, topY - 32, 190, 40);
  ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(cx + 70, topY - 70); ctx.quadraticCurveTo(cx + 140, topY - 150, cx + 120, topY - 250); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx + 120, topY - 255, 14, 0, Math.PI*2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(cx - 70, topY - 40); ctx.lineTo(cx - 120, topY + 5); ctx.stroke();
  // deck with glowing edge and two platters
  ctx.fillStyle = th.crowd; ctx.beginPath(); ctx.moveTo(cx - 300, topY); ctx.lineTo(cx + 300, topY); ctx.lineTo(cx + 340, topY + 120); ctx.lineTo(cx - 340, topY + 120); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = th.accent; ctx.lineWidth = 4; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.moveTo(cx - 300, topY); ctx.lineTo(cx + 300, topY); ctx.stroke();
  ctx.globalAlpha = 0.6; ctx.lineWidth = 3; [-180, 180].forEach(function(dx){ ctx.beginPath(); ctx.ellipse(cx + dx, topY + 14, 70, 12, 0, 0, Math.PI*2); ctx.stroke(); });
  ctx.globalAlpha = 1;
  // front of the crowd: heads and raised hands
  ctx.fillStyle = th.crowd; ctx.strokeStyle = th.crowd;
  var x = -20;
  while(x < W + 40){
    var sc = 0.9 + rnd()*0.35, hy = H - 60*sc + (rnd()-0.5)*20;
    ctx.beginPath(); ctx.ellipse(x, hy, 30*sc, 36*sc, 0, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x, hy + 90*sc, 70*sc, 70*sc, 0, Math.PI, 0); ctx.fill();
    if(rnd() < 0.5){ var sd = rnd()<0.5?-1:1; ctx.lineWidth = 18*sc;
      ctx.beginPath(); ctx.moveTo(x + sd*40*sc, hy + 40*sc); ctx.lineTo(x + sd*(55+rnd()*30)*sc, hy - (90+rnd()*60)*sc); ctx.stroke(); }
    x += (80 + rnd()*40);
  }
}
// The user's own photo, cropped to fill the poster and darkened top and bottom so the text reads.
function drawPhotoBg(ctx, W, H, img){
  var r = Math.max(W/img.width, H/img.height), w = img.width*r, h = img.height*r;
  ctx.drawImage(img, (W-w)/2, (H-h)/2, w, h);
  var g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, 'rgba(0,0,0,.62)'); g.addColorStop(0.42, 'rgba(0,0,0,.32)'); g.addColorStop(0.7, 'rgba(0,0,0,.35)'); g.addColorStop(1, 'rgba(0,0,0,.72)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function fitFont(ctx, text, weight, family, maxW, start, min){
  var sz = start;
  do { ctx.font = weight+' '+sz+'px '+family; if(ctx.measureText(text).width <= maxW) break; sz -= 4; } while(sz > min);
  return sz;
}
function wrapLines(ctx, text, maxW){
  var words = String(text||'').split(/\s+/), lines = [], cur = '';
  words.forEach(function(w){ var t = cur ? cur+' '+w : w; if(ctx.measureText(t).width > maxW && cur){ lines.push(cur); cur = w; } else cur = t; });
  if(cur) lines.push(cur); return lines;
}
function drawPoster(canvas, b, themeIdx, seed, photo){
  var W = 1080, H = 1350, ctx = canvas.getContext('2d'); canvas.width = W; canvas.height = H;
  var th = POSTER_THEMES[themeIdx % POSTER_THEMES.length], rnd = rngFrom(seed);
  if(photo) drawPhotoBg(ctx, W, H, photo); else drawPosterBg(ctx, W, H, th, rnd);
  // soft dark scrim behind the title so it stays readable on bright backgrounds
  var scrim = ctx.createLinearGradient(0, 0, 0, 470); scrim.addColorStop(0, 'rgba(0,0,0,.5)'); scrim.addColorStop(0.7, 'rgba(0,0,0,.28)'); scrim.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = scrim; ctx.fillRect(0, 0, W, 470);
  var SORA = "'Sora', 'Inter', sans-serif", INTER = "'Inter', sans-serif";
  ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 18;
  // headline
  ctx.fillStyle = th.accent; ctx.font = '700 38px '+INTER;
  var hl = posterHeadline(b.eventType); if(ctx.letterSpacing!==undefined) ctx.letterSpacing = '10px';
  ctx.fillText(hl, W/2, 170); if(ctx.letterSpacing!==undefined) ctx.letterSpacing = '0px';
  // client name
  var name = String(b.name||'').trim() || 'Our guest';
  ctx.fillStyle = '#ffffff'; var ns = fitFont(ctx, name, '800', SORA, W-140, 124, 56);
  ctx.fillText(name, W/2, 315);
  // event type
  ctx.fillStyle = th.accent; fitFont(ctx, b.eventType||'Celebration', '700', SORA, W-200, 66, 36);
  ctx.fillText(b.eventType || 'Celebration', W/2, 315 + Math.max(84, ns*0.75));
  // info panel
  var py = 480, pw = W-160, px = 80;
  var lines = [];
  lines.push(['DATE', longDate(b.eventDate)]);
  if(slotText(b.startSlot,b.startTime)) lines.push(['STARTS', slotText(b.startSlot,b.startTime)]);
  if(b.partyHall) lines.push(['PARTY HALL', b.partyHall]);
  var place = [b.location, b.area].filter(function(x){ return x && String(x).trim(); }).join(', ');
  if(place) lines.push(['VENUE', place]);
  ctx.shadowBlur = 0; ctx.font = '600 40px '+INTER;
  var blocks = lines.map(function(l){ return {k:l[0], v: wrapLines(ctx, l[1], pw-80).slice(0,2)}; });
  var ph = 50 + blocks.reduce(function(s2, bl){ return s2 + 38 + bl.v.length*50 + 22; }, 0);
  ctx.fillStyle = 'rgba(0,0,0,.46)'; ctx.strokeStyle = 'rgba(255,255,255,.28)'; ctx.lineWidth = 2;
  ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(px, py, pw, ph, 34); else ctx.rect(px, py, pw, ph); ctx.fill(); ctx.stroke();
  var y = py + 60;
  blocks.forEach(function(bl){
    ctx.fillStyle = th.accent; ctx.font = '700 24px '+INTER; if(ctx.letterSpacing!==undefined) ctx.letterSpacing = '6px';
    ctx.fillText(bl.k, W/2, y); if(ctx.letterSpacing!==undefined) ctx.letterSpacing = '0px';
    ctx.fillStyle = '#ffffff'; ctx.font = '600 40px '+INTER;
    bl.v.forEach(function(t, i){ ctx.fillText(t, W/2, y + 50 + i*50); });
    y += 38 + bl.v.length*50 + 22;
  });
  // footer
  var biz = bizName(), bph = DB.settings.businessPhone || '';
  ctx.shadowColor = 'rgba(0,0,0,.7)'; ctx.shadowBlur = 14;
  ctx.fillStyle = '#ffffff'; ctx.font = '700 34px '+SORA; ctx.fillText(biz, W/2, H-78);
  drawPosterContacts(ctx, W, H-38, INTER);
  ctx.shadowBlur = 0;
}

/* ---- Poster footer: each contact with its icon in front (WhatsApp / phone / Instagram). Drawn in code,
   so they stay sharp at any size. Text is 28px (was 26). ---- */
function posterIcon(ctx, kind, x, cy, s){
  // x = left edge, cy = vertical centre, s = size (px)
  var r = s/2, cx = x + r;
  ctx.save(); ctx.shadowBlur = 0;
  if(kind==='whatsapp'){
    ctx.fillStyle = '#25D366';
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx - r*0.62, cy + r*0.55); ctx.lineTo(cx - r*0.92, cy + r*0.98); ctx.lineTo(cx - r*0.28, cy + r*0.86); ctx.closePath(); ctx.fill(); // speech tail
    ctx.fillStyle = '#ffffff'; drawHandset(ctx, cx, cy, r*0.95);
  } else if(kind==='phone'){
    ctx.fillStyle = 'rgba(255,255,255,.95)';
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#5B3AA6'; drawHandset(ctx, cx, cy, r*0.95);
  } else if(kind==='instagram'){
    var g = ctx.createLinearGradient(x, cy + r, x + s, cy - r);
    g.addColorStop(0, '#feda75'); g.addColorStop(0.3, '#fa7e1e'); g.addColorStop(0.6, '#d62976'); g.addColorStop(0.85, '#962fbf'); g.addColorStop(1, '#4f5bd5');
    ctx.fillStyle = g; ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(x, cy - r, s, s, s*0.28); else ctx.rect(x, cy - r, s, s); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = s*0.085;
    ctx.beginPath(); if(ctx.roundRect) ctx.roundRect(x + s*0.2, cy - r*0.6, s*0.6, s*0.6, s*0.17); else ctx.rect(x + s*0.2, cy - r*0.6, s*0.6, s*0.6); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, s*0.14, 0, Math.PI*2); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(x + s*0.66, cy - r*0.33, s*0.045, 0, Math.PI*2); ctx.fill();
  }
  ctx.restore();
}
function drawHandset(ctx, cx, cy, r){
  // a classic phone receiver, tilted
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(-Math.PI/4); var u = r/10;
  ctx.beginPath();
  if(ctx.roundRect){
    ctx.roundRect(-5.2*u, -2.2*u, 3.4*u, 4.4*u, 1.2*u);   // ear piece
    ctx.roundRect(1.8*u, -2.2*u, 3.4*u, 4.4*u, 1.2*u);    // mouth piece
  } else { ctx.rect(-5.2*u, -2.2*u, 3.4*u, 4.4*u); ctx.rect(1.8*u, -2.2*u, 3.4*u, 4.4*u); }
  ctx.fill();
  ctx.lineWidth = 2.2*u; ctx.strokeStyle = ctx.fillStyle; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, 2.4*u, 4.6*u, Math.PI*1.12, Math.PI*1.88); ctx.stroke();
  ctx.restore();
}
function drawPosterContacts(ctx, W, baseY, INTER){
  var cts = bizContacts(), get = function(label){ var c = cts.find(function(x){ return x.label===label; }); return c ? c.value : ''; };
  var items = [];
  var both = get('Phone & WhatsApp'), ph = get('Phone'), wa = get('WhatsApp'), ig = get('Instagram');
  if(both) items.push({icons:['whatsapp','phone'], text:both});
  else { if(wa) items.push({icons:['whatsapp'], text:wa}); if(ph) items.push({icons:['phone'], text:ph}); }
  if(ig) items.push({icons:['instagram'], text:ig});
  var FS = 28, IS = 32, GAP = 8, SEP = 34;
  ctx.font = '500 '+FS+'px '+INTER; ctx.textAlign = 'left';
  if(!items.length){ ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,.88)'; ctx.fillText('Sound · Lights · DJ', W/2, baseY); return; }
  var widthOf = function(it){ return it.icons.length*(IS+GAP) + ctx.measureText(it.text).width; };
  var total = items.reduce(function(sum, it){ return sum + widthOf(it); }, 0) + SEP*(items.length-1);
  if(total > W - 60 && items.length > 1){ FS = 25; IS = 29; ctx.font = '500 '+FS+'px '+INTER; total = items.reduce(function(sum, it){ return sum + widthOf(it); }, 0) + SEP*(items.length-1); }
  var x = (W - total)/2, cy = baseY - FS*0.36;
  items.forEach(function(it, i){
    it.icons.forEach(function(k){ posterIcon(ctx, k, x, cy, IS); x += IS + GAP; });
    ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.fillText(it.text, x, baseY); x += ctx.measureText(it.text).width;
    if(i < items.length-1){ ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.fillText('·', x + SEP/2 - 4, baseY); x += SEP; }
  });
  ctx.textAlign = 'center';
}
function openTeaserPoster(id, keep){
  var b = DB.bookings.find(function(x){ return x.id===id; }); if(!b) return;
  var state = keep || {theme: Math.floor(Math.random()*POSTER_THEMES.length), seed: Math.floor(Math.random()*1e9)+1};
  var body = '<canvas id="posterCanvas" class="poster-canvas" role="img" aria-label="Teaser poster for '+esc(b.name)+'"></canvas>' +
    '<input type="file" accept="image/*" id="pPhoto" hidden>' +
    '<div class="btnrow" style="margin-top:12px;"><button class="btn ghost" id="pNew">New background</button><button class="btn ghost" id="pPick">'+(state.photo?'Another photo':'Use a photo')+'</button></div>' +
    '<button class="btn ghost" id="pVideo" style="width:100%;margin-top:8px;">🎬 Make a WhatsApp status video (music + effects)</button>' +
    '<div class="hint" style="margin-top:10px;"><b>New background</b> draws a different party scene; <b>Use a photo</b> puts one from your gallery behind the text (it stays on this phone and isn\'t uploaded). Download it, share it, or take a screenshot to forward to the client.</div>';
  var foot = '<button class="btn primary" id="pSave">Download</button>' +
    (navigator.share ? '<button class="btn ghost" id="pShare">Share…</button>' : '');
  openSheet('Teaser poster', body, foot);
  var cv = document.getElementById('posterCanvas');
  function draw(){ drawPoster(cv, b, state.theme, state.seed, state.photo); }
  var fontsReady = (document.fonts && document.fonts.load) ? Promise.all([document.fonts.load("800 60px 'Sora'"), document.fonts.load("700 30px 'Inter'"), document.fonts.load("600 30px 'Inter'")]).catch(function(){}) : Promise.resolve();
  draw(); fontsReady.then(draw);
  var fname = 'Teaser_'+String(b.name||'client').replace(/[^\w]+/g,'_')+'_'+(b.eventDate||'')+'.png';
  var picker = document.getElementById('pPhoto');
  document.getElementById('pPick').onclick = function(){ picker.value = ''; picker.click(); };
  picker.onchange = function(){
    var f = picker.files && picker.files[0]; if(!f) return;
    var url = URL.createObjectURL(f), img = new Image();
    img.onload = function(){ state.photo = img; draw(); document.getElementById('pPick').textContent = 'Another photo'; };
    img.onerror = function(){ toast('That file couldn\'t be opened as a picture'); };
    img.src = url;
  };
  document.getElementById('pVideo').onclick = function(){
    fontsReady.then(function(){ draw(); openStatusVideo(id, cv, function(){ openTeaserPoster(id, state); }); });
  };
  document.getElementById('pNew').onclick = function(){ state.photo = null; document.getElementById('pPick').textContent = 'Use a photo'; state.theme = (state.theme + 1 + Math.floor(Math.random()*(POSTER_THEMES.length-1))) % POSTER_THEMES.length; state.seed = Math.floor(Math.random()*1e9)+1; draw(); };
  document.getElementById('pSave').onclick = function(){
    cv.toBlob(function(blob){ var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fname; document.body.appendChild(a); a.click();
      setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 1500); toast('Poster downloaded'); }, 'image/png');
  };
  var sh = document.getElementById('pShare');
  if(sh) sh.onclick = function(){
    cv.toBlob(function(blob){
      var file = new File([blob], fname, {type:'image/png'});
      if(navigator.canShare && navigator.canShare({files:[file]})) navigator.share({files:[file], title: b.eventType+' – '+b.name}).catch(function(){});
      else { toast('Sharing images isn\'t supported here — use Download'); }
    }, 'image/png');
  };
}

/* ================================ STATUS VIDEO ================================
   Turns the teaser poster into a portrait (9:16) video for WhatsApp Status: the user picks a song
   from the phone (optional), a length and some effects, previews it, then we record the animated
   canvas plus the music with MediaRecorder. MP4 where the browser can make it (iPhone Safari,
   recent Chrome); otherwise WebM with a warning. Nothing is uploaded — it all happens on the phone. */
var SV_W = 720, SV_H = 1280, SV_FPS = 30;
var SV_LENGTHS = [15, 30, 60, 90];
var SV_EFFECTS = [
  {k:'dissolve', l:'✨ Dissolve in/out'}, {k:'zoom', l:'🔍 Slow zoom'}, {k:'ripple', l:'🌊 Water ripple'},
  {k:'snow', l:'❄️ Snowfall'}, {k:'confetti', l:'🎊 Confetti'}, {k:'sparkle', l:'⭐ Sparkles'},
  {k:'fireworks', l:'🎆 Fireworks'}, {k:'disco', l:'🪩 Disco lights'}, {k:'sweep', l:'💡 Light sweep'},
  {k:'bubbles', l:'🫧 Bubbles'}, {k:'hearts', l:'💖 Hearts'}, {k:'petals', l:'🌸 Petals'},
  {k:'rain', l:'🌧️ Rain'}, {k:'beat', l:'🔊 Beat bounce'}, {k:'glitch', l:'📺 Glitch'}
];
function svMime(){
  if(typeof MediaRecorder==='undefined') return null;
  // H.264 + AAC in MP4 first: that's what WhatsApp and iPhones play everywhere.
  var c = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1.4D401F,mp4a.40.2', 'video/mp4;codecs=avc1.640028,mp4a.40.2',
    'video/mp4;codecs=avc3.42E01E,mp4a.40.2', 'video/mp4;codecs=avc1,mp4a', 'video/mp4;codecs=avc1', 'video/mp4',
    'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
  for(var i=0;i<c.length;i++){ try{ if(MediaRecorder.isTypeSupported(c[i])) return c[i]; }catch(e){} }
  return '';
}
function svCanRecord(){ var cv = document.createElement('canvas'); return !!(cv.captureStream && svMime()!==null); }
function fmtSec(s){ s = Math.max(0, Math.floor(s||0)); return Math.floor(s/60)+':'+('0'+(s%60)).slice(-2); }

// Background for the top/bottom bands: the poster blurred by scaling it down and back up (works everywhere).
function svMakeBackdrop(poster){
  var tiny = document.createElement('canvas'); tiny.width = 27; tiny.height = 48;
  var t = tiny.getContext('2d'), r = Math.max(27/poster.width, 48/poster.height);
  t.drawImage(poster, (27-poster.width*r)/2, (48-poster.height*r)/2, poster.width*r, poster.height*r);
  var bd = document.createElement('canvas'); bd.width = SV_W; bd.height = SV_H;
  var c = bd.getContext('2d'); c.imageSmoothingEnabled = true; c.drawImage(tiny, 0, 0, SV_W, SV_H);
  c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(0, 0, SV_W, SV_H);
  return bd;
}

// Particles for each effect, made once from a seed so the preview and the video match.
function svMakeScene(effects, seed){
  var rnd = rngFrom(seed), on = {}; effects.forEach(function(k){ on[k] = true; });
  var mk = function(n, f){ var a = []; for(var i=0;i<n;i++) a.push(f(i)); return a; };
  var COLORS = ['#ff3ea5','#ffd23f','#29d3ff','#7c5cff','#39ff14','#ff7a18','#ffffff'];
  var sc = {on:on, rnd:rnd, seed:seed};
  if(on.snow) sc.snow = mk(150, function(){ return {x:rnd()*SV_W, y:rnd()*SV_H, r:1.5+rnd()*4, v:40+rnd()*90, ph:rnd()*6.28, d:10+rnd()*25}; });
  if(on.confetti) sc.confetti = mk(130, function(){ return {x:rnd()*SV_W, y:rnd()*SV_H, w:8+rnd()*10, h:4+rnd()*6, v:90+rnd()*140, rot:rnd()*6.28, vr:(rnd()-.5)*8, c:COLORS[Math.floor(rnd()*COLORS.length)], ph:rnd()*6.28}; });
  if(on.sparkle) sc.sparkle = mk(55, function(){ return {x:rnd()*SV_W, y:rnd()*SV_H, s:6+rnd()*14, sp:1.5+rnd()*3, ph:rnd()*6.28}; });
  if(on.bubbles) sc.bubbles = mk(45, function(){ return {x:rnd()*SV_W, y:rnd()*SV_H, r:6+rnd()*22, v:40+rnd()*70, ph:rnd()*6.28}; });
  if(on.hearts) sc.hearts = mk(34, function(){ return {x:rnd()*SV_W, y:rnd()*SV_H, s:12+rnd()*22, v:50+rnd()*80, ph:rnd()*6.28, c:['#ff4d8d','#ff2e63','#ff8fb1','#ffffff'][Math.floor(rnd()*4)]}; });
  if(on.petals) sc.petals = mk(60, function(){ return {x:rnd()*SV_W, y:rnd()*SV_H, s:7+rnd()*9, v:50+rnd()*70, rot:rnd()*6.28, vr:(rnd()-.5)*3, ph:rnd()*6.28, c:['#ffb7c5','#ff8fab','#ffd1dc','#f48fb1'][Math.floor(rnd()*4)]}; });
  if(on.rain) sc.rain = mk(170, function(){ return {x:rnd()*SV_W*1.2, y:rnd()*SV_H, l:18+rnd()*26, v:700+rnd()*500}; });
  if(on.fireworks) sc.fw = mk(24, function(i){ return {t:0.6 + i*1.25 + rnd()*0.4, x:80+rnd()*(SV_W-160), y:140+rnd()*520, c:COLORS[Math.floor(rnd()*COLORS.length)], n:46, sp:180+rnd()*140}; });
  if(on.dissolve) sc.cells = mk(12*16, function(){ return rnd(); });
  if(on.glitch) sc.glitch = mk(40, function(){ return {t:rnd(), y:rnd(), h:0.02+rnd()*0.06, dx:(rnd()-.5)*60}; });
  return sc;
}

// Draws one frame at time t (s) of a video D seconds long. level = music loudness 0..1 (beat bounce).
function svDrawFrame(ctx, poster, backdrop, sc, t, D, level){
  var on = sc.on, W = SV_W, H = SV_H;
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  ctx.drawImage(backdrop, 0, 0);
  // poster placement (4:5 poster across the full width, centred)
  var pw = W, ph = W*poster.height/poster.width, px = 0, py = (H-ph)/2;
  var scale = 1;
  if(on.zoom) scale *= 1 + 0.07*(t/D);
  if(on.beat) scale *= 1 + 0.035*level;
  var dw = pw*scale, dh = ph*scale, dx = px - (dw-pw)/2, dy = py - (dh-ph)/2;
  if(on.zoom){ dx += Math.sin(t*0.35)*8; dy += Math.cos(t*0.3)*6; }

  // disco spots behind/over the poster
  if(on.disco){
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ['rgba(255,62,165,.20)','rgba(41,211,255,.20)','rgba(255,210,63,.18)'].forEach(function(c, i){
      var a = t*(0.6+i*0.25) + i*2.1, ox = W*(0.2+0.3*i), oy = -40;
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(ox, oy);
      ctx.lineTo(ox + Math.cos(a+1.35)*H*1.3 - 160, oy + Math.sin(a*0.5+1.4)*H*0.2 + H*1.2);
      ctx.lineTo(ox + Math.cos(a+1.35)*H*1.3 + 160, oy + Math.sin(a*0.5+1.4)*H*0.2 + H*1.2); ctx.closePath(); ctx.fill();
    });
    ctx.restore();
  }

  // dissolve: blocks appear at the start and vanish at the end
  var inP = on.dissolve ? Math.min(1, t/1.8) : 1, outP = on.dissolve ? Math.min(1, Math.max(0, (D - t)/1.4)) : 1, vis = Math.min(inP, outP);
  var drawPoster = function(){
    if(on.ripple){
      var SL = 4, amp = 7, k = poster.height/dh;   // k: poster pixels per screen pixel, vertically
      for(var y=0; y<dh; y+=SL){
        var off = Math.sin(y/38 + t*3.2)*amp + Math.sin(y/97 - t*1.7)*amp*0.6;
        ctx.drawImage(poster, 0, y*k, poster.width, SL*k, dx+off, dy+y, dw, SL+0.6);
      }
    } else ctx.drawImage(poster, dx, dy, dw, dh);
  };
  if(vis >= 1) drawPoster();
  else if(vis > 0){
    var cols = 12, rows = 16, cw = dw/cols, chh = dh/rows;
    ctx.save(); ctx.beginPath();
    for(var i=0;i<cols*rows;i++){ if(sc.cells[i] < vis){ var cx = i%cols, cy = Math.floor(i/cols); ctx.rect(dx+cx*cw, dy+cy*chh, cw+0.5, chh+0.5); } }
    ctx.clip(); drawPoster(); ctx.restore();
    // a sparkle edge where blocks are arriving
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,255,255,.35)';
    for(var j=0;j<cols*rows;j++){ var d = vis - sc.cells[j]; if(d > 0 && d < 0.06){ ctx.fillRect(dx+(j%cols)*cw, dy+Math.floor(j/cols)*chh, cw, chh); } }
    ctx.restore();
  }

  // glitch: a few frames with sliced, colour-shifted strips
  if(on.glitch && vis > 0.9){
    var gt = (t % 3.2)/3.2;
    sc.glitch.forEach(function(g){
      if(Math.abs(gt - g.t) < 0.012){
        var gy = dy + g.y*dh, gh = g.h*dh;
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55;
        ctx.drawImage(poster, 0, g.y*poster.height, poster.width, g.h*poster.height, dx + g.dx, gy, dw, gh);
        ctx.fillStyle = 'rgba(255,0,90,.18)'; ctx.fillRect(dx, gy, dw, gh);
        ctx.restore();
      }
    });
  }

  // light sweep across the poster every 3.5 s
  if(on.sweep && vis > 0.9){
    var p = (t % 3.5)/3.5, bx = -W*0.6 + p*W*2.2;
    ctx.save(); ctx.beginPath(); ctx.rect(dx, dy, dw, dh); ctx.clip(); ctx.globalCompositeOperation = 'lighter';
    var g2 = ctx.createLinearGradient(bx, 0, bx+220, 120);
    g2.addColorStop(0, 'rgba(255,255,255,0)'); g2.addColorStop(0.5, 'rgba(255,255,255,.28)'); g2.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g2; ctx.translate(0, 0); ctx.fillRect(0, 0, W, H); ctx.restore();
  }
  if(on.beat && level > 0.55){ ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,255,255,'+((level-0.55)*0.25)+')'; ctx.fillRect(0, 0, W, H); ctx.restore(); }

  // particles
  var wrapY = function(y){ return ((y % (H+60)) + (H+60)) % (H+60) - 30; };
  if(sc.snow){ ctx.fillStyle = 'rgba(255,255,255,.9)'; sc.snow.forEach(function(f){ var y = wrapY(f.y + f.v*t), x = f.x + Math.sin(t*1.2 + f.ph)*f.d; ctx.globalAlpha = 0.55 + 0.45*Math.sin(f.ph); ctx.beginPath(); ctx.arc(x, y, f.r, 0, 6.283); ctx.fill(); }); ctx.globalAlpha = 1; }
  if(sc.rain){ ctx.strokeStyle = 'rgba(190,220,255,.55)'; ctx.lineWidth = 2; ctx.beginPath(); sc.rain.forEach(function(r){ var y = wrapY(r.y + r.v*t), x = r.x - (r.v*t*0.18) % (W*1.2); if(x < -40) x += W*1.2; ctx.moveTo(x, y); ctx.lineTo(x - r.l*0.18, y + r.l); }); ctx.stroke(); }
  if(sc.confetti){ sc.confetti.forEach(function(c){ var y = wrapY(c.y + c.v*t), x = c.x + Math.sin(t*2 + c.ph)*22; ctx.save(); ctx.translate(x, y); ctx.rotate(c.rot + c.vr*t); ctx.scale(1, Math.abs(Math.cos(t*3 + c.ph))); ctx.fillStyle = c.c; ctx.fillRect(-c.w/2, -c.h/2, c.w, c.h); ctx.restore(); }); }
  if(sc.petals){ sc.petals.forEach(function(c){ var y = wrapY(c.y + c.v*t), x = c.x + Math.sin(t*1.1 + c.ph)*40; ctx.save(); ctx.translate(x, y); ctx.rotate(c.rot + c.vr*t); ctx.fillStyle = c.c; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.ellipse(0, 0, c.s, c.s*0.55, 0, 0, 6.283); ctx.fill(); ctx.restore(); }); }
  if(sc.bubbles){ ctx.lineWidth = 2; sc.bubbles.forEach(function(b){ var y = wrapY(b.y - b.v*t), x = b.x + Math.sin(t*1.4 + b.ph)*16; ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.fillStyle = 'rgba(160,220,255,.10)'; ctx.beginPath(); ctx.arc(x, y, b.r, 0, 6.283); ctx.fill(); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.arc(x - b.r*0.35, y - b.r*0.35, b.r*0.18, 0, 6.283); ctx.fill(); }); }
  if(sc.hearts){ sc.hearts.forEach(function(h){ var y = wrapY(h.y - h.v*t), x = h.x + Math.sin(t*1.3 + h.ph)*24, s = h.s; ctx.save(); ctx.translate(x, y); ctx.globalAlpha = 0.85; ctx.fillStyle = h.c; ctx.beginPath(); ctx.moveTo(0, s*0.3); ctx.bezierCurveTo(-s, -s*0.4, -s*0.5, -s*1.1, 0, -s*0.5); ctx.bezierCurveTo(s*0.5, -s*1.1, s, -s*0.4, 0, s*0.3); ctx.fill(); ctx.restore(); }); }
  if(sc.sparkle){ ctx.save(); ctx.globalCompositeOperation = 'lighter'; sc.sparkle.forEach(function(s){ var a = Math.max(0, Math.sin(t*s.sp + s.ph)); if(a < 0.05) return; var r = s.s*a; ctx.fillStyle = 'rgba(255,245,200,'+a+')'; ctx.beginPath(); ctx.moveTo(s.x, s.y - r); ctx.lineTo(s.x + r*0.22, s.y - r*0.22); ctx.lineTo(s.x + r, s.y); ctx.lineTo(s.x + r*0.22, s.y + r*0.22); ctx.lineTo(s.x, s.y + r); ctx.lineTo(s.x - r*0.22, s.y + r*0.22); ctx.lineTo(s.x - r, s.y); ctx.lineTo(s.x - r*0.22, s.y - r*0.22); ctx.closePath(); ctx.fill(); }); ctx.restore(); }
  if(sc.fw){
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    sc.fw.forEach(function(f){
      var lt = ((t - f.t) % (sc.fw.length*1.25)); if(lt < 0 || lt > 1.6) return;
      var fade = 1 - lt/1.6; ctx.fillStyle = f.c; ctx.globalAlpha = fade;
      for(var i=0;i<f.n;i++){ var a = i/f.n*6.283, r = f.sp*lt*(0.85 + 0.15*Math.sin(i*7)); ctx.beginPath(); ctx.arc(f.x + Math.cos(a)*r, f.y + Math.sin(a)*r + 60*lt*lt, 3.2*fade + 0.8, 0, 6.283); ctx.fill(); }
    });
    ctx.restore(); ctx.globalAlpha = 1;
  }
  ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
}

var SV = null; // the open status-video screen (audio, loops)
function svStop(){
  if(!SV) return;
  SV.running = false; cancelAnimationFrame(SV.raf);
  if(SV.src){ try{ SV.src.stop(); }catch(e){} SV.src = null; }
  if(SV.rec && SV.rec.state !== 'inactive'){ try{ SV.rec.stop(); }catch(e){} }
}
function openStatusVideo(bookingId, posterCanvas, back){
  var b = DB.bookings.find(function(x){ return x.id===bookingId; }); if(!b) return;
  svStop();
  // snapshot the poster as it looks now (background, photo and all)
  var poster = document.createElement('canvas'); poster.width = posterCanvas.width; poster.height = posterCanvas.height;
  poster.getContext('2d').drawImage(posterCanvas, 0, 0);
  var pick = SV_EFFECTS.map(function(e){ return e.k; });
  var shuffle = function(){ var a = pick.slice().sort(function(){ return Math.random()-0.5; }); return ['dissolve'].concat(a.filter(function(k){ return k!=='dissolve'; }).slice(0, 3)); };
  SV = {bookingId:bookingId, poster:poster, backdrop:svMakeBackdrop(poster), effects:['dissolve','zoom','confetti','sweep'], len:30,
    seed:Math.floor(Math.random()*1e9)+1, buffer:null, songName:'', start:0, actx:null, running:false, raf:0, blob:null};
  SV.scene = svMakeScene(SV.effects, SV.seed);
  var canRec = svCanRecord();
  var body =
    '<button class="btn ghost sm" id="svBack" style="margin-bottom:10px;">‹ Back to the poster</button>' +
    '<canvas id="svCanvas" class="sv-canvas" width="'+SV_W+'" height="'+SV_H+'"></canvas>' +
    '<div class="btnrow" style="margin-top:10px;"><button class="btn ghost" id="svPlay">▶ Preview</button><button class="btn ghost" id="svShuffle">🎲 Surprise me</button></div>' +
    '<div class="field" style="margin-top:14px;"><label>Music</label>' +
      '<input type="file" accept="audio/*,.mp3,.m4a,.aac,.wav" id="svSong" hidden>' +
      '<button class="btn ghost" id="svSongBtn" style="width:100%;">🎵 Choose a song from this phone</button>' +
      '<div id="svSongInfo" class="hint" style="margin-top:6px;">Optional. Songs you\'ve downloaded or saved in Files work; streaming apps (Spotify, Apple Music) don\'t allow it.</div>' +
      '<div id="svStartWrap" style="display:none;margin-top:8px;"><label style="display:flex;justify-content:space-between;">Start the song at <b id="svStartLbl">0:00</b></label><input type="range" id="svStart" min="0" max="0" step="1" value="0" style="width:100%;"></div>' +
    '</div>' +
    '<div class="field"><label>Length</label>' + chips('svLen', SV_LENGTHS.map(function(x){ return x+' sec'; }), SV.len+' sec') +
      '<div class="hint">WhatsApp Status takes videos up to 90 seconds.</div></div>' +
    '<div class="field"><label>Effects <span style="opacity:.6;text-transform:none;">— pick as many as you like</span></label><div class="chipwrap" id="svFx">' +
      SV_EFFECTS.map(function(e){ return '<button type="button" class="chip'+(SV.effects.indexOf(e.k)>-1?' sel':'')+'" data-val="'+e.k+'">'+e.l+'</button>'; }).join('') + '</div></div>' +
    '<div id="svOut"></div>' +
    (canRec ? '' : '<div class="hint" style="color:var(--bad);">This browser can\'t record video. Try Safari on iPhone or Chrome on Android.</div>');
  var foot = '<button class="btn primary" id="svMake"'+(canRec?'':' disabled')+'>🎬 Create video</button>';
  openSheet('Status video', body, foot);
  var cv = document.getElementById('svCanvas'), ctx = cv.getContext('2d');
  var still = function(t){ svDrawFrame(ctx, SV.poster, SV.backdrop, SV.scene, t, SV.len, 0); };
  still(2.2);
  var stopPreview = function(){ if(!SV) return; SV.running = false; cancelAnimationFrame(SV.raf); if(SV.src){ try{ SV.src.stop(); }catch(e){} SV.src = null; } document.getElementById('svPlay').textContent = '▶ Preview'; };
  var getCtx = function(){
    if(!SV.actx){ var AC = window.AudioContext || window.webkitAudioContext; if(!AC) return null; SV.actx = new AC(); SV.analyser = SV.actx.createAnalyser(); SV.analyser.fftSize = 256; SV.levels = new Uint8Array(SV.analyser.frequencyBinCount); }
    if(SV.actx.state==='suspended') SV.actx.resume();
    return SV.actx;
  };
  var level = function(t){
    if(SV.src && SV.analyser){ SV.analyser.getByteFrequencyData(SV.levels); var s = 0; for(var i=1;i<14;i++) s += SV.levels[i]; return Math.min(1, s/(13*200)); }
    var beat = (t*2) % 1; return Math.max(0, 1 - beat*4); // no music: a steady 120 bpm pulse
  };
  // plays the chosen part of the song into the speakers (and into `extraDest` while recording)
  var startSong = function(extraDest){
    if(!SV.buffer) return null;
    var ac = getCtx(); if(!ac) return null;
    var src = ac.createBufferSource(); src.buffer = SV.buffer;
    var gain = ac.createGain(); var now = ac.currentTime;
    gain.gain.setValueAtTime(0, now); gain.gain.linearRampToValueAtTime(1, now + 0.6);
    gain.gain.setValueAtTime(1, now + Math.max(0.7, SV.len - 1.8)); gain.gain.linearRampToValueAtTime(0, now + SV.len);
    src.connect(gain); gain.connect(SV.analyser); gain.connect(ac.destination); if(extraDest) gain.connect(extraDest);
    src.start(0, Math.min(SV.start, Math.max(0, SV.buffer.duration - 1)), SV.len + 0.2);
    SV.src = src; return src;
  };
  var loop = function(onDone){
    var t0 = performance.now();
    var step = function(){
      if(!SV || !SV.running || !document.body.contains(cv)){ if(SV) SV.running = false; return; }
      var t = (performance.now() - t0)/1000;
      if(t >= SV.len){ svDrawFrame(ctx, SV.poster, SV.backdrop, SV.scene, SV.len, SV.len, 0); SV.running = false; if(onDone) onDone(); return; }
      svDrawFrame(ctx, SV.poster, SV.backdrop, SV.scene, t, SV.len, level(t));
      var bar = document.getElementById('svProg'); if(bar) bar.style.width = (t/SV.len*100)+'%';
      SV.raf = requestAnimationFrame(step);
    };
    SV.running = true; SV.raf = requestAnimationFrame(step);
  };
  var refresh = function(){ SV.scene = svMakeScene(SV.effects, SV.seed); if(!SV.running) still(2.2); };

  document.getElementById('svBack').onclick = function(){ svStop(); back(); };
  document.getElementById('svPlay').onclick = function(){
    if(SV.running){ stopPreview(); return; }
    getCtx(); startSong(null); this.textContent = '⏸ Stop'; loop(function(){ stopPreview(); });
  };
  wireChips('svLen', false, function(v){ SV.len = parseInt(v,10) || 30; syncStart(); });
  wireChips('svFx', true, function(vals){ SV.effects = vals; refresh(); });
  document.getElementById('svShuffle').onclick = function(){
    SV.effects = shuffle(); SV.seed = Math.floor(Math.random()*1e9)+1;
    document.querySelectorAll('#svFx .chip').forEach(function(c){ c.classList.toggle('sel', SV.effects.indexOf(c.dataset.val)>-1); });
    refresh(); toast('Effects: '+SV.effects.map(function(k){ return SV_EFFECTS.find(function(e){ return e.k===k; }).l.replace(/^\S+\s/,''); }).join(', '));
  };
  var songIn = document.getElementById('svSong');
  document.getElementById('svSongBtn').onclick = function(){ getCtx(); songIn.value = ''; songIn.click(); };
  var syncStart = function(){
    var r = document.getElementById('svStart'); if(!SV.buffer) return;
    var max = Math.max(0, Math.floor(SV.buffer.duration - SV.len)); r.max = String(max);
    if(SV.start > max){ SV.start = max; r.value = String(max); }
    document.getElementById('svStartLbl').textContent = fmtSec(SV.start) + ' – ' + fmtSec(Math.min(SV.buffer.duration, SV.start + SV.len));
  };
  document.getElementById('svStart').oninput = function(){ SV.start = Number(this.value)||0; syncStart(); };
  songIn.onchange = function(){
    var f = songIn.files && songIn.files[0]; if(!f) return;
    var info = document.getElementById('svSongInfo'); info.textContent = 'Loading '+f.name+'…';
    var ac = getCtx(); if(!ac){ info.textContent = 'This browser can\'t play music here.'; return; }
    var rd = new FileReader();
    rd.onload = function(){
      var ok = function(buf){
        SV.buffer = buf; SV.songName = f.name; SV.start = 0;
        info.innerHTML = '🎵 <b>'+esc(f.name)+'</b> · '+fmtSec(buf.duration) + ' &nbsp;<a href="#" id="svNoSong">Remove</a>';
        document.getElementById('svSongBtn').textContent = '🎵 Choose a different song';
        document.getElementById('svStartWrap').style.display = buf.duration > SV.len + 1 ? '' : 'none';
        document.getElementById('svStart').value = '0'; syncStart();
        document.getElementById('svNoSong').onclick = function(e){ e.preventDefault(); stopPreview(); SV.buffer = null; SV.songName = ''; info.textContent = 'No music.'; document.getElementById('svStartWrap').style.display = 'none'; document.getElementById('svSongBtn').textContent = '🎵 Choose a song from this phone'; };
      };
      var bad = function(){ info.textContent = 'That file couldn\'t be played. Try an MP3 or M4A song.'; };
      try{ var pr = ac.decodeAudioData(rd.result, ok, bad); if(pr && pr.catch) pr.catch(bad); }catch(e){ bad(); }
    };
    rd.readAsArrayBuffer(f);
  };

  document.getElementById('svMake').onclick = function(){
    var mime = svMime(); if(mime===null || !cv.captureStream){ toast('This browser can\'t record video'); return; }
    stopPreview();
    var btn = this; btn.disabled = true; btn.textContent = 'Recording… keep this screen open';
    var out = document.getElementById('svOut');
    out.innerHTML = '<div class="sv-prog"><i id="svProg"></i></div><div class="hint" style="margin-top:6px;">Recording '+SV.len+' seconds in real time. Keep the app open and the screen on until it finishes.</div>';
    var vs = cv.captureStream(SV_FPS), tracks = vs.getVideoTracks().slice();
    var ac = SV.buffer ? getCtx() : null, dest = null;
    if(ac && ac.createMediaStreamDestination){ dest = ac.createMediaStreamDestination(); tracks = tracks.concat(dest.stream.getAudioTracks()); }
    var stream = new MediaStream(tracks), chunks = [];
    var rec; try{ rec = mime ? new MediaRecorder(stream, {mimeType:mime, videoBitsPerSecond:2500000, audioBitsPerSecond:128000}) : new MediaRecorder(stream); }
    catch(e){ try{ rec = new MediaRecorder(stream); }catch(e2){ toast('Recording isn\'t available here'); btn.disabled = false; btn.textContent = '🎬 Create video'; return; } }
    SV.rec = rec;
    rec.ondataavailable = function(e){ if(e.data && e.data.size) chunks.push(e.data); };
    rec.onstop = function(){
      tracks.forEach(function(tr){ try{ tr.stop(); }catch(e){} });
      if(SV && SV.src){ try{ SV.src.stop(); }catch(e){} SV.src = null; }
      btn.disabled = false; btn.textContent = '🎬 Create again';
      if(!chunks.length){ out.innerHTML = '<div class="hint" style="color:var(--bad);">Nothing was recorded — the screen may have turned off. Please try again.</div>'; return; }
      var full = rec.mimeType || mime || 'video/mp4', type = full.split(';')[0], isMp4 = /mp4/.test(type);
      var h264 = /avc|h264/i.test(full) || (isMp4 && /iPhone|iPad|Macintosh/.test(navigator.userAgent) && !/Chrome|CriOS|Android/.test(navigator.userAgent));
      var blob = new Blob(chunks, {type:type}); SV.blob = blob;
      var fname = 'Status_'+String(b.name||'event').replace(/[^\w]+/g,'_')+'_'+(b.eventDate||'')+(isMp4?'.mp4':'.webm');
      var url = URL.createObjectURL(blob);
      out.innerHTML = '<div class="card" style="margin-top:10px;"><div style="font-weight:700;margin-bottom:8px;">✅ Your video is ready · '+(blob.size/1048576).toFixed(1)+' MB</div>' +
        '<video src="'+url+'" controls playsinline style="width:100%;max-height:52vh;border-radius:12px;background:#000;"></video>' +
        '<div class="btnrow" style="margin-top:10px;">'+(navigator.share ? '<button class="btn primary" id="svShare">Share / Save</button>' : '')+'<button class="btn ghost" id="svDl">Download</button></div>' +
        '<div class="hint" style="margin-top:8px;">'+(navigator.share ? '<b>Share / Save</b> → pick <b>Save Video</b> to keep it in Photos, or WhatsApp → <b>My status</b>. ' : '')+'In WhatsApp: <b>Updates → My status → pick the video</b>.'+
          (h264 ? '' : ' <b>Note:</b> this browser couldn\'t make a standard (H.264) video, so WhatsApp may not accept it. Use Safari on iPhone or an up-to-date Chrome on Android.')+'</div></div>';
      document.getElementById('svDl').onclick = function(){ var a = document.createElement('a'); a.href = url; a.download = fname; document.body.appendChild(a); a.click(); setTimeout(function(){ a.remove(); }, 1500); toast('Video downloaded'); };
      var sb = document.getElementById('svShare');
      if(sb) sb.onclick = function(){
        var file = new File([blob], fname, {type:type});
        if(navigator.canShare && navigator.canShare({files:[file]})) navigator.share({files:[file], title:(b.eventType||'Event')+' – '+b.name}).catch(function(){});
        else toast('Sharing videos isn\'t supported here — use Download');
      };
    };
    // first frame, then start music + recorder together
    svDrawFrame(ctx, SV.poster, SV.backdrop, SV.scene, 0, SV.len, 0);
    if(SV.buffer) startSong(dest);
    rec.start(1000);
    loop(function(){ setTimeout(function(){ if(rec.state !== 'inactive') rec.stop(); }, 250); });
  };
}

/* ================================ RESOURCES ================================ */
function renderResources(){
  var el = document.getElementById('view-resources');
  var html = '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px;flex-wrap:wrap;">' +
    '<h2 class="disp" style="margin:0;">Resources</h2>' +
    '<div class="btnrow" style="width:auto;gap:8px;"><button class="btn ghost sm" style="white-space:nowrap;" onclick="openResGroupForm()">+ Group</button>' +
    '<button class="btn primary sm" style="white-space:nowrap;" onclick="openResourceForm()">+ Item</button></div></div>' +
    '<div class="hint" style="margin:-4px 0 12px;">Items marked <b>Shared with client</b> appear on the booking confirmation you send to clients.</div>';
  resGroups().forEach(function(g){
    var items = DB.resources.filter(function(r){return r.type===g.key;});
    var a = RES_ALLOC.find(function(x){ return x.key===g.alloc; }) || RES_ALLOC[2];
    html += '<div class="resgrp-head"><div class="section-title">'+esc(g.label)+' <span style="opacity:.6;text-transform:none;font-weight:600;">· '+items.length+'</span></div>' +
      '<button class="btn ghost sm" aria-label="Edit group '+esc(g.label)+'" onclick="openResGroupForm(\''+g.key+'\')">Edit</button>' +
      '<button class="btn ghost sm" aria-label="Add to '+esc(g.label)+'" onclick="openResourceForm(null,\''+g.key+'\')">+ Add</button></div>' +
      '<div class="card" style="padding:6px 10px;margin-bottom:6px;">' +
      (items.length ? items.map(resourceRow).join('') : emptyState('Nothing in '+g.label+' yet','Tap + Add to put an item in this group.')) + '</div>';
  });
  el.innerHTML = html;
}
function resourceRow(r){
  var usedCount = liveBookings().filter(function(b){ return allocatedResources(b).some(function(x){return x.id===r.id;}); }).length;
  var sub = [r.notes||'', usedCount ? 'used in '+usedCount+' booking(s)' : ''].filter(Boolean).join(' · ');
  return '<div class="list-row">' +
    '<div class="row-main"><div class="row-title">'+esc(r.name)+(r.active?'':' <span class="badge cancelled" style="margin-left:4px;">inactive</span>')+
      (r.shareWithClient?' <span class="badge confirmed" style="margin-left:4px;">shared with client</span>':'')+'</div>' +
    '<div class="row-sub">'+esc(sub)+'</div></div>' +
    '<div class="btnrow" style="width:auto;gap:6px;">' +
      '<button class="iconbtn" aria-label="Edit '+esc(r.name)+'" onclick="openResourceForm(\''+r.id+'\')"><svg viewBox="0 0 24 24" fill="none"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
      '<button class="iconbtn" aria-label="Delete '+esc(r.name)+'" onclick="deleteResource(\''+r.id+'\')"><svg viewBox="0 0 24 24" fill="none"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
    '</div></div>';
}
renderers.resources = renderResources;
function openResGroupForm(key){
  var g = key ? resGroup(key) : null;
  var n = g ? DB.resources.filter(function(r){ return r.type===g.key; }).length : 0;
  var allocLabel = (RES_ALLOC.find(function(x){ return x.key===(g?g.alloc:'other'); }) || RES_ALLOC[2]).label;
  var body =
    '<div class="field"><label>Group name</label><input type="text" id="rgName" placeholder="e.g. Lighting, Dancers, Special effects" value="'+esc(g?g.label:'')+'"></div>' +
    '<div class="field"><label>On a booking, items in this group count as</label>' + chips('rgAlloc', RES_ALLOC.map(function(a){return a.label;}), allocLabel) +
    '<div class="hint">Equipment and transport feed the margin and coverage numbers on the Insights pages.</div></div>' +
    '<div class="field"><label>On the client confirmation, show</label>' + chips('rgCard', ['All items on the booking','Only items marked “share with client”'], groupCardAll(g || {alloc:'other'}) ? 'All items on the booking' : 'Only items marked “share with client”') +
    '<div class="hint">Packages show all their items by default. Either way, you can add or remove anything when you edit the card.</div></div>' +
    (g ? '<div class="hint">'+n+' item'+(n===1?'':'s')+' in this group.'+(n?' Move or delete them to delete the group.':'')+'</div>' : '');
  var foot = (g && !n && resGroups().length>1 ? '<button class="btn danger" id="rgDelBtn">Delete group</button>' : '') +
    '<button class="btn primary" id="rgSaveBtn">'+(g?'Save group':'Create group')+'</button>';
  openSheet(g?'Edit group':'New group', body, foot);
  wireChips('rgAlloc', false, function(){});
  wireChips('rgCard', false, function(){});
  document.getElementById('rgSaveBtn').onclick = function(){
    var name = document.getElementById('rgName').value.trim();
    if(!name){ toast('Enter a group name'); return; }
    if(resGroups().some(function(x){ return x!==g && x.label.toLowerCase()===name.toLowerCase(); })){ toast('There is already a group with that name'); return; }
    var al = getChipValue('rgAlloc', false); if(!al){ toast('Pick how the items count on a booking'); return; }
    var alloc = RES_ALLOC.find(function(a){ return a.label===al; }).key;
    var cardMode = /^All/.test(getChipValue('rgCard', false)||'') ? 'all' : 'marked';
    if(g){
      if(g.alloc!==alloc){ // move this group's picks into the right booking list
        var from = (RES_ALLOC.find(function(a){return a.key===g.alloc;})||RES_ALLOC[2]).field, to = RES_ALLOC.find(function(a){return a.key===alloc;}).field;
        var ids = DB.resources.filter(function(r){ return r.type===g.key; }).map(function(r){ return r.id; });
        DB.bookings.forEach(function(b){
          var moved = (b[from]||[]).filter(function(x){ return ids.indexOf(x)>-1; });
          b[from] = (b[from]||[]).filter(function(x){ return ids.indexOf(x)<0; });
          b[to] = (b[to]||[]).concat(moved.filter(function(x){ return (b[to]||[]).indexOf(x)<0; }));
        });
      }
      g.label = name; g.alloc = alloc; g.card = cardMode;
    } else resGroups().push({key:uid('GRP'), label:name, alloc:alloc, card:cardMode});
    saveData(); closeSheet(); renderResources(); toast('Group saved');
  };
  var del = document.getElementById('rgDelBtn');
  if(del) del.onclick = function(){
    DB.settings.resourceGroups = resGroups().filter(function(x){ return x!==g; });
    DB.bookings.forEach(function(b){ if(b.allocCustom) delete b.allocCustom[g.key]; });
    saveData(); closeSheet(); renderResources(); toast('Group deleted');
  };
}
function openResourceForm(id, groupKey){
  var r = id ? DB.resources.find(function(x){return x.id===id;}) : null;
  var cur = resGroupLabel(r ? r.type : (groupKey || resGroups()[0].key));
  var body =
    '<div class="field"><label>Group</label>' + chips('rType', resGroups().map(function(g){return g.label;}), cur) +
    '<div class="hint">Need another group? Use + Group on the Resources page.</div></div>' +
    '<div class="field"><label>Name</label><input type="text" id="rName" placeholder="e.g. Setup 4 / New Tempo Traveller" value="'+esc(r?r.name:'')+'"></div>' +
    '<div class="field"><label>Notes <span style="opacity:.6">(optional)</span></label><textarea id="rNotes" placeholder="Optional">'+esc(r?r.notes:'')+'</textarea></div>' +
    '<div class="field"><label>Share with client</label>' + chips('rShare', ['Yes','No'], r&&r.shareWithClient?'Yes':'No') +
    '<div class="hint">Yes = this item is listed on the booking confirmation sent to the client.</div></div>' +
    '<div class="field"><label>Status</label>' + chips('rActive', ['Active','Inactive'], r&&!r.active?'Inactive':'Active') + '</div>';
  var foot = '<button class="btn primary" id="rSaveBtn">'+(r?'Save changes':'Add item')+'</button>';
  openSheet(r?'Edit item':'Add item', body, foot);
  wireChips('rType', false, function(){}); wireChips('rActive', false, function(){}); wireChips('rShare', false, function(){});
  document.getElementById('rSaveBtn').onclick = function(){
    var name = document.getElementById('rName').value.trim();
    if(!name){ toast('Enter a name'); return; }
    var typeLabel = getChipValue('rType', false);
    if(!typeLabel){ toast('Pick a group'); return; }
    var statusLabel = getChipValue('rActive', false);
    if(!statusLabel){ toast('Pick a status'); return; }
    var g = resGroups().find(function(x){return x.label===typeLabel;});
    var active = statusLabel !== 'Inactive', share = getChipValue('rShare', false)==='Yes';
    var notes = document.getElementById('rNotes').value.trim();
    if(r){
      if(r.type!==g.key){ // keep bookings consistent when an item moves to a group that books differently
        var oldA = (RES_ALLOC.find(function(a){return a.key===(resGroup(r.type)||{}).alloc;})||RES_ALLOC[2]).field, newA = (RES_ALLOC.find(function(a){return a.key===g.alloc;})||RES_ALLOC[2]).field;
        if(oldA!==newA) DB.bookings.forEach(function(b){
          if((b[oldA]||[]).indexOf(r.id)>-1){ b[oldA] = b[oldA].filter(function(x){return x!==r.id;}); b[newA] = (b[newA]||[]).concat([r.id]); }
        });
      }
      r.type=g.key; r.name=name; r.notes=notes; r.active=active; r.shareWithClient=share; r.updatedAt=nowIso();
    }
    else DB.resources.push({id:uid('RES'), type:g.key, name:name, notes:notes, active:active, shareWithClient:share, createdAt:nowIso()});
    saveData(); closeSheet(); renderResources(); toast('Saved');
  };
}
function deleteResource(id){
  confirmModal({
    title:'Delete this item?', message:'Bookings that use it will just show it as unassigned.',
    okText:'Delete', danger:true,
    onOk:function(){
      DB.resources = DB.resources.filter(function(r){return r.id!==id;});
      DB.bookings.forEach(function(b){
        b.equipmentResourceIds = (b.equipmentResourceIds||[]).filter(function(x){return x!==id;});
        b.transportResourceIds = (b.transportResourceIds||[]).filter(function(x){return x!==id;});
        b.extraResourceIds = (b.extraResourceIds||[]).filter(function(x){return x!==id;});
      });
      saveData(); renderResources(); toast('Deleted');
    }
  });
}

/* ================================ GLOBAL SEARCH ================================ */
function openSearchSheet(){
  var body =
    '<div class="field"><input type="text" id="gSearchInput" placeholder="Search name, phone, email, location, notes..." autocomplete="off"></div>' +
    '<div id="gSearchResults"></div>';
  openSheet('Search', body);
  var input = document.getElementById('gSearchInput');
  input.addEventListener('input', function(){ renderSearchResults(input.value); });
  renderSearchResults('');
  setTimeout(function(){ input.focus(); }, 60);
}
function searchableText(rec, fields){
  return fields.map(function(k){ return rec[k]==null ? '' : String(rec[k]); }).join(' • ').toLowerCase();
}
function searchResultRow(avatarText, title, sub, badgeClass, badgeText, onclick){
  return '<div class="list-row" style="cursor:pointer;" onclick="'+onclick+'">' +
    '<div class="avatar">'+esc(avatarText)+'</div>' +
    '<div class="row-main"><div class="row-title">'+esc(title)+'</div><div class="row-sub">'+esc(sub)+'</div></div>' +
    (badgeText ? '<span class="badge '+badgeClass+'">'+esc(badgeText)+'</span>' : '') +
  '</div>';
}
function renderSearchResults(q){
  var box = document.getElementById('gSearchResults');
  if(!box) return;
  q = (q||'').trim().toLowerCase();
  if(!q){
    box.innerHTML = emptyState('Search everything','Type a name, phone number, email, location, event type, channel or note to find it across inquiries, bookings, resources and follow-ups.');
    return;
  }
  var inqFields = ['name','phone','altPhone','email','partyHall','location','area','eventType','channel','inquiryType','notes','inquiryDate','eventDate','status','clientId','referredByClientId','referredByName','lostReason'];
  var bkFields = ['name','phone','altPhone','partyHall','location','area','eventType','channel','notes','eventDate','bookingDate','status','clientId'];
  var resFields = ['name','notes','type'];

  var inqMatches = DB.inquiries.filter(function(r){ return searchableText(r, inqFields).indexOf(q)>-1; }).sort(byEventDateAsc);
  var bkMatches = DB.bookings.filter(function(r){ return searchableText(r, bkFields).indexOf(q)>-1; }).sort(byDateAsc('eventDate'));
  var resMatches = DB.resources.filter(function(r){ return searchableText(r, resFields).indexOf(q)>-1; });
  var fuMatches = DB.followups.filter(function(f){ return searchableText(f, ['note']).indexOf(q)>-1; }).sort(byFollowupEventDate);

  var total = inqMatches.length + bkMatches.length + resMatches.length + fuMatches.length;
  if(total===0){ box.innerHTML = emptyState('No matches','Try a different name, phone number or keyword.'); return; }

  var html = '';
  if(inqMatches.length){
    html += '<div class="section-title">Inquiries ('+inqMatches.length+')</div><div class="card" style="padding:6px 10px;margin-bottom:14px;">' +
      inqMatches.map(function(i){
        return searchResultRow(initials(i.name), i.name, (i.eventType||'')+' · '+(locationText(i)||'—'), i.status, statusLabel(i.status), "openInquiryDetail('"+i.id+"')");
      }).join('') + '</div>';
  }
  if(bkMatches.length){
    html += '<div class="section-title">Bookings &amp; quotes ('+bkMatches.length+')</div><div class="card" style="padding:6px 10px;margin-bottom:14px;">' +
      bkMatches.map(function(b){
        return searchResultRow(initials(b.name), b.name, (b.eventType||'')+' · '+fmtDateShort(b.eventDate), hasPayment(b)?b.status:'open', hasPayment(b)?b.status:'quote', "openBookingDetail('"+b.id+"')");
      }).join('') + '</div>';
  }
  if(resMatches.length){
    html += '<div class="section-title">Resources ('+resMatches.length+')</div><div class="card" style="padding:6px 10px;margin-bottom:14px;">' +
      resMatches.map(function(r){
        var typeLabel = resGroupLabel(r.type);
        return searchResultRow(r.name.slice(0,2).toUpperCase(), r.name, typeLabel+(r.notes?' · '+r.notes:''), 'cancelled', r.active?'':'inactive', "openResourceForm('"+r.id+"')");
      }).join('') + '</div>';
  }
  if(fuMatches.length){
    html += '<div class="section-title">Follow-ups ('+fuMatches.length+')</div><div class="card" style="padding:6px 10px;margin-bottom:14px;">' +
      fuMatches.map(function(f){
        var inq = DB.inquiries.find(function(i){return i.id===f.inquiryId;});
        return searchResultRow(inq?initials(inq.name):'FU', (inq?inq.name:'Unknown inquiry')+' — '+(f.note||'Follow up'), fmtDateTime(f.dueAt), f.done?'cancelled':'followup', f.done?'done':'due', "openFollowupForm('"+f.inquiryId+"','"+f.id+"','close')");
      }).join('') + '</div>';
  }
  box.innerHTML = html;
}

/* ================================ MORE / SETTINGS ================================ */
function renderMore(){
  var el = document.getElementById('view-more');
  var s = DB.settings;
  var allocKeys = Object.keys(s.eventTypeAlloc);
  var allocRows = allocKeys.map(function(et, idx){
    var a = s.eventTypeAlloc[et];
    return '<div class="field" style="margin-bottom:10px;"><label>'+esc(et)+'</label>' +
      '<div style="display:flex; gap:8px;">' +
        '<input type="number" id="alloc_'+idx+'_equip" value="'+(a.equip==null?'':a.equip)+'" placeholder="Equipment ₹" style="flex:1">' +
        '<input type="number" id="alloc_'+idx+'_transport" value="'+(a.transport==null?'':a.transport)+'" placeholder="Transport ₹" style="flex:1">' +
      '</div></div>';
  }).join('');

  setTimeout(function(){ if(document.getElementById('calMethod')) wireChips('calMethod', false, function(){}); }, 0);
  el.innerHTML =
    '<h2 class="disp" style="margin:2px 0 12px;">More</h2>' +
    '<div class="section-title">Business</div>' +
    '<div class="card" style="margin-bottom:14px;">' +
      '<div class="field" style="margin-bottom:12px;"><label>Business name</label><input type="text" id="sBizName" value="'+esc(s.businessName)+'"></div>' +
      '<div class="field" style="margin-bottom:12px;"><label>Owner name</label><input type="text" id="sOwnerName" value="'+esc(s.ownerName)+'"></div>' +
      '<div class="field" style="margin-bottom:6px;"><label>Contact details for clients</label><div class="hint" style="margin:0;">Shown under “Thank you for choosing …” on booking confirmations, and phone + Instagram on posters. Leave any blank to skip it.</div></div>' +
      BIZ_CONTACTS.map(function(c, i){ return '<div class="field" style="margin-bottom:'+(i===BIZ_CONTACTS.length-1?0:10)+'px;"><label>'+c.label+'</label><input type="'+c.type+'" id="sBiz_'+c.key+'" value="'+esc(s[c.key]||'')+'" placeholder="'+esc(c.ph)+'"'+(c.mode?' inputmode="'+c.mode+'" autocapitalize="off"':'')+'></div>'; }).join('') +
      '<button class="btn ghost sm" style="margin-top:12px;width:100%" onclick="saveBizSettings()">Save</button>' +
    '</div>' +
    '<div class="section-title">Capital investment (for payback tracking)</div>' +
    '<div class="card" style="margin-bottom:14px;">' +
      capitalField('equipmentTotalInvestment','Equipment total investment (₹)', s.equipmentTotalInvestment) +
      capitalField('equipmentCycleYears','Equipment replacement cycle (years)', s.equipmentCycleYears) +
      capitalField('equipmentAcquiredYear','Equipment first acquired (year)', s.equipmentAcquiredYear) +
      capitalField('equipmentAlreadyRecovered','Equipment already recovered before this app (₹)', s.equipmentAlreadyRecovered) +
      '<div style="height:6px"></div>' +
      capitalField('transportTotalInvestment','Transport total investment (₹)', s.transportTotalInvestment) +
      capitalField('transportCycleYears','Transport replacement cycle (years)', s.transportCycleYears) +
      capitalField('transportAcquiredYear','Transport first acquired (year)', s.transportAcquiredYear) +
      capitalField('transportAlreadyRecovered','Transport already recovered before this app (₹)', s.transportAlreadyRecovered) +
      '<div class="hint" style="margin-bottom:8px;">Payback pace is measured from the year each asset was actually bought, not from when you started using this app. "Already recovered" is whatever you\'d already earned back before you started logging bookings here — leave it at 0 if you\'re not sure, and it will build up from bookings you add from now on.</div>' +
      '<button class="btn ghost sm" style="margin-top:6px;width:100%" onclick="saveCapitalSettings()">Save</button>' +
    '</div>' +
    '<div class="section-title">Per-event-type allocation (auto-applied to new bookings)</div>' +
    '<div class="card" style="margin-bottom:14px;">' + allocRows +
      '<div class="hint" style="margin-bottom:10px;">These equipment/transport cost estimates are suggested automatically when you convert an inquiry to a booking for that event type. Change the numbers above and save — it only affects new bookings, not ones already saved.</div>' +
      '<button class="btn ghost sm" style="width:100%" onclick="saveAllocSettings()">Save allocation</button>' +
    '</div>' +
    calendarSettingsHtml() +
    '<div class="section-title">Expenses</div>' +
    '<div class="card" style="margin-bottom:14px;">' +
      '<div class="linkrow" onclick="openExpenseTypes()"><span>Expense types ('+DB.settings.expenseTypes.length+')</span><svg viewBox="0 0 24 24" fill="none"><path d="M9 18l6-6-6-6" stroke-linecap="round" stroke-linejoin="round"/></svg></div>' +
      '<div class="linkrow" onclick="openSpendSummary()"><span>Spend &amp; profit summary</span><svg viewBox="0 0 24 24" fill="none"><path d="M9 18l6-6-6-6" stroke-linecap="round" stroke-linejoin="round"/></svg></div>' +
    '</div>' +
    '<div class="section-title">Backup &amp; restore</div>' +
    '<div class="card" style="margin-bottom:14px;">' +
      '<div class="linkrow" onclick="exportDataBackup()"><span>Export data backup (.json)</span><svg viewBox="0 0 24 24" fill="none"><path d="M9 18l6-6-6-6" stroke-linecap="round" stroke-linejoin="round"/></svg></div>' +
      '<div class="linkrow" onclick="exportExcelBackup()"><span>Export all data as Excel (.xlsx)</span><svg viewBox="0 0 24 24" fill="none"><path d="M9 18l6-6-6-6" stroke-linecap="round" stroke-linejoin="round"/></svg></div>' +
      '<div class="linkrow" onclick="document.getElementById(\'restoreFile\').click()"><span>Restore from a data backup (.json)</span><svg viewBox="0 0 24 24" fill="none"><path d="M9 18l6-6-6-6" stroke-linecap="round" stroke-linejoin="round"/></svg></div>' +
      '<input type="file" id="restoreFile" accept="application/json" hidden onchange="restoreFromFile(this.files[0])">' +
      '<div class="linkrow" onclick="document.getElementById(\'restoreExcelFile\').click()"><span>Restore from an Excel export (.xlsx)</span><svg viewBox="0 0 24 24" fill="none"><path d="M9 18l6-6-6-6" stroke-linecap="round" stroke-linejoin="round"/></svg></div>' +
      '<input type="file" id="restoreExcelFile" accept=".xlsx" hidden onchange="restoreFromExcelFile(this.files[0])">' +
      '<div class="hint" style="margin-top:8px;">Your data is saved online automatically and is available on any phone or computer you sign in from. These files are an extra copy for safekeeping — restoring one replaces the data in '+(VIEW_USER ? esc(VIEW_USER.username)+'\'s' : 'this')+' account. Don\'t rename sheets or touch the hidden columns/sheets in the Excel file, or it won\'t read back in.</div>' +
    '</div>' +
    '<div class="section-title">Notifications</div>' +
    '<div class="card" style="margin-bottom:14px;">' +
      '<div class="hint" style="margin-bottom:10px;">Reminders show as a banner and badge whenever you open the app. Browser notifications are best-effort and only fire while this tab is open.</div>' +
      '<button class="btn ghost sm" style="width:100%" onclick="requestNotifNow()">Enable browser notifications</button>' +
    '</div>' +
    (IS_ADMIN ?
      '<div class="section-title">Admin</div>' +
      '<div class="card" style="margin-bottom:14px;">' +
        (VIEW_USER ? '<div class="linkrow" onclick="exitUserWorkspace()" style="color:var(--accent)"><span>Back to my own workspace</span><svg viewBox="0 0 24 24" fill="none"><path d="M9 18l6-6-6-6" stroke-linecap="round" stroke-linejoin="round"/></svg></div>' : '') +
        '<div class="linkrow" onclick="openAdminUsers()"><span>Manage users &amp; approvals</span><span style="display:flex;align-items:center;gap:6px;"><span id="admPendingCount"></span><svg viewBox="0 0 24 24" fill="none"><path d="M9 18l6-6-6-6" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div>' +
        '<div class="linkrow" onclick="openAllUsersBackup()"><span>Backup of all users</span><svg viewBox="0 0 24 24" fill="none"><path d="M9 18l6-6-6-6" stroke-linecap="round" stroke-linejoin="round"/></svg></div>' +
        '<div class="linkrow" onclick="openAdminRequests()"><span>Help &amp; password reset requests</span><span style="display:flex;align-items:center;gap:6px;"><span id="admReqCount"></span><svg viewBox="0 0 24 24" fill="none"><path d="M9 18l6-6-6-6" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div>' +
        '<div class="hint" style="margin-top:8px;">As admin you can approve new accounts, reset anyone\'s password, and open any user\'s workspace to view or edit their data.</div>' +
      '</div>' : '') +
    '<div class="section-title">Account</div>' +
    '<div class="card" style="margin-bottom:14px;">' +
      '<div class="kv"><span class="k">Signed in as</span><span class="v">'+esc(ME ? ME.username : '')+(IS_ADMIN ? ' <span class="badge admin">Admin</span>' : '')+'</span></div>' +
      '<div class="kv" style="margin-bottom:4px;"><span class="k">Email</span><span class="v">'+esc(ME ? ME.email : '')+'</span></div>' +
      '<div class="linkrow" onclick="openChangePassword()"><span>Change password</span><svg viewBox="0 0 24 24" fill="none"><path d="M9 18l6-6-6-6" stroke-linecap="round" stroke-linejoin="round"/></svg></div>' +
      '<div class="linkrow" onclick="lockApp()"><span>Sign out</span><svg viewBox="0 0 24 24" fill="none"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></div>' +
      '<div class="linkrow" onclick="clearSampleData()"><span>Clear sample data</span><svg viewBox="0 0 24 24" fill="none"><path d="M9 18l6-6-6-6" stroke-linecap="round" stroke-linejoin="round"/></svg></div>' +
      '<div class="linkrow" onclick="resetAppFromMore()" style="color:var(--bad)"><span>Erase all data &amp; reset</span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M9 18l6-6-6-6" stroke-linecap="round" stroke-linejoin="round"/></svg></div>' +
    '</div>' +
    '<div class="hint" style="text-align:center;">'+APP_NAME+' · data saved securely online</div>';
  loadAdminCounts();
}
function calendarSettingsHtml(){
  var c = DB.settings.calendar;
  var tzs = [];
  try{ if(Intl.supportedValuesOf) tzs = Intl.supportedValuesOf('timeZone'); }catch(e){}
  ['Asia/Kolkata','Europe/London', browserTz()].forEach(function(z){ if(tzs.indexOf(z)===-1) tzs.unshift(z); });
  if(c.timezone && tzs.indexOf(c.timezone)===-1) tzs.unshift(c.timezone);
  return '<div class="section-title">Calendar</div>' +
    '<div class="card" style="margin-bottom:14px;">' +
      '<div class="field" style="margin-bottom:12px;"><label>Add events using</label>' + chips('calMethod', CAL_METHODS.map(function(m){return m.label;}), (CAL_METHODS.find(function(m){return m.key===c.method;})||CAL_METHODS[0]).label) + '</div>' +
      '<div class="field" style="margin-bottom:12px;"><label>Google account email <span style="opacity:.6">(optional)</span></label><input type="text" id="calAccount" placeholder="you@gmail.com" value="'+esc(c.account||'')+'"></div>' +
      '<div class="field" style="margin-bottom:12px;"><label>Event times are in</label><select id="calTz">'+tzs.map(function(z){return '<option'+(z===c.timezone?' selected':'')+'>'+esc(z)+'</option>';}).join('')+'</select></div>' +
      '<div class="field" style="margin-bottom:12px;"><label>Default event length when no end time (hours)</label><input type="number" id="calDur" min="1" max="24" value="'+(Number(c.defaultDurationHrs)||5)+'"></div>' +
      '<div class="field" style="margin-bottom:8px;"><label>Default follow-up time</label><input type="time" id="calFuTime" value="'+esc(followupDefaultTime())+'">' +
        '<div class="hint">Every new follow-up reminder starts at this time (in the timezone above), whether the event is in the morning, afternoon, evening or night. You can still change it on each reminder.</div></div>' +
      '<div class="hint" style="margin-bottom:10px;">Bookings open in your calendar on their own date and start time, ready for you to confirm. If you use more than one Google account, enter the one to add events to. If Google opens on today\'s date on your phone, switch to the classic link, or to the phone calendar file (best on iPhone). Use the test button to check.</div>' +
      '<div class="btnrow"><button class="btn ghost sm" onclick="testCalendar()">Test with tomorrow 7 PM</button><button class="btn ghost sm" onclick="saveCalendarSettings()">Save</button></div>' +
    '</div>';
}
function readCalendarSettings(){
  var c = DB.settings.calendar;
  if(document.getElementById('calMethod')){
    var lbl = getChipValue('calMethod', false), m = CAL_METHODS.find(function(x){return x.label===lbl;});
    if(m) c.method = m.key;
    c.account = document.getElementById('calAccount').value.trim();
    c.timezone = document.getElementById('calTz').value || browserTz();
    c.defaultDurationHrs = clamp(Number(document.getElementById('calDur').value)||5, 1, 24);
    var ft = document.getElementById('calFuTime').value; if(/^\d{2}:\d{2}$/.test(ft)) c.followupTime = ft;
  }
}
function saveCalendarSettings(){ readCalendarSettings(); saveData(); toast('Calendar settings saved'); }
function testCalendar(){
  readCalendarSettings(); saveData();
  var d = new Date(); d.setDate(d.getDate()+1);
  openCalendarEvent({title:'Test — '+APP_NAME+' calendar link', details:'If this shows tomorrow at 7:00 PM, your calendar setup works. You can discard it.',
    date: localDateTimeStr(d).slice(0,10), startTime:'19:00', endTime:'20:00'});
}
function capitalField(key, label, val){
  return '<div class="field" style="margin-bottom:10px;"><label>'+esc(label)+'</label><input type="number" id="s_'+key+'" value="'+(val==null?'':val)+'"></div>';
}
renderers.more = renderMore;
function saveBizSettings(){
  DB.settings.businessName = document.getElementById('sBizName').value.trim();
  DB.settings.ownerName = document.getElementById('sOwnerName').value.trim();
  BIZ_CONTACTS.forEach(function(c){ DB.settings[c.key] = document.getElementById('sBiz_'+c.key).value.trim(); });
  saveData(); renderHeaderTitle(); toast('Saved');
}
function saveCapitalSettings(){
  ['equipmentTotalInvestment','equipmentCycleYears','equipmentAcquiredYear','equipmentAlreadyRecovered','transportTotalInvestment','transportCycleYears','transportAcquiredYear','transportAlreadyRecovered'].forEach(function(k){
    var el = document.getElementById('s_'+k);
    if(el) DB.settings[k] = Number(el.value)||0;
  });
  saveData(); toast('Capital settings saved');
}
function saveAllocSettings(){
  var keys = Object.keys(DB.settings.eventTypeAlloc);
  keys.forEach(function(et, idx){
    var eEl = document.getElementById('alloc_'+idx+'_equip');
    var tEl = document.getElementById('alloc_'+idx+'_transport');
    if(eEl) DB.settings.eventTypeAlloc[et].equip = Number(eEl.value)||0;
    if(tEl) DB.settings.eventTypeAlloc[et].transport = Number(tEl.value)||0;
  });
  saveData(); toast('Allocation saved');
}
function requestNotifNow(){
  if(!('Notification' in window)){ toast('Notifications are not available in this browser'); return; }
  Notification.requestPermission().then(function(p){
    toast(p==='granted' ? 'Notifications enabled' : 'Notifications not enabled');
  });
}
function lockApp(){ signOut(); }
function clearSampleData(){
  var count = DB.inquiries.filter(function(x){return x.sample;}).length +
    DB.followups.filter(function(x){return x.sample;}).length +
    DB.bookings.filter(function(x){return x.sample;}).length +
    DB.resources.filter(function(x){return x.sample;}).length +
    DB.expenses.filter(function(x){return x.sample;}).length;
  if(count===0){ toast('No sample data left to clear'); return; }
  confirmModal({
    title:'Clear sample data?', message:'Removes the '+count+' example inquiries, followups, bookings and resources created when you first set up the app. Anything you have added or edited yourself stays.',
    okText:'Clear sample data',
    onOk:function(){
      DB.inquiries = DB.inquiries.filter(function(x){return !x.sample;});
      DB.followups = DB.followups.filter(function(x){return !x.sample;});
      DB.bookings = DB.bookings.filter(function(x){return !x.sample;});
      DB.resources = DB.resources.filter(function(x){return !x.sample;});
      DB.expenses = DB.expenses.filter(function(x){return !x.sample;});
      saveData();
      if(renderers[currentTab]) renderers[currentTab]();
      toast('Sample data cleared');
    }
  });
}
function resetAppFromMore(){
  confirmModal({
    title:'Erase everything?', warn:'This permanently deletes ALL inquiries, follow-ups, bookings, payments, expenses and resources in '+(VIEW_USER ? VIEW_USER.username+'\'s' : 'this')+' account. The login itself stays.',
    message:'Make sure you have exported a backup first if you want to keep anything.', okText:'Erase everything', danger:true,
    onOk:function(){
      var owner = DB.settings.ownerName;
      DB = defaultData(); DB.settings.ownerName = owner;
      saveData(); refreshAfterDataSwap(); nav('dashboard');
      toast('All data erased');
    }
  });
}

/* ================================ BACKUP / EXPORT / IMPORT ================================ */
function nativeDownloads(){
  // plain-browser fallback used when this page is opened directly (emailed attachment,
  // double-clicked file, etc.) rather than hosted inside a Claude Artifact frame.
  return {
    save: function(req){
      return new Promise(function(resolve, reject){
        try{
          var blob = (req.data instanceof Blob) ? req.data : new Blob([req.data], {type:'application/octet-stream'});
          var url = URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.href = url; a.download = req.filename;
          document.body.appendChild(a); a.click(); document.body.removeChild(a);
          setTimeout(function(){ URL.revokeObjectURL(url); }, 4000);
          resolve({status:'saved'});
        }catch(e){ reject({code:'unavailable', message:String(e)}); }
      });
    }
  };
}
function withDownloads(cb){
  if(window.claude && window.claude.use){
    window.claude.use('downloads').then(function(d){
      cb(d || nativeDownloads());
    }).catch(function(){ cb(nativeDownloads()); });
  } else {
    cb(nativeDownloads());
  }
}
/* ---- Admin: one file with every account and all of its data ---- */
function openAllUsersBackup(){
  if(!IS_ADMIN) return;
  openSheet('Backup of all users',
    '<div class="card" style="margin-bottom:14px;">' +
      '<div style="font-weight:700;margin-bottom:6px;">What\'s included</div>' +
      '<div class="hint" style="margin:0 0 10px;">Every account (username, email, business name, role, status, sign-up and approval dates) and each user\'s complete data: inquiries, follow-ups, bookings, payments, discounts, expenses, resources and settings. Help requests are included too. Passwords are not — they\'re kept encrypted by Netlify and can\'t be exported.</div>' +
      '<button class="btn primary" style="margin-bottom:10px;" onclick="downloadAllUsersBackup(\'json\')">Download full backup (.json)</button>' +
      '<button class="btn ghost" onclick="downloadAllUsersBackup(\'xlsx\')">Download as Excel (.xlsx)</button>' +
      '<div class="hint" style="margin-top:10px;">Keep the .json file safe: it\'s the complete copy. To put one user\'s data back, open their workspace (Users &amp; approvals → the user → Open workspace), then More → Restore from a data backup and pick this file. The Excel file is for reading: one sheet listing the users, and every user\'s inquiries, bookings, payments and expenses with a Username column.</div>' +
    '</div>');
}
function downloadAllUsersBackup(fmt){
  toast('Preparing the backup…');
  api('GET', '/api/admin/backup').then(function(r){
    if(!r.ok){ toast((r.body && r.body.error) || 'Could not create the backup'); return; }
    var b = r.body, stamp = todayStr();
    withDownloads(function(downloads){
      if(fmt==='json'){
        downloads.save({filename:'DJEvents-all-users-backup-'+stamp+'.json', data: JSON.stringify(b, null, 2)})
          .then(function(){ toast('Backup of '+b.users.length+' users saved'); }).catch(function(e){ toast('Could not save backup: '+(e&&e.code||'')); });
        return;
      }
      if(typeof XLSX==='undefined'){ toast('Excel export is not available'); return; }
      var wb = XLSX.utils.book_new(), inq = [], bk = [], pay = [], exp = [], users = [];
      b.users.forEach(function(u){
        var p = u.profile, d = (u.workspace && u.workspace.data) || {};
        users.push({'Username':p.username, 'Email':p.email, 'Business name':p.orgName||'', 'Role':p.role, 'Status':p.status,
          'Signed up':p.createdAt||'', 'Approved':p.approvedAt||'', 'Last seen':p.lastSeenAt||'', 'Data last saved':(u.workspace&&u.workspace.updatedAt)||'',
          'Inquiries':(d.inquiries||[]).length, 'Bookings':(d.bookings||[]).length, 'Expenses':(d.expenses||[]).length});
        (d.inquiries||[]).forEach(function(i){ inq.push({'Username':p.username, 'Client':i.name, 'Phone':i.phone||'', 'Event type':i.eventType||'', 'Event date':i.eventDate||'',
          'Party hall':i.partyHall||'', 'Location':i.location||'', 'Area':i.area||'', 'Channel':i.channel||'', 'Status':i.status||'', 'Inquiry date':i.inquiryDate||'', 'Notes':i.notes||''}); });
        (d.bookings||[]).forEach(function(x){
          var paid = (x.payments||[]).reduce(function(s,q){return s+(Number(q.amount)||0);},0);
          var disc = (x.discounts||[]).reduce(function(s,q){return s+(Number(q.amount)||0);},0);
          bk.push({'Username':p.username, 'Client':x.name, 'Event type':x.eventType||'', 'Event date':x.eventDate||'', 'Party hall':x.partyHall||'', 'Location':x.location||'', 'Area':x.area||'',
            'Status':x.status||'', 'Booking amount':Number(x.totalAmount)||0, 'Discount':disc, 'Paid':paid, 'Balance':Math.max((Number(x.totalAmount)||0)-disc-paid,0)});
          (x.payments||[]).forEach(function(q){ pay.push({'Username':p.username, 'Client':x.name, 'Event date':x.eventDate||'', 'Date':q.date||'', 'Amount':Number(q.amount)||0, 'Method':q.method||'', 'Advance':q.isAdvance?'Yes':'No', 'Note':q.note||''}); });
        });
        (d.expenses||[]).forEach(function(e){ exp.push({'Username':p.username, 'Date':e.date||'', 'Type':e.type||'', 'Amount':Number(e.amount)||0, 'Event':e.bookingId ? (((d.bookings||[]).find(function(x){return x.id===e.bookingId;})||{}).name||'') : 'General', 'Note':e.note||''}); });
      });
      [['Users',users],['Inquiries',inq],['Bookings',bk],['Payments',pay],['Expenses',exp]].forEach(function(sh){
        var ws = sh[1].length ? XLSX.utils.json_to_sheet(sh[1]) : XLSX.utils.aoa_to_sheet([['(none)']]);
        if(sh[1].length) ws['!cols'] = Object.keys(sh[1][0]).map(function(k){ return {wch: Math.max(10, Math.min(30, k.length+4))}; });
        XLSX.utils.book_append_sheet(wb, ws, sh[0]);
      });
      var out = XLSX.write(wb, {bookType:'xlsx', type:'array'});
      downloads.save({filename:'DJEvents-all-users-'+stamp+'.xlsx', data: new Blob([out], {type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})})
        .then(function(){ toast('Excel backup of '+b.users.length+' users saved'); }).catch(function(e){ toast('Could not save: '+(e&&e.code||'')); });
    });
  }).catch(function(){ toast('Could not reach the server'); });
}
function exportDataBackup(){
  withDownloads(function(downloads){
    var payload = JSON.stringify({ kind:'reyevents-data-backup', version:1, exportedAt: nowIso(), data: DB }, null, 2);
    var fname = 'DJEvents-backup-'+todayStr()+'.json';
    downloads.save({filename: fname, data: payload}).then(function(){ toast('Backup saved'); }).catch(function(e){ toast('Could not save backup: '+(e&&e.code||'')); });
  });
}
function resourceName(id){
  if(!id) return '';
  var r = DB.resources.find(function(x){return x.id===id;});
  return r ? r.name : '';
}
// Column layout shared by export and import, so the two stay in sync. Columns marked
// hidden:true carry internal IDs/links/raw dates — invisible in Excel but what makes a
// re-import possible. Deleting or retyping those columns is what breaks a re-import.
var XLSX_HIDDEN_COL = {hidden:true, wch:10};
function exportExcelBackup(){
  if(typeof XLSX === 'undefined'){ toast('Excel export is not available in this file.'); return; }
  var s = DB.settings;

  var inquiriesRows = DB.inquiries.slice().sort(byEventDateAsc).map(function(i){
    return {
      'ID': i.id, 'Created At': i.createdAt,
      'Inquiry Date': i.inquiryDate, 'Client ID': i.clientId||'', 'Client Name': i.name, 'Phone': String(i.phone||''), 'Alternate Phone': String(i.altPhone||''),
      'Email': i.email||'', 'Location': i.location, 'Event Type': i.eventType, 'Event Date': i.eventDate, 'Event Start': i.eventSlot||'', 'Event Time': i.eventTime||'',
      'Channel': i.channel, 'Inquiry Type': i.inquiryType, 'Status': i.status, 'Notes': i.notes||'',
      'Party Hall': i.partyHall||'', 'Area': i.area||'',
      'Lost Reason': i.status==='lost' ? lostReasonLabel(i.lostReason) : '',
      'Referred By Client ID': i.referredByClientId||'', 'Referred By': i.referredByClientId ? ((clientById(i.referredByClientId)||{}).name || i.referredByName || '') : (i.referredByName||'')
    };
  });

  var followupRows = DB.followups.slice().sort(byFollowupEventDate).map(function(f){
    var inq = DB.inquiries.find(function(x){return x.id===f.inquiryId;});
    return {
      'ID': f.id, 'Inquiry ID': f.inquiryId, 'Created At': f.createdAt,
      'Client Name': inq ? inq.name : '(inquiry deleted)', 'Due At (raw)': f.dueAt, 'Due': fmtDateTime(f.dueAt),
      'Note': f.note||'', 'Done': f.done ? 'Yes' : 'No'
    };
  });

  var bookingsRows = DB.bookings.slice().sort(byDateAsc('eventDate')).map(function(b){
    var inq = DB.inquiries.find(function(x){return x.id===b.inquiryId;});
    return {
      'ID': b.id, 'Inquiry ID': b.inquiryId||'', 'Created At': b.createdAt,
      'Booking Date': b.bookingDate, 'Event Date': b.eventDate, 'Event Type': b.eventType, 'Client ID': b.clientId||'', 'Client Name': b.name,
      'Phone': String(b.phone||''), 'Alternate Phone': String(b.altPhone||''), 'Email': inq ? (inq.email||'') : '', 'Location': b.location||'',
      'Channel': b.channel||'', 'Total Amount': Number(b.totalAmount)||0, 'Advance Amount': Number(b.advanceAmount)||0,
      'Advance Date': b.advanceDate||'', 'Paid So Far': paidSoFarAll(b), 'Balance Due': balanceDue(b),
      'Equipment ID': (b.equipmentResourceIds||[]).join(','), 'Equipment': (b.equipmentResourceIds||[]).map(resourceName).filter(Boolean).join(', '),
      'Transport ID': (b.transportResourceIds||[]).join(','), 'Transport': (b.transportResourceIds||[]).map(resourceName).filter(Boolean).join(', '),
      'Extra Resource IDs': (b.extraResourceIds||[]).join(','),
      'Extra Resources': (b.extraResourceIds||[]).map(resourceName).filter(Boolean).join(', '),
      'Status': b.status, 'Added to Calendar': b.calendarAdded ? 'Yes' : 'No', 'Notes': b.notes||'',
      'Event Start': b.startSlot||'', 'Start Time': b.startTime||'', 'Expenses': bookingCosts(b), 'Profit': bookingRevenue(b) - bookingCosts(b),
      'Party Hall': b.partyHall||'', 'Area': b.area||'', 'Discount': discountTotal(b), 'Client Pays': bookingNet(b),
      'Booked': hasPayment(b) ? 'Yes' : 'No (quote)', 'Custom Allocation': JSON.stringify(b.allocCustom||{})
    };
  });

  var paymentsRows = [];
  DB.bookings.slice().sort(byDateAsc('eventDate')).forEach(function(b){
    (b.payments||[]).slice().sort(byDateAsc('date')).forEach(function(p){
      paymentsRows.push({
        'ID': p.id, 'Booking ID': b.id,
        'Client Name': b.name, 'Event Date': b.eventDate, 'Payment Date': p.date, 'Amount': Number(p.amount)||0,
        'Method': p.method||'', 'Note': p.note||'', 'Advance': p.isAdvance ? 'Yes' : 'No'
      });
    });
  });

  var expenseRows = DB.expenses.slice().sort(byExpenseEventDate).map(function(e){
    var b = e.bookingId ? DB.bookings.find(function(x){return x.id===e.bookingId;}) : null;
    return {'ID': e.id, 'Booking ID': e.bookingId||'', 'Created At': e.createdAt||'', 'Date': e.date, 'Type': e.type, 'Amount': Number(e.amount)||0,
      'Event': b ? (b.name+' — '+b.eventType+' ('+b.eventDate+')') : 'General', 'Notes': e.note||''};
  });
  var resourceRows = DB.resources.map(function(r){
    return { 'ID': r.id, 'Created At': r.createdAt, 'Type': r.type, 'Group': resGroupLabel(r.type), 'Name': r.name, 'Notes': r.notes||'', 'Active': r.active ? 'Yes' : 'No', 'Share With Client': r.shareWithClient ? 'Yes' : 'No'};
  });

  var health = computeHealth();
  var activeBookings = liveBookings();
  var totalRevenue = activeBookings.reduce(function(sum,b){return sum+bookingNet(b);},0);
  var allCosts = spendTotals().total;
  var summaryRows = [
    [APP_NAME+' — data export'+(DB.settings.businessName ? ' · '+DB.settings.businessName : ''), ''],
    ['Exported at', new Date().toLocaleString('en-IN')],
    ['Business name', s.businessName||''],
    ['Owner name', s.ownerName||''],
    ['', ''],
    ['Total inquiries', DB.inquiries.length],
    ['Total active bookings', activeBookings.length],
    ['Total revenue (active bookings)', totalRevenue],
    ['Total expenses', allCosts],
    ['Profit after expenses', totalRevenue - allCosts],
    ['Inquiry → booking conversion', (health.convRate*100).toFixed(1)+'%'],
    ['Business health score (0-100)', health.total],
    ['', ''],
    ['Equipment total investment (₹)', Number(s.equipmentTotalInvestment)||0],
    ['Equipment replacement cycle (years)', Number(s.equipmentCycleYears)||0],
    ['Equipment first acquired (year)', s.equipmentAcquiredYear||''],
    ['Equipment recovered so far (₹)', recoveredSoFar('equipment')],
    ['Equipment payback pace vs. schedule', (paybackPace('equipment')*100).toFixed(0)+'%'],
    ['', ''],
    ['Transport total investment (₹)', Number(s.transportTotalInvestment)||0],
    ['Transport replacement cycle (years)', Number(s.transportCycleYears)||0],
    ['Transport first acquired (year)', s.transportAcquiredYear||''],
    ['Transport recovered so far (₹)', recoveredSoFar('transport')],
    ['Transport payback pace vs. schedule', (paybackPace('transport')*100).toFixed(0)+'%'],
    ['', ''],
    ['This file can be re-imported from More → Backup & restore.', ''],
    ['Do not delete or unhide the hidden ID columns/sheets — that is what makes re-import possible.', '']
  ];

  var settingsRows = [
    ['key','value'],
    ['dbCreatedAt', DB.createdAt],
    ['businessName', s.businessName||''],
    ['ownerName', s.ownerName||''],
    ['equipmentTotalInvestment', Number(s.equipmentTotalInvestment)||0],
    ['equipmentCycleYears', Number(s.equipmentCycleYears)||0],
    ['equipmentAcquiredYear', Number(s.equipmentAcquiredYear)||''],
    ['equipmentAlreadyRecovered', Number(s.equipmentAlreadyRecovered)||0],
    ['transportTotalInvestment', Number(s.transportTotalInvestment)||0],
    ['transportCycleYears', Number(s.transportCycleYears)||0],
    ['transportAcquiredYear', Number(s.transportAcquiredYear)||''],
    ['transportAlreadyRecovered', Number(s.transportAlreadyRecovered)||0],
    ['expenseTypes', JSON.stringify(s.expenseTypes||[])],
    ['calendar', JSON.stringify(s.calendar||{})],
    ['businessPhone', s.businessPhone||''], ['businessWhatsapp', s.businessWhatsapp||''], ['businessEmail', s.businessEmail||''], ['businessInstagram', s.businessInstagram||''], ['businessWebsite', s.businessWebsite||''],
    ['resourceGroups', JSON.stringify(resGroups())]
  ];
  var allocRows = [['eventType','equip','transport']].concat(
    Object.keys(s.eventTypeAlloc).map(function(et){
      var a = s.eventTypeAlloc[et];
      return [et, Number(a.equip)||0, Number(a.transport)||0];
    })
  );

  var wb = XLSX.utils.book_new();
  var wsSummary = XLSX.utils.aoa_to_sheet(summaryRows);
  wsSummary['!cols'] = [{wch:56},{wch:22}];
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Summary');

  var wsInq = XLSX.utils.json_to_sheet(inquiriesRows);
  wsInq['!cols'] = [XLSX_HIDDEN_COL,XLSX_HIDDEN_COL,{wch:12},{wch:20},{wch:13},{wch:13},{wch:20},{wch:16},{wch:16},{wch:12},{wch:10},{wch:18},{wch:13},{wch:10},{wch:30},{wch:22},{wch:14}];
  XLSX.utils.book_append_sheet(wb, wsInq, 'Inquiries');

  var wsFu = XLSX.utils.json_to_sheet(followupRows);
  wsFu['!cols'] = [XLSX_HIDDEN_COL,XLSX_HIDDEN_COL,XLSX_HIDDEN_COL,{wch:20},XLSX_HIDDEN_COL,{wch:18},{wch:26},{wch:8}];
  XLSX.utils.book_append_sheet(wb, wsFu, 'Follow-ups');

  var wsBk = XLSX.utils.json_to_sheet(bookingsRows);
  wsBk['!cols'] = [XLSX_HIDDEN_COL,XLSX_HIDDEN_COL,XLSX_HIDDEN_COL,{wch:12},{wch:12},{wch:16},{wch:20},{wch:13},{wch:13},{wch:20},{wch:16},{wch:13},{wch:12},{wch:12},{wch:12},{wch:12},{wch:12},XLSX_HIDDEN_COL,{wch:14},XLSX_HIDDEN_COL,{wch:14},XLSX_HIDDEN_COL,{wch:18},{wch:10},{wch:12},{wch:30},{wch:10},{wch:10},{wch:12},{wch:12},{wch:22},{wch:14},{wch:10},{wch:12},{wch:12},XLSX_HIDDEN_COL];
  XLSX.utils.book_append_sheet(wb, wsBk, 'Bookings');

  var wsPay = XLSX.utils.json_to_sheet(paymentsRows);
  wsPay['!cols'] = [XLSX_HIDDEN_COL,XLSX_HIDDEN_COL,{wch:20},{wch:12},{wch:12},{wch:10},{wch:12},{wch:26},{wch:8}];
  XLSX.utils.book_append_sheet(wb, wsPay, 'Payments');
  var discountRows = [];
  DB.bookings.forEach(function(b){
    (b.discounts||[]).forEach(function(d){
      discountRows.push({'ID': d.id, 'Booking ID': b.id, 'Client Name': b.name, 'Event Date': b.eventDate, 'Date': d.date, 'Amount': Number(d.amount)||0, 'Reason': d.note||''});
    });
  });
  var wsDisc = discountRows.length ? XLSX.utils.json_to_sheet(discountRows)
    : XLSX.utils.aoa_to_sheet([['ID','Booking ID','Client Name','Event Date','Date','Amount','Reason']]);
  wsDisc['!cols'] = [XLSX_HIDDEN_COL,XLSX_HIDDEN_COL,{wch:20},{wch:12},{wch:12},{wch:10},{wch:26}];
  XLSX.utils.book_append_sheet(wb, wsDisc, 'Discounts');

  var wsExp = expenseRows.length ? XLSX.utils.json_to_sheet(expenseRows)
    : XLSX.utils.aoa_to_sheet([['ID','Booking ID','Created At','Date','Type','Amount','Event','Notes']]);
  wsExp['!cols'] = [XLSX_HIDDEN_COL,XLSX_HIDDEN_COL,XLSX_HIDDEN_COL,{wch:12},{wch:18},{wch:10},{wch:34},{wch:26}];
  XLSX.utils.book_append_sheet(wb, wsExp, 'Expenses');

  var wsRes = XLSX.utils.json_to_sheet(resourceRows);
  wsRes['!cols'] = [XLSX_HIDDEN_COL,XLSX_HIDDEN_COL,{wch:12},{wch:20},{wch:26},{wch:8}];
  XLSX.utils.book_append_sheet(wb, wsRes, 'Resources');

  // Very-hidden technical sheets: not shown in Excel's normal Unhide dialog, so a casual
  // "tidy up before I send this" pass won't stumble onto them. They carry the settings and
  // per-event-type allocation needed to fully reconstruct the account on import.
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(settingsRows), '_Settings');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(allocRows), '_Alloc');
  wb.Workbook = wb.Workbook || {};
  wb.Workbook.Sheets = wb.SheetNames.map(function(name){
    return {Hidden: (name==='_Settings'||name==='_Alloc') ? 2 : 0};
  });

  withDownloads(function(downloads){
    var arr = XLSX.write(wb, {type:'array', bookType:'xlsx'});
    var blob = new Blob([arr], {type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
    var fname = 'DJEvents-export-'+todayStr()+'.xlsx';
    downloads.save({filename: fname, data: blob}).then(function(){ toast('Excel file saved'); })
      .catch(function(e){ toast('Could not save Excel file: '+(e&&e.code||'')); });
  });
}
function restoreFromFile(file){
  if(!file) return;
  var reader = new FileReader();
  reader.onload = function(){
    try{
      var parsed = JSON.parse(reader.result);
      var incoming = parsed.data || parsed; // tolerate raw data-only files too
      if(parsed.kind==='djevents-all-users-backup'){
        var ownerId = VIEW_USER ? VIEW_USER.id : (ME && ME.id);
        var entry = (parsed.users||[]).find(function(u){ return u.profile && u.profile.id===ownerId; });
        if(!entry || !entry.workspace){ toast('That all-users backup has no data for this account.'); return; }
        incoming = entry.workspace.data;
      }
      confirmModal({
        title:'Restore this backup?', warn:'This replaces ALL current data in this account with the contents of the backup file.',
        message:'Make sure this is the right file — there is no undo.', okText:'Restore', danger:true,
        onOk:function(){
          DB = migrateData(incoming);
          saveData(); toast('Backup restored'); nav('dashboard');
        }
      });
    }catch(e){ toast('That file could not be read as a backup.'); }
  };
  reader.readAsText(file);
}
function restoreFromExcelFile(file){
  if(!file) return;
  if(typeof XLSX === 'undefined'){ toast('Excel import is not available in this file.'); return; }
  var reader = new FileReader();
  reader.onload = function(){
    try{
      var data = new Uint8Array(reader.result);
      var wb = XLSX.read(data, {type:'array'});
      var need = ['Inquiries','Follow-ups','Bookings','Payments','Resources','_Settings','_Alloc'];
      var missing = need.filter(function(n){return wb.SheetNames.indexOf(n)===-1;});
      if(missing.length){
        toast('Not a DJ Events Manager Excel export — missing sheet(s): '+missing.join(', '));
        return;
      }
      function rows(name){ return XLSX.utils.sheet_to_json(wb.Sheets[name], {defval:''}); }
      function aoa(name){ return XLSX.utils.sheet_to_json(wb.Sheets[name], {header:1, defval:''}); }

      var inqRows = rows('Inquiries');
      var fuRows = rows('Follow-ups');
      var bkRows = rows('Bookings');
      var payRows = rows('Payments');
      var resRows = rows('Resources');
      var settingsAoa = aoa('_Settings');
      var allocAoa = aoa('_Alloc');

      // The hidden ID column is the tell for an unedited export — if it's gone (unhidden and
      // deleted, or this is some other spreadsheet with the same sheet names), stop rather
      // than build inquiries/bookings with missing/blank ids.
      if(inqRows.length && !('ID' in inqRows[0])){ toast("This file is missing its hidden ID column — it can't be re-imported. Re-export a fresh copy and don't edit its hidden columns/sheets."); return; }
      if(bkRows.length && !('ID' in bkRows[0])){ toast("This file is missing its hidden ID column — it can't be re-imported. Re-export a fresh copy and don't edit its hidden columns/sheets."); return; }

      var settingsMap = {};
      settingsAoa.slice(1).forEach(function(r){ if(r[0]) settingsMap[r[0]] = r[1]; });
      var eventTypeAlloc = {};
      allocAoa.slice(1).forEach(function(r){ if(r[0]) eventTypeAlloc[r[0]] = {equip:Number(r[1])||0, transport:Number(r[2])||0}; });

      var resources = resRows.map(function(r){
        return {id:String(r['ID']), createdAt:r['Created At']||nowIso(), type:r['Type']||'other', name:r['Name']||'',
          notes:r['Notes']||'', active: r['Active']!=='No', shareWithClient: r['Share With Client']==='Yes'};
      });

      var inquiries = inqRows.map(function(r){
        return {
          id:String(r['ID']), createdAt:r['Created At']||nowIso(), inquiryDate:r['Inquiry Date']||todayStr(),
          name:r['Client Name']||'', phone:String(r['Phone']||''), altPhone:String(r['Alternate Phone']||''),
          email:r['Email']||'', location:r['Location']||'', eventType:r['Event Type']||'', eventDate:r['Event Date']||'', eventSlot:String(r['Event Start']||''), eventTime:String(r['Event Time']||''),
          channel:r['Channel']||'', inquiryType:r['Inquiry Type']||'New Client', status:r['Status']||'open', notes:r['Notes']||'',
          partyHall:r['Party Hall']||'', area:r['Area']||'',
          clientId:String(r['Client ID']||''), referredByClientId:String(r['Referred By Client ID']||''), referredByName:String(r['Referred By']||''),
          lostReason: (function(v){ v = String(v||''); return !v || v==='No reason recorded' ? '' : (LOST_REASONS.indexOf(v)>-1 ? v : 'Other: '+v); })(r['Lost Reason'])
        };
      });

      var followups = fuRows.filter(function(r){return r['ID'];}).map(function(r){
        return {
          id:String(r['ID']), inquiryId:String(r['Inquiry ID']||''), createdAt:r['Created At']||nowIso(),
          dueAt:r['Due At (raw)']||new Date().toISOString(), note:r['Note']||'', done: r['Done']==='Yes'
        };
      });

      function idList(v){ return v ? String(v).split(',').map(function(x){return x.trim();}).filter(Boolean) : []; }
      var bookings = bkRows.map(function(r){
        return {
          id:String(r['ID']), inquiryId:String(r['Inquiry ID']||''), createdAt:r['Created At']||nowIso(),
          bookingDate:r['Booking Date']||todayStr(), eventDate:r['Event Date']||'', eventType:r['Event Type']||'',
          name:r['Client Name']||'', phone:String(r['Phone']||''), altPhone:String(r['Alternate Phone']||''),
          clientId:String(r['Client ID']||''),
          location:r['Location']||'', channel:r['Channel']||'',
          totalAmount:Number(r['Total Amount'])||0, advanceAmount:Number(r['Advance Amount'])||0, advanceDate:r['Advance Date']||'',
          equipmentResourceIds: idList(r['Equipment ID']),
          transportResourceIds: idList(r['Transport ID']),
          partyHall: r['Party Hall']||'', area: r['Area']||'', discounts: [],
          allocCustom: (function(){ try{ return r['Custom Allocation'] ? JSON.parse(r['Custom Allocation']) : {}; }catch(e){ return {}; } })(),
          extraResourceIds: r['Extra Resource IDs'] ? String(r['Extra Resource IDs']).split(',').map(function(x){return x.trim();}).filter(Boolean) : [],
          status:r['Status']||'confirmed', calendarAdded: r['Added to Calendar']==='Yes', notes:r['Notes']||'', payments:[],
          startSlot:String(r['Event Start']||''), startTime:String(r['Start Time']||''), endTime:''
        };
      });
      payRows.forEach(function(r){
        var b = bookings.find(function(x){return x.id===String(r['Booking ID']);});
        if(b) b.payments.push({id:String(r['ID']||uid('PAY')), amount:Number(r['Amount'])||0, date:r['Payment Date']||'', method:r['Method']||'', note:r['Note']||'', isAdvance: r['Advance']==='Yes' || r['Note']==='Advance payment'});
      });
      if(wb.SheetNames.indexOf('Discounts')>-1) rows('Discounts').forEach(function(r){
        var b = bookings.find(function(x){return x.id===String(r['Booking ID']);});
        if(b && r['ID']) b.discounts.push({id:String(r['ID']), amount:Number(r['Amount'])||0, date:r['Date']||'', note:r['Reason']||''});
      });

      var expenses = wb.SheetNames.indexOf('Expenses')>-1 ? rows('Expenses').filter(function(r){return r['ID'];}).map(function(r){
        return {id:String(r['ID']), bookingId: r['Booking ID'] ? String(r['Booking ID']) : null, createdAt:r['Created At']||nowIso(),
          date:r['Date']||todayStr(), type:r['Type']||'Miscellaneous', amount:Number(r['Amount'])||0, note:r['Notes']||''};
      }) : [];
      function jsonSetting(k, fallback){ try{ return settingsMap[k] ? JSON.parse(settingsMap[k]) : fallback; }catch(e){ return fallback; } }
      var incoming = {
        createdAt: settingsMap.dbCreatedAt || nowIso(),
        inquiries: inquiries, followups: followups, bookings: bookings, resources: resources, expenses: expenses,
        settings: {
          businessName: settingsMap.businessName || '', ownerName: settingsMap.ownerName || '',
          equipmentTotalInvestment: Number(settingsMap.equipmentTotalInvestment)||800000,
          equipmentCycleYears: Number(settingsMap.equipmentCycleYears)||4,
          equipmentAcquiredYear: Number(settingsMap.equipmentAcquiredYear)||2015,
          equipmentAlreadyRecovered: Number(settingsMap.equipmentAlreadyRecovered)||0,
          transportTotalInvestment: Number(settingsMap.transportTotalInvestment)||1100000,
          transportCycleYears: Number(settingsMap.transportCycleYears)||7,
          transportAcquiredYear: Number(settingsMap.transportAcquiredYear)||2024,
          transportAlreadyRecovered: Number(settingsMap.transportAlreadyRecovered)||0,
          eventTypeAlloc: Object.keys(eventTypeAlloc).length ? eventTypeAlloc : JSON.parse(JSON.stringify(DEFAULT_ALLOC)),
          notifPermAsked: false,
          expenseTypes: jsonSetting('expenseTypes', DEFAULT_EXPENSE_TYPES.slice()),
          calendar: jsonSetting('calendar', DB.settings.calendar),
          businessPhone: settingsMap.businessPhone || '', businessWhatsapp: settingsMap.businessWhatsapp || '', businessEmail: settingsMap.businessEmail || '', businessInstagram: settingsMap.businessInstagram || '', businessWebsite: settingsMap.businessWebsite || '',
          resourceGroups: jsonSetting('resourceGroups', RESOURCE_TYPES.map(function(t){ return {key:t.key, label:t.label, alloc:t.alloc}; }))
        }
      };

      confirmModal({
        title:'Restore this Excel export?',
        warn:'This replaces ALL current data in this account (inquiries, bookings, payments, resources) with the contents of this file. Your username and password are not changed.',
        message:'Make sure this is the right file — there is no undo.', okText:'Restore', danger:true,
        onOk:function(){
          DB = migrateData(incoming);
          saveData(); toast('Data restored from Excel'); nav('dashboard');
        }
      });
    }catch(e){ toast('That file could not be read as a DJ Events Manager Excel export.'); console.error(e); }
  };
  reader.readAsArrayBuffer(file);
}
/* ================================ INIT ================================ */
var STARTED = false;
function whenAuthReady(cb){
  if(window.ReyAuth){ cb(); return; }
  var fired = false;
  function go(){ if(!fired){ fired = true; cb(); } }
  window.addEventListener('reyauth-ready', go, {once:true});
  setTimeout(go, 5000); // never hang on the loading card if the auth helper fails to load
}
function init(){
  if(STARTED) return;
  STARTED = true;
  renderAuthScreen('loading', {sub:'Signing you in…'});
  wirePullToRefresh();
  window.addEventListener('focus', function(){ if(DB) checkFollowupsDue(false); });
  window.addEventListener('beforeunload', function(e){
    if(!SAVE_DIRTY && !SAVE_INFLIGHT) return;
    var body = JSON.stringify({data: DB, version: DATA_VERSION});
    if(SAVE_DIRTY && !SAVE_INFLIGHT && body.length < 60000){
      try{ fetch(workspaceUrl(), {method:'PUT', credentials:'same-origin', keepalive:true, headers:{'Content-Type':'application/json'}, body: body}); SAVE_DIRTY = false; }catch(err){}
    }
    if(SAVE_DIRTY || SAVE_INFLIGHT){ e.preventDefault(); e.returnValue = ''; }
  });
  document.addEventListener('visibilitychange', function(){ if(document.visibilityState==='hidden' && SAVE_DIRTY) flushSave(); });
  whenAuthReady(function(){
    var ready = window.ReyAuth ? window.ReyAuth.ready() : Promise.resolve();
    ready.then(function(){
      var cb = window.ReyAuth ? window.ReyAuth.callback() : null;
      if(cb && cb.type==='recovery'){ renderAuthScreen('newpass'); return; }
      var opts;
      if(cb && cb.type==='confirmation') opts = {tone:'ok', msg:'Email confirmed! Sign in to continue.'};
      if(cb && cb.type==='error') opts = {tone:'warn', msg:'That email link has expired or was already used. Sign in, or use "Forgot password?" to get a new link.'};
      if(window.ReyAuth) window.ReyAuth.clearCallback();
      checkSession(opts);
    });
  });
}

/* ================================ INSIGHTS ================================
   Five pages opened from the Home dashboard (and the side menu): Lead conversion, Seasonality vs capacity,
   Profit & pricing, Cash & clients, Data quality. Each metric is numbered (1–19, the numbering used in the
   BDM report) and every tile or table row drills down to the inquiries or bookings behind it.
   Event margin = booking value net of discounts − its recorded expenses − the equipment and transport charge
   for its event type (Settings → allocation); no equipment charge when the kit was rented. */
var INSIGHT_SECTIONS = [
  {key:'lead', label:'Lead Conversion', icon:'📈'},
  {key:'season', label:'Seasonality vs Capacity', icon:'📅'},
  {key:'profit', label:'Profit & Pricing', icon:'💰'},
  {key:'cash', label:'Cash & Clients', icon:'🤝'},
  {key:'quality', label:'Data Quality', icon:'🧹'}
];
var insightSection = 'lead';
var INS_DRILL = {};
// Seasonal pattern of bookings (share of an average month) from the 2017–2025 calendar analysis, and the
// planning level (bookings a year). Both can be changed on the Seasonality page.
var DEFAULT_FORECAST = {level: 91.3, si: [1.01, 1.91, 0.82, 0.88, 0.90, 1.24, 0.43, 1.21, 1.18, 0.74, 1.14, 0.54]};
var DEFAULT_ADDON_TYPES = ['dance', 'photo', 'dry ice', 'fog', '360', 'travel'];
var DEFAULT_RENT_TYPES = ['equipment rental', 'audio rent', 'rent'];
var MONTHS_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function insSettings(){
  var s = DB.settings;
  if(!s.forecast || typeof s.forecast!=='object') s.forecast = {level: DEFAULT_FORECAST.level, si: DEFAULT_FORECAST.si.slice()};
  if(!(Number(s.weddingFloor)>0)) s.weddingFloor = 12000;
  if(!(Number(s.kitSets)>0)) s.kitSets = 3;
  return s;
}
function typeMatches(type, words){ var t = String(type||'').toLowerCase(); return words.some(function(w){ return t.indexOf(w)>-1; }); }
function isRentType(t){ return typeMatches(t, DEFAULT_RENT_TYPES); }
function isAddonType(t){ return !isRentType(t) && typeMatches(t, DEFAULT_ADDON_TYPES); }
function allocFor(b){ var a = DB.settings.eventTypeAlloc && DB.settings.eventTypeAlloc[b.eventType]; return a || DEFAULT_ALLOC[b.eventType] || DEFAULT_ALLOC.Other; }
function eventEconomics(b){
  var ex = expensesFor(b.id), alloc = allocFor(b);
  var rented = ex.some(function(e){ return isRentType(e.type); });
  var addon = ex.filter(function(e){ return isAddonType(e.type); }).reduce(function(s,e){ return s+(Number(e.amount)||0); },0);
  var equip = rented ? 0 : (Number(alloc.equip)||0), trans = Number(alloc.transport)||0;
  var value = bookingNet(b), costs = expenseTotal(ex), cm = value - costs - equip - trans;
  return {b:b, value:value, costs:costs, equip:equip, trans:trans, charges:equip+trans, cm:cm, pct: value ? 100*cm/value : 0,
          rented:rented, addon:addon, hasAddon:addon>0, costed:ex.length>0};
}
function costedEvents(){ return liveBookings().map(eventEconomics).filter(function(e){ return e.costed; }); }
function sumBy(list, f){ return list.reduce(function(s,x){ return s+(Number(f(x))||0); },0); }
function medianOf(arr){ var a = arr.filter(function(x){ return isFinite(x); }).slice().sort(function(x,y){return x-y;}); if(!a.length) return null; var m = Math.floor(a.length/2); return a.length%2 ? a[m] : (a[m-1]+a[m])/2; }
function pctTxt(x, d){ return x==null || !isFinite(x) ? '—' : x.toFixed(d==null?0:d)+'%'; }
function monthKey(d){ return String(d||'').slice(0,7); }
function addMonths(ym, k){ var y = Number(ym.slice(0,4)), m = Number(ym.slice(5,7))-1+k; y += Math.floor(m/12); m = ((m%12)+12)%12; return y+'-'+('0'+(m+1)).slice(-2); }
function ymLabel(ym){ return MONTHS_SHORT[Number(ym.slice(5,7))-1]+' '+ym.slice(2,4); }
function bookingForInq(i){ return DB.bookings.find(function(b){ return b.inquiryId===i.id && isLiveBooking(b); }); }
function leadDays(i){ return (i.inquiryDate && i.eventDate) ? daysBetween(i.inquiryDate, i.eventDate) : null; }

// ---- drill-down registry: each tile/row registers what it is made of
function drill(kind, title, list, note){ var k = 'd'+Object.keys(INS_DRILL).length; INS_DRILL[k] = {kind:kind, title:title, list:list, note:note||''}; return k; }
function openInsightDrill(k){
  var d = INS_DRILL[k]; if(!d) return;
  var html = (d.note ? '<div class="hint" style="margin:0 0 10px;">'+esc(d.note)+'</div>' : '');
  if(d.kind==='inquiries') html += inquiriesTableHtml(d.list);
  else if(d.kind==='events') html += eventsMarginTableHtml(d.list);
  else html += bookingsTableHtml(d.list);
  openSheet(d.title, html);
}
function eventsMarginTableHtml(list){
  if(!list.length) return emptyState('Nothing here','No events match this metric yet.');
  var rows = list.slice().sort(function(a,b){ return a.cm - b.cm; }).map(function(e){
    var b = e.b, bad = e.cm < 0;
    return '<tr onclick="openBookingDetail(\''+b.id+'\')">' +
      '<td>'+fmtDateShort(b.eventDate)+'</td><td>'+esc(b.name)+'</td><td>'+esc(b.eventType)+'</td>' +
      '<td class="num">'+fmtMoney(e.value)+'</td><td class="num">'+fmtMoney(e.costs)+'</td><td class="num">'+fmtMoney(e.charges)+(e.rented?' <span style="opacity:.6">(rented kit)</span>':'')+'</td>' +
      '<td class="num" style="'+(bad?'color:var(--warn);font-weight:700':'')+'">'+fmtMoney(e.cm)+'</td><td class="num" style="'+(bad?'color:var(--warn);font-weight:700':'')+'">'+pctTxt(e.pct)+'</td></tr>';
  }).join('');
  var v = sumBy(list,function(e){return e.value;}), cm = sumBy(list,function(e){return e.cm;});
  return '<div style="overflow-x:auto;"><table class="dtable"><thead><tr><th>Date</th><th>Client</th><th>Event Type</th><th class="num">Value</th><th class="num">Expenses</th><th class="num">Equip.+transport charge</th><th class="num">Margin</th><th class="num">Margin %</th></tr></thead><tbody>'+rows+'</tbody>' +
    '<tfoot><tr><td colspan="8">'+list.length+' event(s) · value '+fmtMoney(v)+' · margin '+fmtMoney(cm)+' ('+pctTxt(v?100*cm/v:null)+')</td></tr></tfoot></table></div>';
}

// ---- building blocks: cards (every card carries its metric number and drills down to its records)
function insCard(no, label, val, sub, dk, opts){
  opts = opts || {};
  var click = dk ? ' onclick="openInsightDrill(\''+dk+'\')" role="button" tabindex="0"' : '';
  return '<div class="inscard'+(opts.tone?' '+opts.tone:'')+(opts.wide?' wide':'')+'"'+click+'>' +
    '<div class="ik"><span class="insno">'+no+'</span>'+esc(label)+'</div>' +
    '<div class="iv num">'+val+'</div>' +
    (sub ? '<div class="is">'+esc(sub)+'</div>' : '') + (opts.extra||'') +
    (dk ? '<div class="itap">Tap for events ›</div>' : '') + '</div>';
}
// segments: [{v, color, label}] -> a stacked bar with a small legend
function insBar(segs, legend){
  var tot = segs.reduce(function(s,x){ return s+(Number(x.v)||0); },0) || 1;
  return '<div class="ibar">'+segs.map(function(x){ return x.v>0 ? '<i style="width:'+(100*x.v/tot)+'%;background:'+x.color+'"></i>' : ''; }).join('')+'</div>' +
    (legend===false ? '' : '<div class="ilegend">'+segs.map(function(x){ return '<span><b style="background:'+x.color+'"></b>'+esc(x.label)+' '+x.v+'</span>'; }).join('')+'</div>');
}
// a single progress bar: value against a target (e.g. booked vs forecast)
function insMeter(v, target, color){
  var p = target>0 ? Math.min(100, 100*v/target) : 0;
  return '<div class="ibar"><i style="width:'+p+'%;background:'+(color||'var(--primary)')+'"></i></div>';
}
function insHead(no, title, sub){
  return '<div class="section-title"><span class="insno">'+no+'</span>'+esc(title)+'</div>'+(sub?'<div class="hint" style="margin:-4px 0 8px;">'+esc(sub)+'</div>':'');
}
function insGrid(cards){ return '<div class="insgrid">'+(cards.length ? cards.join('') : '<div class="hint">No data yet.</div>')+'</div>'; }
var C_BOOK = 'var(--good)', C_LOST = 'var(--warn)', C_OPEN = 'var(--surface3)';

// ---- other layouts (each row/bar/month/step drills down like a card)
function tapAttr(dk){ return dk ? ' onclick="openInsightDrill(\''+dk+'\')" role="button" tabindex="0"' : ''; }
function insNone(){ return '<div class="hint" style="margin:0 0 16px;">No data yet.</div>'; }
function insPanel(inner, hint){ return '<div class="inspanel">'+inner+(hint===false ? '' : '<div class="itap">'+(hint||'Tap a row for its events ›')+'</div>')+'</div>'; }
function segLegend(){
  return '<div class="ilegend" style="margin:6px 0 0;"><span><b style="background:'+C_BOOK+'"></b>Booked</span><span><b style="background:'+C_LOST+'"></b>Lost</span><span><b style="background:'+C_OPEN+'"></b>Open</span></div>';
}
// compact table: cols [{h, num, w}], rows [{cells:[html], dk}]
function insTable(cols, rows, foot){
  if(!rows.length) return insNone();
  var th = cols.map(function(c){ return '<th'+(c.num?' class="num"':'')+(c.w?' style="width:'+c.w+'"':'')+'>'+esc(c.h)+'</th>'; }).join('');
  var tb = rows.map(function(r){ return '<tr'+tapAttr(r.dk)+'>'+r.cells.map(function(x,i){ return '<td'+(cols[i].num?' class="num"':'')+'>'+x+'</td>'; }).join('')+'</tr>'; }).join('');
  return insPanel('<table class="instable"><thead><tr>'+th+'</tr></thead><tbody>'+tb+'</tbody></table>'+(foot||''));
}
// ranked bar list, always sorted highest first: items [{label, sub, v, txt, color, warn, dk}]
function insRank(items, hint){
  if(!items.length) return insNone();
  var L = items.slice().sort(function(a,b){ return (b.v||0)-(a.v||0); });
  var max = Math.max.apply(null, L.map(function(x){ return Math.abs(x.v)||0; })) || 1;
  return insPanel(L.map(function(x){
    var w = Math.max(0, Math.min(100, 100*(x.v||0)/max)), red = x.warn || x.v<0;
    return '<div class="irank"'+tapAttr(x.dk)+'><div class="il">'+esc(x.label)+(x.sub?'<small>'+esc(x.sub)+'</small>':'')+'</div>' +
      '<div class="ibar"><i style="width:'+w+'%;background:'+(x.color||'var(--primary)')+'"></i></div>' +
      '<div class="iv2"'+(red?' style="color:var(--warn)"':'')+'>'+x.txt+'</div></div>';
  }).join(''), hint);
}
// month strip: filled column = booked, dashed line = forecast. items [{label, v, fc, tag, dk}]
function insMonths(items){
  if(!items.length) return insNone();
  var top = Math.max.apply(null, items.map(function(x){ return Math.max(x.v, x.fc); }))*1.15 || 1;
  return insPanel('<div class="imonths" style="grid-template-columns:repeat('+items.length+',minmax(0,1fr))">'+items.map(function(x){
    var ok = x.v >= x.fc;
    return '<div class="imonth"'+tapAttr(x.dk)+'><div class="icol"><div class="ifill" style="height:'+(100*x.v/top)+'%;background:'+(ok?'var(--good)':'var(--primary)')+'"></div><div class="ifc" style="bottom:'+(100*x.fc/top)+'%"></div></div>' +
      '<div class="iml">'+esc(x.label)+'</div><div class="imv">'+x.v+' of '+x.fc.toFixed(1)+'</div>'+(x.tag?'<div class="imt">'+esc(x.tag)+'</div>':'')+'</div>';
  }).join('')+'</div><div class="ilegend" style="margin:0 0 2px;"><span><b style="background:var(--primary)"></b>Booked</span><span><b style="background:var(--good)"></b>At or above forecast</span><span><b style="background:none;border-top:2px dashed var(--ink-dim);height:0;width:12px;"></b>Forecast</span></div>', 'Tap a month for its bookings ›');
}
// bullet gauge: bar against an optional target line. rows [{label, v, max, target, txt, color, sub, dk}]
function insGauges(rows, hint){
  return insPanel(rows.map(function(r){
    var max = r.max||1, w = Math.max(0, Math.min(100, 100*r.v/max)), col = r.color||'var(--primary)';
    return '<div class="igauge"'+tapAttr(r.dk)+'><div class="ig1"><span>'+esc(r.label)+'</span><b style="color:'+col+'">'+r.txt+'</b></div>' +
      '<div class="itrack"><i style="width:'+w+'%;background:'+col+'"></i>'+(r.target!=null ? '<span class="itgt" style="left:'+Math.min(100,100*r.target/max)+'%"></span>' : '')+'</div>' +
      (r.sub?'<div class="isub">'+esc(r.sub)+'</div>':'')+'</div>';
  }).join(''), hint);
}
// funnel for metric 1: inquiries → decided → booked
function insFunnel(title, st, list, dtitle){
  var n = st.n||1;
  var dec = list.filter(function(i){ return i.status==='converted' || i.status==='lost'; }), bk = list.filter(function(i){ return i.status==='converted'; });
  function step(cls, label, v, txt, dk){ return '<div class="ifs '+cls+'" style="width:'+(55+45*v/n)+'%"'+tapAttr(dk)+'><span>'+label+'</span><b>'+txt+'</b></div>'; }
  return '<div class="inspanel ifunnel"><div class="ifh"><span class="insno">1</span>'+esc(title)+'</div>' +
    step('s0', 'Inquiries', st.n, st.n, drill('inquiries', dtitle, list)) +
    step('s1', 'Decided', st.dec, st.dec, drill('inquiries', dtitle+' — decided', dec)) +
    step('s2', 'Booked', st.conv, st.conv+' · '+pctTxt(st.rate), drill('inquiries', dtitle+' — booked', bk)) +
    '<div class="ifout">'+(st.n ? st.lost+' lost · '+st.open+' still open' : 'No inquiries yet')+'</div></div>';
}
// checklist with status chips; problems first. items [{label, n, dk}]
function insChecklist(items){
  var L = items.slice().sort(function(a,b){ return b.n-a.n; });
  return insPanel(L.map(function(x){
    var bad = x.n>0;
    return '<div class="icheck"'+tapAttr(bad?x.dk:null)+'><span><span class="ic" style="color:var(--'+(bad?'warn':'good')+')">'+(bad?'!':'✓')+'</span>'+esc(x.label)+'</span><span class="ichip '+(bad?'warn':'good')+'">'+(bad ? x.n+' to fix' : 'all good')+'</span></div>';
  }).join(''), 'Tap a check to open its records ›');
}

function openInsights(key){ if(key) insightSection = key; nav('insights'); }
function renderInsights(){
  var el = document.getElementById('view-insights'); if(!el) return;
  insSettings(); INS_DRILL = {};
  var sec = INSIGHT_SECTIONS.find(function(x){ return x.key===insightSection; }) || INSIGHT_SECTIONS[0];
  var body = {lead:insLead, season:insSeason, profit:insProfit, cash:insCash, quality:insQuality}[sec.key]();
  el.innerHTML =
    '<div class="hello"><h2>'+sec.icon+' '+esc(sec.label)+'</h2><p>Tap any card, row, bar or month to see the events behind it. <a href="#" onclick="nav(\'dashboard\');return false;">← Home</a></p>' +
      '<div class="qchips">' + INSIGHT_SECTIONS.map(function(x){ return '<button class="qchip'+(x.key===sec.key?' on':'')+'" onclick="openInsights(\''+x.key+'\')">'+x.icon+' '+esc(x.label)+'</button>'; }).join('') + '</div></div>' +
    body;
  el.querySelectorAll('[role=button]').forEach(function(c){ c.onkeydown = function(e){ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); c.click(); } }; });
}

// ---- 1–6 Lead conversion
function convStats(list){
  var conv = list.filter(function(i){ return i.status==='converted'; }), lost = list.filter(function(i){ return i.status==='lost'; });
  var dec = conv.length + lost.length;
  return {n:list.length, conv:conv.length, lost:lost.length, open:list.length-dec, dec:dec, rate: dec ? 100*conv.length/dec : null};
}
function monthName(ym){ return new Date(ym+'-01T00:00:00').toLocaleDateString('en-IN',{month:'long', year:'numeric'}); }
function convRow(label, sub, list, dtitle){
  var st = convStats(list);
  return {dk: drill('inquiries', dtitle, list), cells: [
    esc(label)+'<span class="sub">'+esc(sub)+'</span>',
    list.length,
    insBar([{v:st.conv,color:C_BOOK},{v:st.lost,color:C_LOST},{v:st.open,color:C_OPEN}], false)+'<span class="sub">'+st.conv+' / '+st.lost+' / '+st.open+'</span>',
    pctTxt(st.rate)
  ]};
}
var CONV_COLS = [{h:'', w:'36%'}, {h:'Leads', num:true, w:'15%'}, {h:'Booked / lost / open'}, {h:'Conv.', num:true, w:'16%'}];
function insLead(){
  var inq = DB.inquiries, m = todayStr().slice(0,7), pm = addMonths(m,-1);
  var tm = inq.filter(function(i){ return monthKey(i.inquiryDate)===m; }), lm = inq.filter(function(i){ return monthKey(i.inquiryDate)===pm; });
  var html = insHead(1, 'Conversion of decided leads', 'Booked ÷ (booked + lost), by the month the inquiry came in.') +
    '<div class="ifunnels">' +
      insFunnel('This month · '+monthName(m), convStats(tm), tm, 'Inquiries received in '+monthName(m)) +
      insFunnel('Last month · '+monthName(pm), convStats(lm), lm, 'Inquiries received in '+monthName(pm)) +
      insFunnel('All inquiries to date', convStats(inq), inq, 'All inquiries') +
    '</div>';
  // 2 channels
  var chans = {}; inq.forEach(function(i){ var c = i.channel||'(none)'; (chans[c]=chans[c]||[]).push(i); });
  var chanKeys = Object.keys(chans).sort(function(x,y){ return chans[y].length-chans[x].length; });
  html += insHead(2, 'Leads by channel', 'Value per decided lead = value of bookings ÷ (booked + lost).') +
    insTable([{h:'Channel', w:'36%'}].concat(CONV_COLS.slice(1)), chanKeys.map(function(c){
      var L = chans[c], st = convStats(L), v = sumBy(L.map(bookingForInq).filter(Boolean), bookingNet);
      return convRow(c, st.dec ? fmtMoney(v/st.dec)+' per decided lead' : 'none decided yet', L, 'Inquiries from '+c);
    }), segLegend());
  // 3 lost reasons
  var lost = inq.filter(function(i){ return i.status==='lost'; }), byR = {};
  lost.forEach(function(i){ var r = i.lostReason ? (LOST_REASONS.indexOf(i.lostReason)>-1 ? i.lostReason : 'Other') : 'No reason recorded'; (byR[r]=byR[r]||[]).push(i); });
  html += insHead(3, 'Why leads were lost', lost.length+' lost lead'+(lost.length===1?'':'s')+'.') + insRank(Object.keys(byR).map(function(r){
    var none = r==='No reason recorded';
    return {label:r, sub: pctTxt(100*byR[r].length/lost.length)+' of lost leads', v:byR[r].length, txt:byR[r].length,
      color: none ? 'var(--warn)' : 'var(--primary)', warn: none, dk: drill('inquiries','Lost — '+r, byR[r])};
  }));
  // 4 lead time: headline cards + a plain table by channel
  var withLt = inq.filter(function(i){ return leadDays(i)!=null && leadDays(i)>=0; });
  var med = medianOf(withLt.map(leadDays)), wk = withLt.filter(function(i){ return leadDays(i)<=7; });
  html += insHead(4, 'Lead time (inquiry → event)') + insGrid([
    insCard(4, 'Median lead time', med==null?'—':Math.round(med)+' days', 'from inquiry to event · '+withLt.length+' inquiries', drill('inquiries','Inquiries by lead time', withLt)),
    insCard(4, 'Event within a week', pctTxt(withLt.length?100*wk.length/withLt.length:null), wk.length+' leads needed a reply within days', drill('inquiries','Events within 7 days of the inquiry', wk), {extra: insMeter(wk.length, withLt.length)})
  ]) + insTable([{h:'Channel', w:'50%'}, {h:'Leads', num:true}, {h:'Median', num:true}], chanKeys.map(function(c){
    var L = chans[c].filter(function(i){ return leadDays(i)!=null && leadDays(i)>=0; }), md = medianOf(L.map(leadDays));
    return {dk: drill('inquiries','Lead time — '+c, L), cells: [esc(c), L.length, md==null?'—':Math.round(md)+' days']};
  }));
  // 5 inquiry type
  html += insHead(5, 'New vs repeat vs referral') + insTable([{h:'Type', w:'36%'}].concat(CONV_COLS.slice(1)), INQUIRY_TYPES.map(function(tp){
    var L = inq.filter(function(i){ return (i.inquiryType||'New Client')===tp; }), bks = L.map(bookingForInq).filter(Boolean);
    return convRow(tp, pctTxt(inq.length?100*L.length/inq.length:null)+' of leads'+(bks.length?' · avg '+fmtMoney(sumBy(bks,bookingNet)/bks.length):''), L, tp+' inquiries');
  }), segLegend());
  // 6 referrers
  var refs = {}; inq.forEach(function(i){ var k = i.referredByClientId || (i.referredByName ? 'name:'+i.referredByName : ''); if(k) (refs[k]=refs[k]||[]).push(i); });
  html += insHead(6, 'Top referrers', 'Recorded when the inquiry type is Referral.') + insRank(Object.keys(refs).sort(function(x,y){ return refs[y].length-refs[x].length; }).slice(0,8).map(function(k){
    var c = k.indexOf('name:')===0 ? null : clientById(k), lab = c ? (k+' · '+(c.name||'')) : k.replace(/^name:/,'')+' (not a client)';
    return {label:lab, sub: refs[k].filter(function(i){ return i.status==='converted'; }).length+' booked', v:refs[k].length, txt:refs[k].length, dk: drill('inquiries','Referred by '+lab, refs[k])};
  }));
  return html;
}

// ---- 7–9 Seasonality vs capacity
function insSeason(){
  var s = insSettings(), f = s.forecast, live = liveBookings(), m0 = todayStr().slice(0,7);
  function siOf(ym){ return Number(f.si[Number(ym.slice(5,7))-1])||1; }
  function fcOf(ym){ return f.level/12*siOf(ym); }
  var html = insHead(7, 'Bookings vs forecast', 'Forecast = '+f.level+' bookings a year × the month\'s seasonal index ÷ 12 (pattern from the 2017–2025 calendar).') +
    insMonths([0,1,2,3,4,5].map(function(k){
      var ym = addMonths(m0,k), L = live.filter(function(b){ return monthKey(b.eventDate)===ym; });
      return {label: ymLabel(ym), v: L.length, fc: fcOf(ym), tag: siOf(ym)>=1.15 ? 'peak' : siOf(ym)<0.8 ? 'lean' : '', dk: drill('bookings','Bookings in '+monthName(ym), L)};
    })) +
    '<div class="card" style="margin-bottom:14px;"><div class="kv"><span class="k">Planning level (bookings a year)</span><span class="v"><input type="number" id="insLevel" value="'+f.level+'" style="width:90px;"></span></div>' +
      '<div class="kv"><span class="k">Equipment sets (events on one day)</span><span class="v"><input type="number" id="insSets" value="'+(Number(s.kitSets)||3)+'" style="width:90px;"></span></div>' +
      '<div class="kv"><span class="k">Wedding price floor (₹)</span><span class="v"><input type="number" id="insFloor" value="'+(Number(s.weddingFloor)||12000)+'" style="width:90px;"></span></div>' +
      '<button class="btn ghost sm" style="margin-top:8px;" onclick="saveForecastLevel()">Save</button><div class="hint">Update the level every quarter from the bookings actually made.</div></div>';
  // 8 next 90 days
  var t = todayStr(), end = new Date(Date.now()+90*86400000).toISOString().slice(0,10);
  var next = live.filter(function(b){ return b.eventDate>=t && b.eventDate<=end; }).sort(byDateAsc('eventDate'));
  var byDay = {}; next.forEach(function(b){ (byDay[b.eventDate]=byDay[b.eventDate]||[]).push(b); });
  var sets = Number(s.kitSets)||3, days = Object.keys(byDay);
  var multi = [], over = [];
  days.forEach(function(d){ if(byDay[d].length>1) multi = multi.concat(byDay[d]); if(byDay[d].length>sets) over = over.concat(byDay[d]); });
  html += insHead(8, 'Next 90 days') + insGrid([
    insCard(8, 'Event days booked', days.length+' <small>of 90</small>', next.length+' events · '+(90-days.length)+' free days', drill('bookings','Events in the next 90 days', next), {extra: insMeter(days.length, 90)}),
    insCard(8, 'Days with 2+ events', days.filter(function(d){ return byDay[d].length>1; }).length, over.length ? 'more events than the '+sets+' equipment sets on some days' : 'all within the '+sets+' equipment sets', drill('bookings','Days with more than one event', multi), {tone: over.length?'warn':''})
  ]);
  // 9 lean months
  var lean = [];
  for(var k=0;k<12;k++){ var ym = addMonths(m0,k), mi = Number(ym.slice(5,7)); if(mi===7||mi===10||mi===12) lean.push(ym); }
  html += insHead(9, 'Lean months ahead (July, October, December)', 'Weddings are quiet then; corporate events and birthdays are not, so market those.') + insMonths(lean.map(function(ym){
    var L = live.filter(function(b){ return monthKey(b.eventDate)===ym; });
    var corp = L.filter(function(b){ return /corporate/i.test(b.eventType); }).length, bday = L.filter(function(b){ return /birthday/i.test(b.eventType); }).length;
    return {label: ymLabel(ym), v: L.length, fc: fcOf(ym), tag: corp+' corp · '+bday+' bday', dk: drill('bookings','Bookings in '+monthName(ym), L)};
  }));
  return html;
}
function saveForecastLevel(){
  var v = Number(document.getElementById('insLevel').value), k = Number(document.getElementById('insSets').value), fl = Number(document.getElementById('insFloor').value);
  if(!(v>0) || !(k>0) || !(fl>0)){ toast('Enter positive numbers'); return; }
  var s = insSettings(); s.forecast.level = v; s.kitSets = k; s.weddingFloor = fl; saveData(); renderInsights(); toast('Saved');
}

// ---- 10–15 Profit & pricing
function insProfit(){
  var s = insSettings(), floor = Number(s.weddingFloor)||12000, live = liveBookings();
  var weds = live.filter(function(b){ return /wedding/i.test(b.eventType); }), below = weds.filter(function(b){ return bookingNet(b) < floor; });
  var ev = costedEvents(), wa = ev.filter(function(e){ return e.hasAddon; }), wo = ev.filter(function(e){ return !e.hasAddon; });
  function cmPct(L){ var v = sumBy(L,function(e){return e.value;}); return v ? 100*sumBy(L,function(e){return e.cm;})/v : null; }
  var losses = ev.filter(function(e){ return e.cm<0; });
  var html = insHead(10, 'Price') + insGrid([
    insCard(10, 'Average booking value', fmtMoney(live.length?sumBy(live,bookingNet)/live.length:0), live.length+' bookings, net of discounts', drill('bookings','All bookings', live))
  ]) + insGauges([
    {label:'Weddings below '+fmtMoney(floor), v: below.length, max: weds.length||1, txt: below.length+' of '+weds.length, color: below.length?'var(--warn)':'var(--good)',
     sub: pctTxt(weds.length?100*below.length/weds.length:null)+' of weddings are under the price floor', dk: drill('bookings','Weddings below '+fmtMoney(floor), below)}
  ], 'Tap for the weddings ›');
  // 11 add-ons: uptake gauge + margin with vs without (sorted)
  var mWa = cmPct(wa), mWo = cmPct(wo);
  html += insHead(11, 'Add-ons') + insGauges([
    {label:'Events with priced add-ons', v: wa.length, max: ev.length||1, txt: pctTxt(ev.length?100*wa.length/ev.length:null), color:'var(--good)', sub: wa.length+' of '+ev.length+' costed events', dk: drill('events','Events with priced add-ons', wa)}
  ], 'Tap for the events ›') + insRank([
    {label:'With add-ons', sub: wa.length+' events', v: mWa||0, txt: pctTxt(mWa)+' margin', color:'var(--good)', dk: drill('events','Events with priced add-ons', wa)},
    {label:'Without add-ons', sub: wo.length+' events', v: mWo||0, txt: pctTxt(mWo)+' margin', color: mWo!=null && mWo<15 ? 'var(--warn)' : 'var(--primary)', warn: mWo!=null && mWo<15, dk: drill('events','Events without add-ons', wo)}
  ]);
  html += insHead(12, 'Margin per event', 'Margin = value − recorded expenses − equipment and transport charge.') + insGrid([
    insCard(12, 'Margin, all costed events', pctTxt(cmPct(ev)), fmtMoney(sumBy(ev,function(e){return e.cm;}))+' over '+ev.length+' events', drill('events','Margin per event', ev, 'Lowest margin first.')),
    insCard(12, 'Events making a loss', losses.length, losses.length ? 'lowest '+fmtMoney(Math.min.apply(null, losses.map(function(e){return e.cm;}))) : 'none', drill('events','Events making a loss', losses), {tone: losses.length?'warn':'good'})
  ]);
  // 13 by event type, highest margin first
  var types = {}; ev.forEach(function(e){ (types[e.b.eventType||'Other']=types[e.b.eventType||'Other']||[]).push(e); });
  html += insHead(13, 'Profit by event type', 'Margin % on events with at least one recorded expense, highest first.') + insRank(Object.keys(types).map(function(k){
    var L = types[k], p = cmPct(L);
    return {label:k, sub: L.length+' events · avg '+fmtMoney(sumBy(L,function(e){return e.value;})/L.length), v: p||0, txt: pctTxt(p), dk: drill('events', k+' events', L)};
  }));
  // 14 capital coverage at the planning level
  var N = Number(s.forecast.level)||91, ownShare = ev.length ? ev.filter(function(e){ return !e.rented; }).length/ev.length : 1;
  function cov(kind){
    var K = Number(kind==='equipment'? s.equipmentTotalInvestment : s.transportTotalInvestment)||0, T = Number(kind==='equipment'? s.equipmentCycleYears : s.transportCycleYears)||1;
    var charges = live.map(function(b){ var e = eventEconomics(b); return kind==='equipment' ? e.equip : e.trans; });
    var avg = charges.length ? sumBy(charges,function(x){return x;})/charges.length : 0, need = (K/T)/(N*(kind==='equipment'?ownShare:1));
    return {avg:avg, need:need, ratio: need ? avg/need : 0};
  }
  var ce = cov('equipment'), ct = cov('transport'), evAll = live.map(eventEconomics);
  function covRow(label, c, title){
    return {label:label, v:c.ratio, max:2, target:1, txt:c.ratio.toFixed(2)+'×', color: c.ratio<1?'var(--warn)':'var(--good)',
      sub: fmtMoney(c.avg)+' charged vs '+fmtMoney(c.need)+' needed per booking', dk: drill('events', title, evAll)};
  }
  html += insHead(14, 'Vehicle and kit coverage', 'Average charge per booking against what replacement needs at '+N+' bookings a year. The line marks 1.00× = fully paid for; the scale runs to 2×.') +
    insGauges([covRow('Vehicle', ct, 'Transport charge per booking'), covRow('Equipment', ce, 'Equipment charge per booking')], 'Tap for the charge on each booking ›');
  // 15 rented kit
  var rented = ev.filter(function(e){ return e.rented; });
  html += insHead(15, 'Rented kit') + insGrid([
    insCard(15, 'Events on rented kit', rented.length, 'margin '+pctTxt(cmPct(rented))+' vs '+pctTxt(cmPct(ev.filter(function(e){ return !e.rented; })))+' on own kit', drill('events','Events on rented kit', rented))
  ]);
  return html;
}

// ---- 16–18 Cash & clients
function insCash(){
  var live = liveBookings(), t = todayStr();
  var advPct = live.filter(function(b){ return bookingNet(b)>0; }).map(function(b){ return 100*(Number(b.advanceAmount)||0)/bookingNet(b); });
  var noAdv = live.filter(function(b){ return !(Number(b.advanceAmount)>0); });
  var html = insHead(16, 'Advances') + insGrid([
    insCard(16, 'Median advance', pctTxt(medianOf(advPct)), 'of the booking value', drill('bookings','Bookings and their advance', live)),
    insCard(16, 'Booked without an advance', noAdv.length+' <small>of '+live.length+'</small>', 'take an advance on every booking', drill('bookings','Bookings without an advance', noAdv), {tone: noAdv.length?'warn':'good'})
  ]);
  var over = live.filter(function(b){ return b.eventDate && b.eventDate < t && balanceDue(b)>0; });
  var buckets = [['0–30 days',0,30],['31–60 days',31,60],['Over 60 days',61,100000]];
  html += insHead(17, 'Overdue balances', over.length+' booking(s) · '+fmtMoney(sumBy(over,balanceDue))+' still to collect after the event date.') +
    insTable([{h:'Since the event', w:'44%'}, {h:'Bookings', num:true}, {h:'To collect', num:true}], buckets.map(function(bk){
      var L = over.filter(function(b){ var d = daysBetween(b.eventDate, t); return d>=bk[1] && d<=bk[2]; }), amt = sumBy(L,balanceDue);
      return {dk: drill('bookings','Overdue — '+bk[0]+' after the event', L), cells: [esc(bk[0]), L.length, '<span style="'+(amt>0 && bk[1]>30 ? 'color:var(--warn);font-weight:700' : '')+'">'+fmtMoney(amt)+'</span>']};
    }));
  var dir = clientDirectory(), back = dir.filter(function(c){ return c.bookings>1; });
  var val = {}; live.forEach(function(b){ if(b.clientId) val[b.clientId] = (val[b.clientId]||0) + bookingNet(b); });
  html += insHead(18, 'Client base') + insGrid([
    insCard(18, 'Clients', dir.length, 'distinct client IDs', drill('inquiries','All inquiries', DB.inquiries)),
    insCard(18, 'Returning clients', back.length, 'clients with 2 or more bookings', drill('bookings','Bookings of returning clients', live.filter(function(b){ return back.some(function(c){ return c.id===b.clientId; }); })))
  ]) + '<div class="hint" style="margin:-6px 0 6px;">Top clients by booking value</div>' +
    insRank(Object.keys(val).sort(function(x,y){ return val[y]-val[x]; }).slice(0,6).map(function(id){
      var c = clientById(id), L = live.filter(function(b){ return b.clientId===id; });
      return {label: id+' · '+(c?c.name:''), sub: L.length+' booking'+(L.length===1?'':'s'), v: val[id], txt: fmtMoney(val[id]), dk: drill('bookings', id+' · '+(c?c.name:''), L)};
    }));
  return html;
}

// ---- 19 Data quality
function insQuality(){
  var t = todayStr(), live = liveBookings();
  var checks = [
    ['Past events with no expenses recorded', 'bookings', live.filter(function(b){ return b.eventDate && b.eventDate < t && !expensesFor(b.id).length; })],
    ['Inquiries with no channel', 'inquiries', DB.inquiries.filter(function(i){ return !i.channel; })],
    ['Lost inquiries with no reason', 'inquiries', DB.inquiries.filter(function(i){ return i.status==='lost' && !i.lostReason; })],
    ['Inquiry dated after its booking', 'inquiries', DB.inquiries.filter(function(i){ var b = DB.bookings.find(function(x){ return x.inquiryId===i.id; }); return b && i.inquiryDate && b.bookingDate && i.inquiryDate > b.bookingDate; })],
    ['Inquiries without a client ID', 'inquiries', DB.inquiries.filter(function(i){ return !i.clientId; })],
    ['Bookings without a client ID', 'bookings', DB.bookings.filter(function(b){ return !b.clientId; })],
    ['Bookings with no event date', 'bookings', live.filter(function(b){ return !b.eventDate; })],
    ['Past events still marked confirmed', 'bookings', live.filter(function(b){ return b.status==='confirmed' && b.eventDate && b.eventDate < t; })]
  ];
  var bad = checks.filter(function(c){ return c[2].length; }).length;
  return insHead(19, 'Records to fix', bad ? (bad===1 ? '1 check needs' : bad+' checks need')+' attention; fixing them keeps every metric accurate.' : 'All checks pass.') +
    insChecklist(checks.map(function(c){ return {label:c[0], n:c[2].length, dk: drill(c[1], c[0], c[2])}; }));
}
renderers.insights = renderInsights;

// expose functions used by inline HTML handlers
window.nav = nav; window.openInquiryForm = openInquiryForm; window.openInquiryDetail = openInquiryDetail;
window.markFollowupDone = markFollowupDone; window.markInquiryLost = markInquiryLost; window.editLostReason = editLostReason;
window.openFollowupForm = openFollowupForm; window.openGoogleDay = openGoogleDay; window.toggleDoneFollowups = toggleDoneFollowups; window.openConvertForm = openConvertForm;
window.openBookingDetail = openBookingDetail; window.saveAllocation = saveAllocation;
window.openPaymentForm = openPaymentForm; window.setBookingStatus = setBookingStatus; window.cancelBooking = cancelBooking;
window.openResourceForm = openResourceForm; window.deleteResource = deleteResource;
window.saveBizSettings = saveBizSettings; window.saveCapitalSettings = saveCapitalSettings; window.saveAllocSettings = saveAllocSettings;
window.requestNotifNow = requestNotifNow; window.lockApp = lockApp; window.clearSampleData = clearSampleData;
window.resetAppFromMore = resetAppFromMore; window.exportDataBackup = exportDataBackup;
window.openAdminUsers = openAdminUsers; window.openAdminUser = openAdminUser; window.adminUserAction = adminUserAction;
window.adminResetPassword = adminResetPassword; window.adminDeleteUser = adminDeleteUser; window.openAdminRequests = openAdminRequests;
window.adminResolveRequest = adminResolveRequest; window.openUserWorkspace = openUserWorkspace; window.exitUserWorkspace = exitUserWorkspace;
window.openChangePassword = openChangePassword;
window.exportExcelBackup = exportExcelBackup;
window.restoreFromFile = restoreFromFile; window.restoreFromExcelFile = restoreFromExcelFile; window.closeSheet = closeSheet; window.setBookingFilter = setBookingFilter;
window.openTileDetail = openTileDetail; window.openInsights = openInsights; window.openInsightDrill = openInsightDrill; window.saveForecastLevel = saveForecastLevel;
window.openSearchSheet = openSearchSheet;
window.fabAction = fabAction; window.editInquiry = editInquiry; window.openBookingEditForm = openBookingEditForm;
window.openCalendar = openCalendar; window.testCalendar = testCalendar; window.saveCalendarSettings = saveCalendarSettings;
window.openExpenseForm = openExpenseForm; window.openExpenseTypes = openExpenseTypes; window.removeExpenseType = removeExpenseType;
window.openSpendSummary = openSpendSummary; window.openEventSpend = openEventSpend;
window.openDiscountForm = openDiscountForm; window.refreshNow = refreshNow; window.toggleMenu = toggleMenu; window.closeDrawers = closeDrawers;
window.openQuickActions = openQuickActions; window.openAllUsersBackup = openAllUsersBackup; window.downloadAllUsersBackup = downloadAllUsersBackup; window.reopenInquiry = reopenInquiry;
window.openClientConfirmation = openClientConfirmation; window.openTeaserPoster = openTeaserPoster; window.openResGroupForm = openResGroupForm;

document.addEventListener('DOMContentLoaded', init);
if(document.readyState==='complete' || document.readyState==='interactive') setTimeout(init, 0);
})();
