(async () => {
  if (location.hostname !== 'train.mantisx.com' || typeof user_pk === 'undefined' || typeof user_sk === 'undefined') {
    alert('Open https://train.mantisx.com, sign in, wait for your home page to load, then click this bookmark again.');
    return;
  }
  if (window.__mxBusy) return;
  window.__mxBusy = true;
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;top:16px;right:16px;z-index:99999;background:#fff;color:#111;border:2px solid #0969da;border-radius:10px;padding:14px 18px;font:14px system-ui,sans-serif;box-shadow:0 6px 24px #0004;max-width:340px';
  const say = (h) => { box.innerHTML = '<b>MantisX trace export</b><br>' + h; };
  document.body.appendChild(box);
  const ck = (document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/) || [])[1] || '';
  const post = (url, body) => fetch(url, {
    method: 'POST', credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json', 'X-CSRFToken': ck },
    body: JSON.stringify(Object.assign({ user_pk: user_pk, user_secret_key: user_sk }, body))
  }).then((r) => { if (!r.ok) throw new Error(url + ' returned HTTP ' + r.status); return r.json(); });
  try {
    say('Finding sessions…');
    const hist = await post('/session-history', {
      profiled_user_pk: user_pk, highlights: false, type: 'pistol',
      start_date: new Date(2010, 0, 1), end_date: new Date(Date.now() + 864e5)
    });
    const list = (hist.sessions || []).sort((a, b) => (a.date < b.date ? -1 : 1));
    if (!list.length) throw new Error('No pistol/rifle sessions found for this account.');
    const out = [];
    const failed = [];
    for (let i = 0; i < list.length; i++) {
      say('Downloading session ' + (i + 1) + ' of ' + list.length + '…');
      try {
        const d = await post('/get-session', { session_pk: list[i].pk });
        if (d && d.session) out.push(d.session); else failed.push(list[i].pk);
      } catch (e) { failed.push(list[i].pk); }
    }
    const shots = out.reduce((n, s) => n + ((s.shots || []).length), 0);
    const file = { source: 'MantisX get-session', exported: new Date().toISOString(), sessions: out };
    if (window.__mxTest) { window.__mxResult = { sessions: out.length, shots: shots, failed: failed.length, first: out.length ? out[0].date : null, last: out.length ? out[out.length - 1].date : null, hasTraces: out.every((s) => (s.shots || []).every((h) => Array.isArray(h.pitch) && h.pitch.length > 0)) }; say('Test run finished.'); setTimeout(() => box.remove(), 3000); return; }
    const name = 'mantisx-traces-' + new Date().toISOString().slice(0, 10) + '.json';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([JSON.stringify(file)], { type: 'application/json' }));
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    say('Done: ' + out.length + ' sessions, ' + shots + ' shots saved as <b>' + name + '</b>.' + (failed.length ? '<br>' + failed.length + ' session(s) could not be downloaded.' : '') + '<br>Open it in the MantisX Trace Analyzer with Load JSON.<br><a href="#" id="mxClose">Close</a>');
    box.querySelector('#mxClose').onclick = (e) => { e.preventDefault(); box.remove(); };
  } catch (e) {
    say('<span style="color:#b00">Export failed: ' + String(e.message || e) + '</span><br>MantisX may have changed its site.<br><a href="#" id="mxClose">Close</a>');
    box.querySelector('#mxClose').onclick = (ev) => { ev.preventDefault(); box.remove(); };
  } finally { window.__mxBusy = false; }
})();
