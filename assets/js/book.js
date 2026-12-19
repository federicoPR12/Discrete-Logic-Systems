/* Booking page. Talks to the booking API (window.DLS_API). With no API set, the
   form runs in preview mode and sends nothing. Names and phone numbers are only
   ever sent in a POST body: never in a URL, never to analytics, never logged. */
(function () {
  'use strict';
  var S = JSON.parse(document.getElementById('book-strings').textContent);
  var LANG = S.lang;
  var LOCALE = LANG === 'es' ? 'es' : 'en-US';
  var API = (window.DLS_API || '').replace(/\/$/, '');
  var LP = window.libphonenumber;
  var DRAFT_KEY = 'dls_booking_draft';
  var BUSINESS_TZ = 'America/New_York';

  var $ = function (id) { return document.getElementById(id); };
  var form = $('booking-form');
  var daysEl = $('days');
  var timesEl = $('times');
  var tzSel = $('tz');
  var ccSel = $('cc');
  var submitBtn = $('submit-btn');
  var notice = $('mode-notice');

  var state = { mode: null, slots: [], callMinutes: 15, tz: guessTz(), manageToken: null, restoring: true };

  /* ---------- helpers ---------- */
  function guessTz() {
    try { return Intl.DateTimeFormat().resolvedOptions().timeZone || BUSINESS_TZ; } catch (e) { return BUSINESS_TZ; }
  }
  function fmt(ms, opts) { return new Intl.DateTimeFormat(LOCALE, Object.assign({ timeZone: state.tz }, opts)).format(new Date(ms)); }
  function dayKey(ms) { return new Intl.DateTimeFormat('en-CA', { timeZone: state.tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ms)); }
  function tzLabel(tz) {
    var long = '';
    try {
      var parts = new Intl.DateTimeFormat(LOCALE, { timeZone: tz, timeZoneName: 'long' }).formatToParts(new Date());
      parts.forEach(function (p) { if (p.type === 'timeZoneName') long = p.value; });
    } catch (e) {}
    return long ? long + ' (' + tz.replace(/_/g, ' ') + ')' : tz;
  }
  function el(tag, attrs, text) {
    var n = document.createElement(tag);
    for (var k in attrs || {}) n.setAttribute(k, attrs[k]);
    if (text != null) n.textContent = text;
    return n;
  }

  /* ---------- draft: keeps entries when switching language ---------- */
  function saveDraft() {
    if (state.restoring) return;
    var slot = form.querySelector('input[name="slot"]:checked');
    var d = { name: $('name').value, cc: ccSel.value, phone: $('phone').value, companyType: $('companyType').value, slot: slot ? slot.value : '', tz: state.tz };
    try { sessionStorage.setItem(DRAFT_KEY, JSON.stringify(d)); } catch (e) {}
  }
  window.dlsSaveDraft = saveDraft;
  function readDraft() { try { return JSON.parse(sessionStorage.getItem(DRAFT_KEY) || 'null'); } catch (e) { return null; } }
  function clearDraft() { try { sessionStorage.removeItem(DRAFT_KEY); } catch (e) {} }

  /* ---------- time zone + country code selects ---------- */
  function fillTz() {
    var zones = [];
    try { zones = Intl.supportedValuesOf('timeZone'); } catch (e) {}
    if (zones.indexOf(state.tz) < 0) zones.unshift(state.tz);
    if (zones.indexOf(BUSINESS_TZ) < 0) zones.unshift(BUSINESS_TZ);
    zones.forEach(function (z) { tzSel.appendChild(el('option', { value: z }, z.replace(/_/g, ' '))); });
    tzSel.value = state.tz;
    $('tz-shown').textContent = S.tzShown + ' ' + tzLabel(state.tz) + '.';
  }
  function fillCountries() {
    var names;
    try { names = new Intl.DisplayNames([LOCALE], { type: 'region' }); } catch (e) { names = null; }
    var list = (LP ? LP.getCountries() : ['US']).map(function (c) {
      var code = LP ? LP.getCountryCallingCode(c) : '1';
      return { c: c, code: code, name: (names && names.of(c)) || c };
    });
    list.sort(function (a, b) { return a.name.localeCompare(b.name, LOCALE); });
    list.forEach(function (x) { ccSel.appendChild(el('option', { value: x.c }, x.name + ' (+' + x.code + ')')); });
    var region = ((navigator.language || 'en-US').split('-')[1] || '').toUpperCase();
    ccSel.value = list.some(function (x) { return x.c === region; }) ? region : 'US';
  }

  /* ---------- slots ---------- */
  function zonedToUtc(y, m, d, h, mi, tz) {
    var guess = Date.UTC(y, m - 1, d, h, mi);
    function off(ms) {
      var p = {};
      new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
        .formatToParts(new Date(ms)).forEach(function (x) { p[x.type] = +x.value; });
      return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - Math.floor(ms / 60000) * 60000;
    }
    return guess - off(guess - off(guess));
  }
  function previewSlots() {
    // Example times only (Mon–Fri, 9:00–17:00 Eastern), used when booking is not connected.
    var out = [], now = Date.now();
    for (var i = 1; out.length < 160 && i < 30; i++) {
      var d = new Date(now + i * 86400e3);
      var y = d.getUTCFullYear(), m = d.getUTCMonth() + 1, day = d.getUTCDate();
      var noon = zonedToUtc(y, m, day, 12, 0, BUSINESS_TZ);
      var wd = new Intl.DateTimeFormat('en-US', { timeZone: BUSINESS_TZ, weekday: 'short' }).format(new Date(noon));
      if (wd === 'Sat' || wd === 'Sun') continue;
      for (var t = 9 * 60; t + 15 <= 17 * 60; t += 30) out.push(new Date(zonedToUtc(y, m, day, Math.floor(t / 60), t % 60, BUSINESS_TZ)).toISOString());
    }
    return out;
  }

  function renderDays(keepSlot) {
    daysEl.textContent = '';
    timesEl.textContent = '';
    var byDay = {};
    state.slots.forEach(function (iso) {
      var k = dayKey(Date.parse(iso));
      (byDay[k] = byDay[k] || []).push(iso);
    });
    state.byDay = byDay;
    var keys = Object.keys(byDay).sort();
    if (!keys.length) { timesEl.appendChild(el('p', { class: 'muted' }, S.noSlots)); return; }
    var wantDay = keepSlot && state.slots.indexOf(keepSlot) >= 0 ? dayKey(Date.parse(keepSlot)) : null;
    keys.forEach(function (k) {
      var first = Date.parse(byDay[k][0]);
      var id = 'day-' + k;
      var wrap = el('div', { class: 'chip' });
      var input = el('input', { type: 'radio', name: 'day', id: id, value: k });
      var span = el('span');
      span.appendChild(el('b', null, fmt(first, { weekday: 'short' })));
      span.appendChild(document.createTextNode(fmt(first, { day: 'numeric', month: 'short' })));
      var label = el('label', { for: id, class: 'sr-only' }, fmt(first, { weekday: 'long', day: 'numeric', month: 'long' }));
      input.setAttribute('aria-label', label.textContent);
      wrap.appendChild(input); wrap.appendChild(span);
      daysEl.appendChild(wrap);
      if (k === wantDay) input.checked = true;
    });
    var checked = daysEl.querySelector('input:checked');
    if (checked) renderTimes(checked.value, keepSlot);
    else timesEl.appendChild(el('p', { class: 'muted small' }, S.pickDayFirst));
  }

  function renderTimes(k, keepSlot) {
    timesEl.textContent = '';
    var list = state.byDay[k] || [];
    if (!list.length) { timesEl.appendChild(el('p', { class: 'muted' }, S.noTimes)); return; }
    list.forEach(function (iso, i) {
      var id = 'slot-' + k + '-' + i;
      var wrap = el('div', { class: 'chip' });
      var input = el('input', { type: 'radio', name: 'slot', id: id, value: iso });
      input.setAttribute('aria-label', fmt(Date.parse(iso), { weekday: 'long', day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' }));
      var span = el('span', null, fmt(Date.parse(iso), { hour: 'numeric', minute: '2-digit' }));
      if (iso === keepSlot) input.checked = true;
      wrap.appendChild(input); wrap.appendChild(span);
      timesEl.appendChild(wrap);
    });
  }

  function currentSlot() { var s = form.querySelector('input[name="slot"]:checked'); return s ? s.value : ''; }

  function setMode(mode) {
    state.mode = mode;
    var html = { preview: S.previewNotice, request: S.requestNotice, unavailable: S.unavailableNotice }[mode];
    if (html) { notice.innerHTML = html; notice.hidden = false; notice.classList.toggle('warn', mode === 'unavailable'); }
    else notice.hidden = true;
    if (!state.manageToken) {
      submitBtn.textContent = mode === 'request' ? S.submitRequest : mode === 'preview' ? S.submitPreview : S.submitBook;
      $('booking-panel').hidden = mode === 'unavailable';
    }
  }

  function loadSlots(keepSlot) {
    if (!API) {
      state.slots = previewSlots();
      setMode('preview');
      renderDays(keepSlot);
      return Promise.resolve();
    }
    timesEl.textContent = S.loading;
    return fetch(API + '/api/availability', { credentials: 'omit' })
      .then(function (r) { if (!r.ok) throw new Error('http'); return r.json(); })
      .then(function (data) {
        state.slots = data.slots || [];
        state.callMinutes = data.callMinutes || 15;
        setMode(data.mode === 'preview' ? 'preview' : data.mode);
        renderDays(keepSlot);
      })
      .catch(function () { state.slots = []; setMode('unavailable'); renderDays(); });
  }

  /* ---------- validation ---------- */
  var FIELDS = ['slot', 'name', 'phone', 'companyType'];
  function clearErrors() {
    FIELDS.forEach(function (f) { $(f + '-error').textContent = ''; });
    ['name', 'phone', 'cc', 'companyType'].forEach(function (id) { $(id).removeAttribute('aria-invalid'); });
    daysEl.removeAttribute('aria-invalid');
    $('form-error').textContent = '';
    $('error-summary').hidden = true;
  }
  function showErrors(errs) {
    var summary = $('error-summary');
    var ul = summary.querySelector('ul');
    ul.textContent = '';
    var target = { slot: 'days', name: 'name', phone: 'phone', companyType: 'companyType' };
    FIELDS.forEach(function (f) {
      if (!errs[f]) return;
      $(f + '-error').textContent = errs[f];
      if (f === 'slot') daysEl.setAttribute('aria-invalid', 'true');
      else $(f).setAttribute('aria-invalid', 'true');
      var li = el('li'); var a = el('a', { href: '#' + target[f] }, errs[f]);
      a.addEventListener('click', function (e) {
        e.preventDefault();
        var t = f === 'slot' ? (form.querySelector('input[name="slot"]') || form.querySelector('input[name="day"]')) : $(target[f]);
        if (t) t.focus();
      });
      li.appendChild(a); ul.appendChild(li);
    });
    summary.hidden = false;
    summary.focus();
  }
  function validate() {
    var errs = {}, out = {};
    out.slot = currentSlot();
    if (!out.slot) errs.slot = S.errors.slot;
    var name = $('name').value.normalize('NFC').trim().replace(/\s+/g, ' ');
    if (!name) errs.name = S.errors.name_required;
    else if (name.length > 100) errs.name = S.errors.name_too_long;
    else if (!/\p{L}/u.test(name) || /[<>{}\\]/.test(name)) errs.name = S.errors.name_invalid;
    out.name = name;
    var raw = $('phone').value.trim();
    if (!raw) errs.phone = S.errors.phone_required;
    else {
      var p = LP ? (raw.charAt(0) === '+' ? LP.parsePhoneNumberFromString(raw) : LP.parsePhoneNumberFromString(raw, ccSel.value)) : null;
      if (LP && (!p || !p.isValid())) errs.phone = S.errors.phone_invalid;
      else out.phone = p ? p.number : raw;
    }
    out.companyType = $('companyType').value;
    if (!out.companyType) errs.companyType = S.errors.companyType_required;
    return { errs: errs, out: out };
  }

  /* ---------- confirmation ---------- */
  function details(dl, startIso, status) {
    dl.textContent = '';
    var ms = Date.parse(startIso);
    var rows = [
      [S.dtDate, fmt(ms, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })],
      [S.dtTime, fmt(ms, { hour: 'numeric', minute: '2-digit' })],
      [S.dtZone, tzLabel(state.tz)],
      [S.dtLength, state.callMinutes + ' ' + S.minutes],
    ];
    if (status === 'pending') rows.push([LANG === 'es' ? 'Estado' : 'Status', S.pendingStatus]);
    rows.forEach(function (r) { dl.appendChild(el('dt', null, r[0])); dl.appendChild(el('dd', null, r[1])); });
  }
  function showConfirmation(status, startIso, token) {
    $('booking-panel').hidden = true;
    notice.hidden = true;
    var panel = $('confirm-panel');
    $('confirm-title').textContent = status === 'confirmed' ? S.confirmedTitle : status === 'pending' ? S.pendingTitle : S.previewTitle;
    $('confirm-lead').textContent = status === 'confirmed' ? S.confirmedLead : status === 'pending' ? S.pendingLead : S.previewLead;
    details($('confirm-details'), startIso, status);
    var m = $('confirm-manage');
    m.textContent = '';
    if (token) {
      var link = location.origin + location.pathname + '#manage=' + token;
      m.appendChild(el('p', null, S.manageHelp));
      var inputId = 'manage-link';
      m.appendChild(el('label', { for: inputId, class: 'sr-only' }, S.manageHelp));
      var inp = el('input', { type: 'text', id: inputId, readonly: '', value: link });
      m.appendChild(inp);
      var copy = el('button', { type: 'button', class: 'btn btn-quiet mt-2' }, S.copyLink);
      var status2 = el('p', { role: 'status', class: 'small muted' });
      copy.addEventListener('click', function () {
        inp.select();
        (navigator.clipboard ? navigator.clipboard.writeText(link) : Promise.reject()).then(function () { status2.textContent = S.copied; }, function () { document.execCommand && document.execCommand('copy'); status2.textContent = S.copied; });
      });
      m.appendChild(copy); m.appendChild(status2);
    }
    m.appendChild(el('p', { class: 'small muted' }, S.manageEmail));
    panel.hidden = false;
    panel.focus();
    panel.scrollIntoView({ block: 'start' });
  }

  /* ---------- submit ---------- */
  function errorFor(code) { return S.errors[code] || S.errors.generic; }

  function post(path, body) {
    return fetch(API + path, { method: 'POST', credentials: 'omit', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { return { status: r.status, data: d }; }); });
  }

  function busy(on, label) {
    submitBtn.disabled = on;
    submitBtn.setAttribute('aria-busy', on ? 'true' : 'false');
    submitBtn.textContent = on ? S.sending : label;
  }

  function onSubmit(e) {
    e.preventDefault();
    clearErrors();
    if (state.manageToken) return onReschedule();
    var v = validate();
    if (Object.keys(v.errs).length) { showErrors(v.errs); return; }
    if (state.mode === 'preview') { showConfirmation('preview', v.out.slot, null); return; }
    var label = submitBtn.textContent;
    busy(true, label);
    post('/api/book', {
      slot: v.out.slot, name: v.out.name, phone: v.out.phone, companyType: v.out.companyType,
      lang: LANG, tz: state.tz, website: $('website').value,
    }).then(function (res) {
      busy(false, label);
      if (res.status === 201) { clearDraft(); showConfirmation(res.data.status, res.data.start, res.data.token); return; }
      var code = res.data && res.data.error;
      if (code === 'invalid' && res.data.fields) {
        var errs = {};
        Object.keys(res.data.fields).forEach(function (f) {
          var c = res.data.fields[f];
          if (f === 'slot') errs.slot = S.errors.slot;
          else if (FIELDS.indexOf(f) >= 0) errs[f] = S.errors[f + '_' + c] || S.errors.generic;
          else $('form-error').textContent = S.errors.generic;
        });
        if (Object.keys(errs).length) showErrors(errs);
        return;
      }
      if (code === 'slot_unavailable') {
        showErrors({ slot: S.errors.slot_unavailable });
        loadSlots();
        return;
      }
      $('form-error').textContent = errorFor(code);
      if (code === 'calendar_unavailable' || code === 'delivery_failed') loadSlots(v.out.slot);
    }).catch(function () { busy(false, label); $('form-error').textContent = S.errors.network; });
  }

  /* ---------- manage (reschedule / cancel) ---------- */
  function onReschedule() {
    var slot = currentSlot();
    if (!slot) { showErrors({ slot: S.errors.slot }); return; }
    busy(true, S.saveNewTime);
    post('/api/reschedule', { token: state.manageToken, slot: slot }).then(function (res) {
      busy(false, S.saveNewTime);
      if (res.status === 200) {
        $('booking-panel').hidden = true;
        details($('manage-details'), res.data.start, res.data.status);
        $('manage-status').textContent = S.rescheduled;
        $('manage-panel').hidden = false;
        $('manage-panel').focus();
        return;
      }
      var code = res.data && res.data.error;
      if (code === 'slot_unavailable') { showErrors({ slot: S.errors.slot_unavailable }); loadSlots(); return; }
      $('form-error').textContent = errorFor(code);
    }).catch(function () { busy(false, S.saveNewTime); $('form-error').textContent = S.errors.network; });
  }

  function startManage(token) {
    state.manageToken = token;
    $('booking-panel').hidden = true;
    var panel = $('manage-panel');
    panel.hidden = false;
    if (!API) { $('manage-error').textContent = S.errors.not_configured; return; }
    post('/api/manage', { token: token }).then(function (res) {
      if (res.status !== 200) {
        try { sessionStorage.removeItem('dls_manage_token'); } catch (e) {}
        $('manage-error').textContent = errorFor(res.data && res.data.error); addBookNew(); return;
      }
      details($('manage-details'), res.data.start, res.data.status);
      if (res.data.past) { $('manage-error').textContent = S.errors.past; return; }
      var actions = $('manage-actions');
      var resBtn = el('button', { type: 'button', class: 'btn btn-primary' }, S.manageReschedule);
      var canBtn = el('button', { type: 'button', class: 'btn btn-quiet' }, S.manageCancel);
      resBtn.addEventListener('click', function () {
        panel.hidden = true;
        $('booking-panel').hidden = false;
        $('details-fieldset').hidden = true; // details are already on file
        form.querySelector('.privacy-note').hidden = true;
        submitBtn.textContent = S.saveNewTime;
        var first = form.querySelector('input[name="day"]');
        if (first) first.focus();
      });
      canBtn.addEventListener('click', function () {
        actions.textContent = '';
        actions.appendChild(el('p', { class: 'mt-0' }, S.cancelQuestion));
        var yes = el('button', { type: 'button', class: 'btn btn-primary' }, S.manageConfirmCancel);
        var no = el('button', { type: 'button', class: 'btn btn-quiet' }, S.manageKeep);
        yes.addEventListener('click', function () {
          yes.disabled = true;
          post('/api/cancel', { token: token }).then(function (r) {
            actions.textContent = '';
            if (r.status === 200) {
              try { sessionStorage.removeItem('dls_manage_token'); } catch (e) {}
              $('manage-status').textContent = S.cancelled; addBookNew();
            }
            else $('manage-error').textContent = errorFor(r.data && r.data.error);
          }).catch(function () { yes.disabled = false; $('manage-error').textContent = S.errors.network; });
        });
        no.addEventListener('click', function () { actions.textContent = ''; actions.appendChild(resBtn); actions.appendChild(canBtn); resBtn.focus(); });
        actions.appendChild(yes); actions.appendChild(no);
        yes.focus();
      });
      actions.appendChild(resBtn); actions.appendChild(canBtn);
    }).catch(function () { $('manage-error').textContent = S.errors.network; });
  }
  function addBookNew() {
    var a = el('a', { href: location.pathname, class: 'btn btn-quiet' }, S.bookAnother);
    a.addEventListener('click', function () { try { sessionStorage.removeItem('dls_manage_token'); } catch (e) {} });
    $('manage-actions').appendChild(a);
  }

  /* ---------- wire up ---------- */
  fillTz();
  fillCountries();
  var draft = readDraft();
  if (draft) {
    if (draft.tz) { state.tz = draft.tz; tzSel.value = draft.tz; $('tz-shown').textContent = S.tzShown + ' ' + tzLabel(state.tz) + '.'; }
    $('name').value = draft.name || '';
    if (draft.cc) ccSel.value = draft.cc;
    $('phone').value = draft.phone || '';
    $('companyType').value = draft.companyType || '';
  }

  // The private reschedule link is read once, then moved out of the address bar
  // into this tab's session storage (so switching language keeps it).
  var m = /^#manage=([A-Za-z0-9_-]{43})$/.exec(location.hash);
  var manageToken = m ? m[1] : null;
  try {
    if (manageToken) sessionStorage.setItem('dls_manage_token', manageToken);
    else manageToken = sessionStorage.getItem('dls_manage_token');
  } catch (e) {}
  if (m) history.replaceState(null, '', location.pathname);
  if (manageToken) startManage(manageToken);

  loadSlots(draft && draft.slot).then(function () { state.restoring = false; });

  daysEl.addEventListener('change', function (e) { if (e.target.name === 'day') { renderTimes(e.target.value); saveDraft(); } });
  timesEl.addEventListener('change', saveDraft);
  tzSel.addEventListener('change', function () {
    var keep = currentSlot();
    state.tz = tzSel.value;
    $('tz-shown').textContent = S.tzShown + ' ' + tzLabel(state.tz) + '.';
    renderDays(keep);
    saveDraft();
  });
  ['name', 'phone', 'cc', 'companyType'].forEach(function (id) { $(id).addEventListener('input', saveDraft); $(id).addEventListener('change', saveDraft); });
  form.addEventListener('submit', onSubmit);
})();
