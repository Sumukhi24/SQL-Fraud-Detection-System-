// Shared layout: sidebar, topbar, auth check, helpers
async function api(path, opts={}) {
  const r = await fetch('/api'+path, {
    credentials: 'include',
    cache: 'no-store',
    headers: { 'Content-Type': 'application/json' },
    ...opts,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  if (r.status === 401) { location.href = '/login.html'; return; }
  const data = await r.json().catch(()=>({}));
  if (!r.ok) throw new Error(data.error || 'Request failed');
  return data;
}

function toast(msg, type='success') {
  const el = document.createElement('div');
  el.className = 'toast '+type; el.textContent = msg;
  document.body.appendChild(el);
  requestAnimationFrame(()=>el.classList.add('show'));
  setTimeout(()=>{ el.classList.remove('show'); setTimeout(()=>el.remove(),300); }, 2800);
}

function fmtMoney(n){ return '₹'+Number(n||0).toLocaleString('en-IN'); }
function fmtDate(d){ return new Date(d).toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'}); }
function riskBadge(score){
  if (score>=80) return `<span class="badge danger">CRITICAL ${score}</span>`;
  if (score>=50) return `<span class="badge warn">HIGH ${score}</span>`;
  if (score>=25) return `<span class="badge muted">MED ${score}</span>`;
  return `<span class="badge ok">LOW ${score}</span>`;
}

function renderLayout(active, title) {
  const nav = [
    ['dashboard','Dashboard','📊','/dashboard.html'],
    ['transactions','Transactions','💸','/transactions.html'],
    ['add','Add Transaction','➕','/add-transaction.html'],
    ['alerts','Fraud Alerts','🚨','/alerts.html'],
    ['users','Users','👥','/users.html'],
    ['analytics','Analytics','📈','/analytics.html'],
  ];
  document.body.classList.add('app-loaded');
  document.body.innerHTML = `
    <div class="app">
      <aside class="sidebar">
        <div class="brand"><div class="logo">🛡️</div><div>FraudGuard</div></div>
        <nav class="nav">
          ${nav.map(([k,l,i,h])=>`<a href="${h}" class="${k===active?'active':''}"><span>${i}</span><span>${l}</span></a>`).join('')}
        </nav>
      </aside>
      <div class="main">
        <header class="topbar">
          <h1>${title}</h1>
          <div class="row">
            <span><span class="live-dot"></span><span style="color:var(--muted);font-size:12px">Live monitoring</span></span>
            <div class="user-chip"><div class="avatar" id="ua">A</div><span id="un">Admin</span></div>
            <button class="btn ghost sm" id="logoutBtn">Logout</button>
          </div>
        </header>
        <div class="content" id="page"></div>
      </div>
    </div>`;
  document.getElementById('logoutBtn').onclick = async () => {
    await api('/auth/logout', { method:'POST' });
    location.href = '/login.html';
  };
  api('/auth/me').then(d=>{
    if (!d || !d.admin) { location.href='/login.html'; return; }
    document.getElementById('un').textContent = d.admin.full_name || d.admin.username;
    document.getElementById('ua').textContent = (d.admin.full_name||d.admin.username)[0].toUpperCase();
  });
}
