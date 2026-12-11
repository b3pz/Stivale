(() => {
  const { challenge, goal, game } = document.currentScript.dataset;
  const target = Number(goal);
  const prefix = 'b3pz:game-challenge:v1:' + game + ':';
  const events = new Set();
  function restore() {
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key?.startsWith(prefix)) events.add(key.slice(prefix.length));
      }
    } catch {}
  }
  restore();
  const panel = document.createElement('details');
  panel.style.cssText = 'position:fixed;bottom:max(4px,env(safe-area-inset-bottom));right:4px;z-index:2147483646;background:#171728;color:#fff;border:1px solid #9398b0;border-radius:6px;padding:4px 8px;max-width:min(86vw,340px);font:13px/1.35 system-ui;text-align:left';
  const summary = document.createElement('summary');
  summary.style.cursor = 'pointer';
  const share = document.createElement('button');
  share.type = 'button';
  share.textContent = 'Sfida un amico';
  const link = document.createElement('input');
  link.readOnly = true;
  link.hidden = true;
  link.setAttribute('aria-label','Link alla sfida');
  const opponent = document.createElement('div');
  const incoming = new URL(location.href).searchParams.get('b3pzScore');
  if (incoming !== null && /^\d+$/.test(incoming) && Number(incoming) <= target) {
    opponent.textContent = 'Il tuo amico ha raggiunto ' + Number(incoming) + '/' + target;
  }
  function render() { summary.textContent = challenge + ' · ' + Math.min(events.size,target) + '/' + target; }
  share.onclick = async () => {
    const url = new URL(location.href);
    url.searchParams.set('b3pzScore', Math.min(events.size,target));
    try {
      if (navigator.share) await navigator.share({title:challenge,url:url.href});
      else { await navigator.clipboard.writeText(url.href); share.textContent = 'Link copiato'; }
    } catch (e) {
      if (e.name !== 'AbortError') { link.hidden = false; link.value = url.href; link.select(); }
    }
  };
  panel.append(summary,opponent,share,link);
  document.addEventListener('DOMContentLoaded', () => document.body.append(panel), {once:true});
  render();
  window.addEventListener('storage', e => { if (!e.key || e.key.startsWith(prefix)) { events.clear(); restore(); render(); } });
  window.b3pzChallenge = function (id) {
    if (events.size >= target) return;
    const token = String(id ?? crypto.randomUUID());
    if (events.has(token)) return;
    events.add(token);
    try { localStorage.setItem(prefix + token, '1'); } catch {}
    render();
  };
})();
