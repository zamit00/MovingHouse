/* מעבר דירה – ניהול משימות | app.js */
(() => {
  'use strict';

  const KEY = 'moveTasks.v1', FKEY = 'moveTasks.filter', NKEY = 'moveTasks.notified';

  const CATS = {
    bills:     { n: 'חשבונות ותשתיות',    c: '#2563eb' },
    inspect:   { n: 'קבלת הדירה ובדיקות', c: '#7c3aed' },
    vaad:      { n: 'ועד בית',             c: '#0d9488' },
    clean:     { n: 'ניקיון והדברה',       c: '#059669' },
    furniture: { n: 'ריהוט וציוד',         c: '#d97706' },
    moving:    { n: 'הובלה ואריזה',        c: '#db2777' },
    contract:  { n: 'חוזה וביטחונות',      c: '#4f46e5' },
    admin:     { n: 'ניירת ושינוי כתובת',  c: '#0891b2' },
    other:     { n: 'אחר',                 c: '#64748b' }
  };
  const STATUS = { todo: 'לביצוע', progress: 'בתהליך', waiting: 'ממתין לגורם חיצוני', done: 'הושלם' };
  const CAT_ORDER = Object.keys(CATS), ST_ORDER = Object.keys(STATUS);

  const DEFAULTS = [
    ['bills', 'העברת חשבון החשמל על שמי', 'להכין: חוזה שכירות, צילום ת״ז וקריאת מונה מיום הכניסה'],
    ['bills', 'חיבור לחברת הגז / העברת חוזה הגז', 'לברר מי הספק בבניין ואם נדרשת בדיקת תקינות'],
    ['bills', 'העברת חשבון המים על שמי (תאגיד המים)', 'לצרף קריאת מונה מים מיום הכניסה'],
    ['bills', 'רישום לארנונה בעירייה (חילופי מחזיקים)', 'לצרף חוזה שכירות; לבדוק זכאות להנחות'],
    ['bills', 'הזמנת אינטרנט / טלוויזיה ותיאום טכנאי', ''],
    ['bills', 'סגירת חשבונות בדירה הקודמת', 'חשמל, מים, גז, ארנונה – כולל קריאות מונים ביום העזיבה'],
    ['bills', 'הגדרת הוראות קבע לחשבונות', ''],
    ['inspect', 'צילום קריאת מונה החשמל בכניסה', 'לצלם עם תאריך ולשמור'],
    ['inspect', 'צילום קריאת מונה המים בכניסה', ''],
    ['inspect', 'צילום קריאת מונה הגז בכניסה', ''],
    ['inspect', 'תיעוד מצב הדירה בתמונות ובווידאו', 'קירות, רצפה, מטבח, חדרי רחצה – לשלוח עותק למשכיר'],
    ['inspect', 'בדיקת ברזים, ניקוזים ונזילות', ''],
    ['inspect', 'בדיקת לוח חשמל, שקעים ומפסק פחת', ''],
    ['inspect', 'בדיקת דוד המים והמזגנים', ''],
    ['inspect', 'בדיקת חלונות, תריסים, דלתות ומנעולים', ''],
    ['inspect', 'החלפת צילינדר בדלת הכניסה', ''],
    ['vaad', 'יצירת קשר עם ועד הבית', 'לקבל טלפון של נציג הוועד'],
    ['vaad', 'בירור גובה דמי ועד ואופן התשלום', 'מה כלול: ניקיון, מעלית, גינון'],
    ['vaad', 'קבלת קוד כניסה / שלט חניה / מפתח מחסן', ''],
    ['vaad', 'בירור נהלי הבניין', 'פינוי אשפה, שעות שקט, שימוש במעלית בהובלה'],
    ['clean', 'ניקיון יסודי לפני הכניסה', ''],
    ['clean', 'ביצוע הדברה', 'לתאם לפני הכנסת הרהיטים'],
    ['clean', 'ניקוי מזגנים ופילטרים', ''],
    ['clean', 'ניקיון אחרי ההובלה', ''],
    ['furniture', 'מדידת החדרים לפני רכישת רהיטים', ''],
    ['furniture', 'לקנות בסיס מיטה', ''],
    ['furniture', 'לקנות ארון', ''],
    ['furniture', 'וילונות ותאורה', ''],
    ['furniture', 'ציוד בסיסי למטבח ולבית', ''],
    ['furniture', 'תיאום הרכבת רהיטים', ''],
    ['moving', 'קבלת הצעות מחיר מחברות הובלה', ''],
    ['moving', 'הזמנת מוביל ותיאום תאריך', ''],
    ['moving', 'קניית קרטונים וחומרי אריזה', ''],
    ['moving', 'אריזה לפי חדרים וסימון קרטונים', ''],
    ['moving', 'הכנת תיק ליום הראשון', 'מסמכים, מטענים, כלי רחצה, בגדים להחלפה'],
    ['contract', 'חתימה על חוזה השכירות', ''],
    ['contract', 'מסירת ערבות / צ׳קים לביטחון', ''],
    ['contract', 'ביטוח תכולה לדירה', ''],
    ['contract', 'תיאום מסירת מפתחות עם המשכיר', ''],
    ['admin', 'עדכון כתובת במשרד הפנים', ''],
    ['admin', 'עדכון כתובת בבנק, בקופת החולים ובביטוחים', ''],
    ['admin', 'הפניית דואר מהכתובת הקודמת', ''],
    ['admin', 'עדכון כתובת אצל המעסיק ובאתרי קניות', '']
  ];

  /* ---------- utils ---------- */
  const $ = id => document.getElementById(id);
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const todayStr = () => ymd(new Date());
  const addDays = (s, n) => { const [y, m, d] = s.split('-').map(Number); return ymd(new Date(y, m - 1, d + n)); };
  const uid = () => (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2);
  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = s => String(s).replace(/[&<>"']/g, ch => ESC[ch]);
  const DF = new Intl.DateTimeFormat('he-IL', { weekday: 'short', day: 'numeric', month: 'short' });
  const DFY = new Intl.DateTimeFormat('he-IL', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

  function dateLabel(s) {
    const t = todayStr();
    if (s === t) return 'היום';
    if (s === addDays(t, 1)) return 'מחר';
    if (s === addDays(t, -1)) return 'אתמול';
    const [y, m, d] = s.split('-').map(Number);
    return (y === new Date().getFullYear() ? DF : DFY).format(new Date(y, m - 1, d));
  }

  function isOverdue(t, now = new Date()) {
    if (t.status === 'done' || !t.date) return false;
    const today = ymd(now);
    if (t.date < today) return true;
    return t.date === today && !!t.time && t.time < `${pad(now.getHours())}:${pad(now.getMinutes())}`;
  }

  /* ---------- storage ---------- */
  function normalize(t) {
    if (!t || typeof t.title !== 'string' || !t.title.trim()) return null;
    const now = Date.now();
    return {
      id: String(t.id || uid()),
      title: t.title.trim().slice(0, 120),
      cat: CATS[t.cat] ? t.cat : 'other',
      status: STATUS[t.status] ? t.status : 'todo',
      date: /^\d{4}-\d{2}-\d{2}$/.test(t.date) ? t.date : '',
      time: /^\d{2}:\d{2}$/.test(t.time) ? t.time : '',
      notes: String(t.notes || '').slice(0, 2000),
      created: +t.created || now,
      updated: +t.updated || now
    };
  }
  const seed = () => { const now = Date.now(); return DEFAULTS.map(([cat, title, notes], i) => ({ id: uid(), title, cat, notes, status: 'todo', date: '', time: '', created: now + i, updated: now + i })); };
  function load() {
    try {
      const a = JSON.parse(localStorage.getItem(KEY));
      if (Array.isArray(a)) return a.map(normalize).filter(Boolean);
    } catch { /* ignore */ }
    return seed();
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(tasks)); }
    catch { toast('שגיאה בשמירה – ייתכן שהאחסון מלא'); }
  }

  const DEF_FILTER = { q: '', cat: 'all', status: 'all', range: 'all', from: '', to: '', sort: 'date' };
  let filter = { ...DEF_FILTER };
  try { Object.assign(filter, JSON.parse(localStorage.getItem(FKEY)) || {}); } catch { /* ignore */ }
  const saveFilter = () => { try { localStorage.setItem(FKEY, JSON.stringify(filter)); } catch { /* ignore */ } };

  let tasks = load();
  if (!localStorage.getItem(KEY)) save();
  const byId = id => tasks.find(t => t.id === id);

  /* ---------- elements ---------- */
  const el = {};
  ['stats', 'chips', 'list', 'q', 'fStatus', 'fRange', 'fFrom', 'fTo', 'fSort', 'clearFilters', 'filters',
   'filtersToggle', 'fCount', 'addBtn', 'fab', 'menuBtn', 'menuList', 'dlg', 'form', 'dlgTitle', 'delBtn',
   'importFile', 'toast'].forEach(id => { el[id] = $(id); });
  const F = n => el.form.elements.namedItem(n);

  const catOpts = Object.entries(CATS).map(([k, v]) => `<option value="${k}">${v.n}</option>`).join('');
  const stOpts = Object.entries(STATUS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
  F('cat').innerHTML = catOpts;
  F('status').innerHTML = stOpts;

  /* ---------- filtering ---------- */
  function visible() {
    const today = todayStr(), q = filter.q.trim().toLowerCase();
    let from = '', to = '';
    if (filter.range === 'today') from = to = today;
    else if (filter.range === 'week') { from = today; to = addDays(today, 6); }
    else if (filter.range === 'custom') { from = filter.from; to = filter.to; }
    const now = new Date();
    return tasks.filter(t => {
      if (filter.cat !== 'all' && t.cat !== filter.cat) return false;
      if (filter.status === 'open') { if (t.status === 'done') return false; }
      else if (filter.status !== 'all' && t.status !== filter.status) return false;
      if (filter.range === 'nodate' && t.date) return false;
      if (filter.range === 'overdue' && !isOverdue(t, now)) return false;
      if ((from || to) && (!t.date || (from && t.date < from) || (to && t.date > to))) return false;
      if (q && !t.title.toLowerCase().includes(q) && !t.notes.toLowerCase().includes(q)) return false;
      return true;
    }).sort(cmp);
  }

  const byDate = (a, b) => (!a.date - !b.date) || (a.date + (a.time || '99')).localeCompare(b.date + (b.time || '99')) || a.created - b.created;
  function cmp(a, b) {
    const dn = (a.status === 'done') - (b.status === 'done');
    if (filter.sort === 'cat') return CAT_ORDER.indexOf(a.cat) - CAT_ORDER.indexOf(b.cat) || dn || byDate(a, b);
    if (filter.sort === 'status') return ST_ORDER.indexOf(a.status) - ST_ORDER.indexOf(b.status) || byDate(a, b);
    return dn || byDate(a, b);
  }
  function groupOf(t, now) {
    if (filter.sort === 'cat') return CATS[t.cat].n;
    if (filter.sort === 'status') return STATUS[t.status];
    if (t.status === 'done') return 'הושלמו';
    if (isOverdue(t, now)) return 'באיחור';
    return t.date ? dateLabel(t.date) : 'ללא מועד';
  }

  /* ---------- render ---------- */
  function card(t, now) {
    const late = isOverdue(t, now), c = CATS[t.cat], done = t.status === 'done';
    const due = t.date
      ? `<span class="due${late ? ' is-late' : ''}"><svg class="ic"><use href="#i-cal"/></svg>${esc(dateLabel(t.date))}${t.time ? ' · ' + t.time : ''}</span>` : '';
    return `<article class="card st-${t.status}${late ? ' is-late' : ''}" data-id="${esc(t.id)}" style="--cat:${c.c}">
<button class="chk" type="button" data-act="toggle" aria-pressed="${done}" aria-label="${done ? 'סמן כלא הושלם' : 'סמן כהושלם'}"><svg class="ic"><use href="#i-check"/></svg></button>
<div class="card__main" data-act="edit" role="button" tabindex="0" aria-label="עריכת ${esc(t.title)}">
<h3 class="card__title">${esc(t.title)}</h3>
<div class="card__meta"><span class="tag">${c.n}</span>${due}</div>
${t.notes ? `<p class="card__notes">${esc(t.notes)}</p>` : ''}
</div>
<div class="card__side">
<select class="status" data-act="status" aria-label="סטטוס">${stOpts.replace(`value="${t.status}"`, `value="${t.status}" selected`)}</select>
${t.date ? '<button class="btn btn--ghost btn--icon btn--sm" type="button" data-act="ics" title="הוספה ליומן" aria-label="הוספה ליומן"><svg class="ic"><use href="#i-bell"/></svg></button>' : ''}
</div></article>`;
  }

  function renderList() {
    const list = visible(), now = new Date();
    if (!list.length) {
      el.list.innerHTML = `<div class="empty"><b>אין משימות להצגה</b>${tasks.length ? 'נסו לשנות את הסינון' : 'הוסיפו משימה ראשונה'}</div>`;
      return;
    }
    const groups = new Map();
    for (const t of list) { const g = groupOf(t, now); (groups.get(g) || groups.set(g, []).get(g)).push(t); }
    let h = '';
    for (const [g, arr] of groups) {
      h += `<h2 class="grp${g === 'באיחור' ? ' grp--late' : ''}">${esc(g)}<span>${arr.length}</span></h2>`;
      for (const t of arr) h += card(t, now);
    }
    el.list.innerHTML = h;
  }

  function renderStats() {
    const c = { todo: 0, progress: 0, waiting: 0, done: 0 }, now = new Date();
    let late = 0;
    for (const t of tasks) { c[t.status]++; if (isOverdue(t, now)) late++; }
    const total = tasks.length, pct = total ? Math.round(c.done / total * 100) : 0;
    const active = filter.range === 'overdue' ? 'overdue' : filter.status;
    const kpi = (k, label, n, cls = '') =>
      `<button type="button" class="kpi ${cls}${active === k ? ' is-active' : ''}" data-kpi="${k}"><b>${n}</b><span>${label}</span></button>`;
    el.stats.innerHTML =
      `<div class="prog"><div class="prog__bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div><span><b>${pct}%</b> הושלמו</span></div>
<div class="kpis">${kpi('all', 'סה״כ', total)}${kpi('open', 'פתוחות', total - c.done)}${kpi('progress', 'בתהליך', c.progress)}${kpi('waiting', 'ממתינות', c.waiting)}${kpi('done', 'הושלמו', c.done)}${kpi('overdue', 'באיחור', late, 'kpi--late')}</div>`;
    lastLate = late;
  }

  function renderChips() {
    const counts = {};
    for (const t of tasks) if (t.status !== 'done') counts[t.cat] = (counts[t.cat] || 0) + 1;
    let h = `<button type="button" class="chip${filter.cat === 'all' ? ' is-active' : ''}" data-cat="all" aria-pressed="${filter.cat === 'all'}">כל הנושאים</button>`;
    for (const [k, v] of Object.entries(CATS)) {
      if (k === 'other' && !tasks.some(t => t.cat === 'other')) continue;
      h += `<button type="button" class="chip${filter.cat === k ? ' is-active' : ''}" data-cat="${k}" aria-pressed="${filter.cat === k}" style="--c:${v.c}"><i></i>${v.n}<small>${counts[k] || 0}</small></button>`;
    }
    el.chips.innerHTML = h;
  }

  function syncControls() {
    el.q.value = filter.q; el.fStatus.value = filter.status; el.fRange.value = filter.range;
    el.fFrom.value = filter.from; el.fTo.value = filter.to; el.fSort.value = filter.sort;
    const n = (filter.cat !== 'all') + (filter.status !== 'all') + (filter.range !== 'all') + !!filter.q;
    el.fCount.textContent = n || '';
    el.fCount.hidden = !n;
  }

  let lastLate = 0;
  function renderAll() { renderStats(); renderChips(); renderList(); syncControls(); }
  function commit() { save(); renderAll(); }
  function setFilter(patch) { Object.assign(filter, patch); saveFilter(); renderAll(); }

  /* ---------- toast ---------- */
  let toastT;
  function toast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => el.toast.classList.remove('show'), 2600);
  }

  /* ---------- dialog ---------- */
  function openDlg(t) {
    el.form.reset();
    const d = t || { id: '', title: '', cat: filter.cat !== 'all' ? filter.cat : 'other', status: 'todo', date: '', time: '', notes: '' };
    el.dlgTitle.textContent = t ? 'עריכת משימה' : 'משימה חדשה';
    el.delBtn.hidden = !t;
    F('tid').value = d.id;
    ['title', 'cat', 'status', 'date', 'time', 'notes'].forEach(k => { F(k).value = d[k]; });
    F('date').setCustomValidity('');
    el.dlg.showModal();
    if (!t) F('title').focus();
  }

  el.form.addEventListener('submit', e => {
    e.preventDefault();
    const data = {
      title: F('title').value.trim(), cat: F('cat').value, status: F('status').value,
      date: F('date').value, time: F('time').value, notes: F('notes').value.trim()
    };
    if (!data.title) { F('title').value = ''; F('title').reportValidity(); return; }
    if (data.time && !data.date) { F('date').setCustomValidity('יש לבחור תאריך כאשר מוגדרת שעה'); F('date').reportValidity(); return; }
    const id = F('tid').value, now = Date.now();
    const t = id && byId(id);
    if (t) Object.assign(t, data, { updated: now });
    else tasks.push({ id: uid(), ...data, created: now, updated: now });
    commit();
    el.dlg.close();
    toast(t ? 'המשימה עודכנה' : 'המשימה נוספה');
  });
  F('date').addEventListener('input', () => F('date').setCustomValidity(''));
  F('time').addEventListener('input', () => F('date').setCustomValidity(''));

  el.delBtn.addEventListener('click', () => {
    const id = F('tid').value;
    if (!id || !confirm('למחוק את המשימה? לא ניתן לשחזר.')) return;
    tasks = tasks.filter(t => t.id !== id);
    commit();
    el.dlg.close();
    toast('המשימה נמחקה');
  });
  el.dlg.addEventListener('click', e => {
    if (e.target === el.dlg || e.target.closest('[data-close]')) el.dlg.close();
  });

  /* ---------- calendar (.ics) ---------- */
  const icsEsc = s => s.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1');
  const compact = s => s.replace(/-/g, '');
  function icsEvent(t) {
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    let when;
    if (t.time) {
      const [y, mo, d] = t.date.split('-').map(Number), [h, m] = t.time.split(':').map(Number);
      const end = new Date(y, mo - 1, d, h + 1, m);
      when = `DTSTART:${compact(t.date)}T${t.time.replace(':', '')}00\r\nDTEND:${compact(ymd(end))}T${pad(end.getHours())}${pad(end.getMinutes())}00`;
    } else {
      when = `DTSTART;VALUE=DATE:${compact(t.date)}\r\nDTEND;VALUE=DATE:${compact(addDays(t.date, 1))}`;
    }
    return ['BEGIN:VEVENT', `UID:${t.id}@move-tasks`, `DTSTAMP:${stamp}`, when,
      `SUMMARY:${icsEsc(t.title)}`, t.notes && `DESCRIPTION:${icsEsc(t.notes)}`, `CATEGORIES:${icsEsc(CATS[t.cat].n)}`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsEsc(t.title)}`, t.time ? 'TRIGGER:-PT30M' : 'TRIGGER:PT9H', 'END:VALARM',
      'END:VEVENT'].filter(Boolean).join('\r\n');
  }
  const icsWrap = body => `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//move-tasks//HE\r\nCALSCALE:GREGORIAN\r\n${body}\r\nEND:VCALENDAR\r\n`;

  function download(name, text, type) {
    const url = URL.createObjectURL(new Blob([text], { type }));
    const a = Object.assign(document.createElement('a'), { href: url, download: name });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /* ---------- browser notifications ---------- */
  let notified;
  try { notified = new Set(JSON.parse(localStorage.getItem(NKEY)) || []); } catch { notified = new Set(); }
  function checkReminders() {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const now = new Date(), today = ymd(now), nowMin = now.getHours() * 60 + now.getMinutes();
    let changed = false;
    for (const t of tasks) {
      if (t.status === 'done' || t.date !== today) continue;
      const key = `${t.id}|${t.date}|${t.time}`;
      if (notified.has(key)) continue;
      if (t.time) { const [h, m] = t.time.split(':').map(Number); if (h * 60 + m - 15 > nowMin) continue; }
      try { new Notification('תזכורת: ' + t.title, { body: t.time ? `היום בשעה ${t.time}` : 'מתוכנן להיום', tag: key, lang: 'he', dir: 'rtl' }); }
      catch { toast('תזכורת: ' + t.title); }
      notified.add(key); changed = true;
    }
    if (changed) { try { localStorage.setItem(NKEY, JSON.stringify([...notified].slice(-300))); } catch { /* ignore */ } }
  }

  /* ---------- events ---------- */
  el.list.addEventListener('click', e => {
    const btn = e.target.closest('[data-act]');
    if (!btn || btn.dataset.act === 'status') return;
    const t = byId(btn.closest('.card').dataset.id);
    if (!t) return;
    if (btn.dataset.act === 'toggle') {
      t.status = t.status === 'done' ? 'todo' : 'done'; t.updated = Date.now();
      commit();
      if (t.status === 'done') toast('כל הכבוד! המשימה הושלמה');
    } else if (btn.dataset.act === 'edit') openDlg(t);
    else if (btn.dataset.act === 'ics') download('move-task.ics', icsWrap(icsEvent(t)), 'text/calendar;charset=utf-8');
  });
  el.list.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('.card__main')) {
      e.preventDefault();
      const t = byId(e.target.closest('.card').dataset.id);
      if (t) openDlg(t);
    }
  });
  el.list.addEventListener('change', e => {
    if (!e.target.matches('.status')) return;
    const t = byId(e.target.closest('.card').dataset.id);
    if (t) { t.status = e.target.value; t.updated = Date.now(); commit(); toast(`הסטטוס עודכן: ${STATUS[t.status]}`); }
  });

  el.chips.addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (b) setFilter({ cat: b.dataset.cat }); });
  el.stats.addEventListener('click', e => {
    const b = e.target.closest('[data-kpi]');
    if (!b) return;
    const k = b.dataset.kpi;
    setFilter(k === 'overdue' ? { status: 'all', range: 'overdue', from: '', to: '' }
      : { status: k, range: filter.range === 'overdue' ? 'all' : filter.range });
  });

  let qT;
  el.q.addEventListener('input', () => { clearTimeout(qT); qT = setTimeout(() => setFilter({ q: el.q.value }), 160); });
  el.fStatus.addEventListener('change', () => setFilter({ status: el.fStatus.value }));
  el.fSort.addEventListener('change', () => setFilter({ sort: el.fSort.value }));
  el.fRange.addEventListener('change', () => {
    const r = el.fRange.value;
    setFilter(r === 'custom' ? { range: r } : { range: r, from: '', to: '' });
    if (r === 'custom') el.fFrom.focus();
  });
  const onDates = () => {
    let from = el.fFrom.value, to = el.fTo.value;
    if (from && to && from > to) [from, to] = [to, from];
    setFilter({ from, to, range: from || to ? 'custom' : 'all' });
  };
  el.fFrom.addEventListener('change', onDates);
  el.fTo.addEventListener('change', onDates);
  el.clearFilters.addEventListener('click', () => setFilter({ ...DEF_FILTER, sort: filter.sort }));
  el.filtersToggle.addEventListener('click', () => {
    const open = el.filters.classList.toggle('is-open');
    el.filtersToggle.setAttribute('aria-expanded', open);
  });

  el.addBtn.addEventListener('click', () => openDlg());
  el.fab.addEventListener('click', () => openDlg());

  const closeMenu = () => { el.menuList.hidden = true; el.menuBtn.setAttribute('aria-expanded', 'false'); };
  el.menuBtn.addEventListener('click', e => {
    e.stopPropagation();
    el.menuList.hidden = !el.menuList.hidden;
    el.menuBtn.setAttribute('aria-expanded', String(!el.menuList.hidden));
  });
  document.addEventListener('click', e => { if (!el.menuList.hidden && !e.target.closest('.menu')) closeMenu(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  el.menuList.addEventListener('click', async e => {
    const b = e.target.closest('[data-menu]');
    if (!b) return;
    closeMenu();
    switch (b.dataset.menu) {
      case 'ics': {
        const dated = tasks.filter(t => t.date && t.status !== 'done');
        if (!dated.length) return toast('אין משימות פתוחות עם תאריך');
        download('move-tasks.ics', icsWrap(dated.map(icsEvent).join('\r\n')), 'text/calendar;charset=utf-8');
        return toast(`יוצאו ${dated.length} משימות ליומן`);
      }
      case 'notify': {
        if (!('Notification' in window)) return toast('הדפדפן אינו תומך בהתראות');
        const p = await Notification.requestPermission();
        if (p === 'granted') { toast('התראות הופעלו (כשהאפליקציה פתוחה)'); checkReminders(); }
        else toast('ההרשאה להתראות לא אושרה');
        return;
      }
      case 'export':
        download(`move-tasks-${todayStr()}.json`, JSON.stringify({ app: 'move-tasks', version: 1, exported: new Date().toISOString(), tasks }, null, 2), 'application/json');
        return toast('הגיבוי נשמר');
      case 'import':
        return el.importFile.click();
      case 'reset':
        if (!confirm('לאפס את כל המשימות לרשימת ברירת המחדל? כל השינויים יימחקו.')) return;
        tasks = seed(); commit(); return toast('הרשימה אופסה');
    }
  });

  el.importFile.addEventListener('change', async () => {
    const f = el.importFile.files[0];
    el.importFile.value = '';
    if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      const list = (Array.isArray(data) ? data : data.tasks).map(normalize).filter(Boolean);
      if (!list.length) throw new Error('empty');
      if (!confirm(`לייבא ${list.length} משימות? המשימות הקיימות יוחלפו.`)) return;
      tasks = list; commit(); toast('הגיבוי יובא בהצלחה');
    } catch { toast('קובץ גיבוי לא תקין'); }
  });

  // סנכרון בין לשוניות
  window.addEventListener('storage', e => { if (e.key === KEY) { tasks = load(); renderAll(); } });

  // בדיקה כל דקה: תזכורות + עדכון "באיחור"
  setInterval(() => {
    checkReminders();
    if (document.hidden) return;
    const now = new Date();
    if (tasks.reduce((n, t) => n + isOverdue(t, now), 0) !== lastLate) renderAll();
  }, 60000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { checkReminders(); renderAll(); } });

  renderAll();
  checkReminders();
})();
