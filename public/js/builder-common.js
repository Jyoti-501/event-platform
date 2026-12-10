// Shared helpers for the three builders. Everything is built with DOM APIs (never innerHTML),
// so user text can never be interpreted as markup.
window.BX = (function () {
  function h(tag, attrs) {
    var el = document.createElement(tag);
    attrs = attrs || {};
    Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v === false || v === null || v === undefined) return;
      if (k === 'class') el.className = v;
      else if (k.indexOf('on') === 0) el.addEventListener(k.slice(2), v);
      else if (k === 'value') el.value = v;
      else if (v === true) el.setAttribute(k, '');
      else el.setAttribute(k, v);
    });
    for (var i = 2; i < arguments.length; i++) append(el, arguments[i]);
    return el;
  }
  function append(el, c) {
    if (c === null || c === undefined || c === false) return;
    if (Array.isArray(c)) return c.forEach(function (x) { append(el, x); });
    el.appendChild(c.nodeType ? c : document.createTextNode(String(c)));
  }

  var statusEl = document.getElementById('status');
  var dirty = false;
  function setStatus(text, kind) {
    if (!statusEl) return;
    statusEl.textContent = text;
    statusEl.className = 'status-text' + (kind ? ' ' + kind : '');
  }
  function markDirty() {
    dirty = true;
    setStatus('Unsaved changes', '');
  }
  window.addEventListener('beforeunload', function (e) {
    if (dirty) { e.preventDefault(); e.returnValue = ''; }
  });

  function toast(msg) {
    var t = h('div', { class: 'toast', role: 'status' }, msg);
    document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 2200);
  }

  // POST JSON and show progress on the save button.
  function save(url, payload, btn) {
    var label = btn.textContent;
    btn.setAttribute('aria-busy', 'true');
    btn.disabled = true;
    setStatus('Saving…', '');
    return fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      credentials: 'same-origin',
      body: JSON.stringify(payload),
    })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (data) { return { ok: r.ok, status: r.status, data: data }; });
      })
      .then(function (res) {
        if (res.ok) {
          dirty = false;
          setStatus('All changes saved', 'ok');
          toast('Saved ✓');
          return true;
        }
        if (res.status === 401) { setStatus('Your session expired. Please log in again.', 'err'); return false; }
        setStatus(res.data.error || 'Could not save. Please try again.', 'err');
        return false;
      })
      .catch(function () { setStatus('Network error. Check your connection and try again.', 'err'); return false; })
      .then(function (ok) { btn.removeAttribute('aria-busy'); btn.disabled = false; btn.textContent = label; return ok; });
  }

  function uid(prefix) { return prefix + Math.random().toString(36).slice(2, 8); }

  function move(arr, i, dir) {
    var j = i + dir;
    if (j < 0 || j >= arr.length) return false;
    var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    return true;
  }

  function moveButtons(arr, i, rerender) {
    return [
      h('button', { type: 'button', class: 'icon-btn', title: 'Move up', 'aria-label': 'Move up', disabled: i === 0, onclick: function () { if (move(arr, i, -1)) { markDirty(); rerender(); } } }, '↑'),
      h('button', { type: 'button', class: 'icon-btn', title: 'Move down', 'aria-label': 'Move down', disabled: i === arr.length - 1, onclick: function () { if (move(arr, i, 1)) { markDirty(); rerender(); } } }, '↓'),
    ];
  }

  function readData() { return JSON.parse(document.getElementById('builder-data').textContent); }

  return { h: h, save: save, uid: uid, move: move, moveButtons: moveButtons, markDirty: markDirty, setStatus: setStatus, readData: readData, toast: toast };
})();
