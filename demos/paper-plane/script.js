const $ = id => document.getElementById(id);
const C = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const L = (a, b, p) => a + (b - a) * p;
const E = p => 1 - Math.pow(1 - p, 3);
const EI = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
const money = v => '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// ---------- contacts (fictional) ----------
const PEOPLE = [
  { id: 'JL', name: 'Jordan L.', short: 'Jordan', tag: '@jordan.l', bg: 'linear-gradient(135deg,#d9c2ff,#8a63d2)' },
  { id: 'AK', name: 'Amira K.', short: 'Amira', tag: '@amira.k', bg: 'linear-gradient(135deg,#ffd0a8,#e07a3f)' },
  { id: 'MR', name: 'Maya R.', short: 'Maya', tag: '@maya.r', bg: 'linear-gradient(135deg,#9ff0d6,#3fb89a)' },
  { id: 'SB', name: 'Sam B.', short: 'Sam', tag: '@sam.b', bg: 'linear-gradient(135deg,#bfe3ff,#3f86d6)' }
];
let who = null, amount = 0, balance = 2730, busy = false;

$('contacts').innerHTML = PEOPLE.map((p, i) =>
  `<button type="button" class="ct" data-i="${i}"><div class="av" style="background:${p.bg}">${p.id}</div>${p.short}</button>`).join('');
$('contacts').onclick = e => {
  const b = e.target.closest('.ct'); if (!b || busy) return;
  who = PEOPLE[+b.dataset.i];
  document.querySelectorAll('.ct').forEach(x => x.classList.toggle('on', x === b));
  $('contacts').classList.add('picked');
  $('ri').textContent = who.id; $('ri').style.background = who.bg;
  $('ring').classList.add('on'); $('ring').classList.remove('got');
  $('rn').textContent = who.name; $('rs').textContent = 'waiting…'; $('rs').style.color = '#7f8a86';
  $('rcpt').animate([{ transform: 'scale(.9)' }, { transform: 'scale(1)' }], { duration: 300, easing: 'ease-out' });
  refresh();
};

// ---------- amount ----------
function setAmount(v) {
  amount = Math.max(0, Math.min(v, 99999));
  $('amt').innerHTML = `$${amount.toLocaleString('en-US')}<small>.00</small>`;
  refresh();
}
$('chips').onclick = e => {
  const b = e.target.closest('button'); if (!b || busy) return;
  document.querySelectorAll('#chips button').forEach(x => x.classList.toggle('on', x === b));
  $('custom').value = ''; setAmount(+b.dataset.v);
};
$('custom').oninput = e => {
  e.target.value = e.target.value.replace(/\D/g, '').slice(0, 5);
  document.querySelectorAll('#chips button').forEach(x => x.classList.remove('on'));
  setAmount(+e.target.value || 0);
};
function ready() { return who && amount > 0 && amount <= balance && !busy; }
function refresh() {
  const s = $('slider');
  s.classList.toggle('off', !ready() && !busy);
  $('txt').textContent = busy ? 'Sending…' : !who ? 'Choose a contact' : !amount ? 'Choose an amount' :
    amount > balance ? 'Not enough balance' : `Slide to send ${money(amount)} →`;
}
setAmount(0);

// ---------- slide to send ----------
let drag = null;
const knob = $('knob'), slider = $('slider');
const maxX = () => slider.clientWidth - 64;
function setKnob(x) { knob.style.left = (4 + x) + 'px'; $('fill').style.width = (x + 64) + 'px'; }
knob.onpointerdown = e => { if (!ready()) return; drag = { x0: e.clientX }; knob.setPointerCapture(e.pointerId); knob.style.cursor = 'grabbing'; };
knob.onpointermove = e => { if (!drag) return; setKnob(C(e.clientX - drag.x0, 0, maxX())); };
knob.onpointerup = e => {
  if (!drag) return; const x = C(e.clientX - drag.x0, 0, maxX()); drag = null; knob.style.cursor = 'grab';
  if (x > maxX() * .85) { setKnob(maxX()); send(); }
  else knob.animate([{ left: knob.style.left }, { left: '4px' }], { duration: 250, easing: 'ease-out' }).onfinish = () => setKnob(0);
};

// ---------- the fictional note ----------
const BW = 270, BH = 124, note = document.createElement('canvas');
note.width = BW * 3; note.height = BH * 3;
function mint(v) {
  const c = note.getContext('2d'); c.setTransform(3, 0, 0, 3, 0, 0); c.clearRect(0, 0, BW, BH);
  let sd = 7; const R = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
  const bg = c.createLinearGradient(0, 0, BW, BH); bg.addColorStop(0, '#1c5f55'); bg.addColorStop(.5, '#2b7a66'); bg.addColorStop(1, '#174d47');
  c.fillStyle = bg; c.fillRect(0, 0, BW, BH);
  for (let i = 0; i < 1600; i++) { c.fillStyle = `rgba(255,255,255,${R() * .05})`; c.fillRect(R() * BW, R() * BH, R() * 3, .6); }
  c.lineWidth = .35;
  for (let k = 0; k < 26; k++) { c.strokeStyle = `rgba(220,245,230,${.18 + .1 * (k % 3 === 0)})`; c.beginPath();
    for (let a = 0; a <= Math.PI * 2 + .01; a += .03) { const r = 26 + 8 * Math.sin(a * 9 + k * .24) + k * .4; const x = 62 + r * Math.cos(a), y = 62 + r * Math.sin(a) * .92; a ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.stroke(); }
  for (let k = 0; k < 14; k++) { c.strokeStyle = 'rgba(230,215,160,.22)'; c.beginPath();
    for (let x = 0; x <= BW; x += 2) { const y = BH - 14 + Math.sin(x * .09 + k * .45) * 4 + k * .5; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
  c.strokeStyle = 'rgba(235,220,170,.75)'; c.lineWidth = 1.2; c.strokeRect(5, 5, BW - 10, BH - 10); c.lineWidth = .5; c.strokeRect(8, 8, BW - 16, BH - 16);
  const ox = 196, oy = 58; c.save(); c.beginPath(); c.ellipse(ox, oy, 34, 40, 0, 0, 7); c.fillStyle = 'rgba(10,40,36,.55)'; c.fill(); c.clip();
  c.beginPath(); c.ellipse(ox, oy - 8, 13, 16, 0, 0, 7); c.moveTo(ox - 30, oy + 42); c.quadraticCurveTo(ox - 28, oy + 10, ox, oy + 10); c.quadraticCurveTo(ox + 28, oy + 10, ox + 30, oy + 42); c.closePath();
  c.save(); c.clip(); c.strokeStyle = 'rgba(225,240,230,.85)'; c.lineWidth = .6;
  for (let y = oy - 30; y < oy + 44; y += 1.6) { c.beginPath(); c.moveTo(ox - 34, y); c.lineTo(ox + 34, y + Math.sin(y * .4) * .6); c.stroke(); }
  c.restore(); c.restore(); c.strokeStyle = 'rgba(235,220,170,.8)'; c.lineWidth = 1; c.beginPath(); c.ellipse(ox, oy, 34, 40, 0, 0, 7); c.stroke();
  const hg = c.createLinearGradient(120, 0, 136, BH); ['#b9f3ff', '#f7c6ff', '#fff2b0', '#b6ffd9', '#b9f3ff'].forEach((s, i) => hg.addColorStop(i / 4, s));
  c.globalAlpha = .55; c.fillStyle = hg; c.fillRect(124, 6, 13, BH - 12); c.globalAlpha = 1;
  const big = v >= 10000 ? Math.round(v / 1000) + 'K' : String(v);
  c.fillStyle = '#f3e8c8'; c.textAlign = 'left'; c.font = '600 15px Georgia,serif'; c.fillText('PULSE RESERVE', 16, 24);
  c.font = '800 30px system-ui,sans-serif'; c.fillText(big, 16, BH - 30);
  c.textAlign = 'right'; c.font = '800 18px system-ui,sans-serif'; c.fillText(big, BW - 12, 22);
  c.font = '700 8px ui-monospace,monospace'; c.fillStyle = '#ff9b8a'; c.fillText('PR ' + String(1000 + Math.floor(Math.random() * 9000)) + ' ' + String(1000 + Math.floor(Math.random() * 9000)), BW - 12, BH - 22);
  c.textAlign = 'center'; c.font = '600 6px ui-monospace,monospace'; c.fillStyle = 'rgba(243,232,200,.75)'; c.fillText('SPECIMEN · NOT LEGAL TENDER · DL.DESIGNIT.TECH', BW / 2, BH - 8);
}

// ---------- canvas drawing ----------
const sky = $('sky'), g = sky.getContext('2d');
function size() { const d = devicePixelRatio || 1; sky.width = innerWidth * d; sky.height = innerHeight * d; g.setTransform(d, 0, 0, d, 0, 0); }
size(); addEventListener('resize', size);
function tri(s, d) {
  const [x0, y0, x1, y1, x2, y2] = s, [u0, v0, u1, v1, u2, v2] = d;
  const den = x0 * (y1 - y2) + x1 * (y2 - y0) + x2 * (y0 - y1); if (Math.abs(den) < 1e-6) return;
  g.save(); g.beginPath(); g.moveTo(u0, v0); g.lineTo(u1, v1); g.lineTo(u2, v2); g.closePath(); g.clip();
  g.transform((u0 * (y1 - y2) + u1 * (y2 - y0) + u2 * (y0 - y1)) / den, (v0 * (y1 - y2) + v1 * (y2 - y0) + v2 * (y0 - y1)) / den,
    (u0 * (x2 - x1) + u1 * (x0 - x2) + u2 * (x1 - x0)) / den, (v0 * (x2 - x1) + v1 * (x0 - x2) + v2 * (x1 - x0)) / den,
    (u0 * (x1 * y2 - x2 * y1) + u1 * (x2 * y0 - x0 * y2) + u2 * (x0 * y1 - x1 * y0)) / den, (v0 * (x1 * y2 - x2 * y1) + v1 * (x2 * y0 - x0 * y2) + v2 * (x0 * y1 - x1 * y0)) / den);
  g.drawImage(note, 0, 0, BW, BH); g.restore();
}
const SRC = [[[0, 0], [BW, 0], [BW, BH / 2], [0, BH / 2]], [[0, BH / 2], [BW, BH / 2], [BW, BH], [0, BH]]];
const RECT = [[[-BW / 2, -BH / 2], [BW / 2, -BH / 2], [BW / 2, 0], [-BW / 2, 0]], [[-BW / 2, 0], [BW / 2, 0], [BW / 2, BH / 2], [-BW / 2, BH / 2]]];
const HALF = [[[-BW / 2, -BH / 2 + 20], [BW / 2, -BH / 2 + 20], [BW / 2, 0], [-BW / 2, 0]], [[-BW / 2, 0], [BW / 2, 0], [BW / 2, 6], [-BW / 2, 6]]];
const NOSE = [[[-BW / 2 + 20, -48], [110, -6], [110, 0], [-BW / 2 + 20, 0]], [[-BW / 2 + 20, 0], [110, 0], [110, 6], [-BW / 2 + 20, 40]]];
const PLANE = [[[-95, -70], [118, -3], [118, 0], [-72, 0]], [[-72, 0], [118, 0], [118, 3], [-95, 70]]];
const lerpQ = (A, B, p) => A.map((q, i) => q.map((pt, j) => [L(pt[0], B[i][j][0], p), L(pt[1], B[i][j][1], p)]));
const shape = p => p <= 0 ? RECT : p < 1 / 3 ? lerpQ(RECT, HALF, EI(p * 3)) : p < 2 / 3 ? lerpQ(HALF, NOSE, EI(p * 3 - 1)) : lerpQ(NOSE, PLANE, EI(Math.min(1, p * 3 - 2)));
function drawNote(x, y, rot, sc, fp, t) {
  const Q = shape(fp); g.save(); g.translate(x, y); g.rotate(rot); g.scale(sc, sc);
  g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 26; g.shadowOffsetY = 18; g.fillStyle = '#000'; g.beginPath();
  Q.forEach(q => { g.moveTo(...q[0]); q.slice(1).forEach(p => g.lineTo(...p)); g.closePath(); }); g.fill(); g.restore();
  Q.forEach((q, i) => { const s = SRC[i];
    tri([...s[0], ...s[1], ...s[2]], [...q[0], ...q[1], ...q[2]]); tri([...s[0], ...s[2], ...s[3]], [...q[0], ...q[2], ...q[3]]);
    g.beginPath(); g.moveTo(...q[0]); q.slice(1).forEach(p => g.lineTo(...p)); g.closePath(); g.fillStyle = i ? `rgba(0,0,0,${.05 + .3 * fp})` : `rgba(255,255,255,${.04 + .08 * fp})`; g.fill(); });
  if (fp < .2) { g.save(); g.globalAlpha = .35 * (1 - fp * 5); const hx = -BW / 2 + ((t * 160) % (BW + 160)) - 80; const hg = g.createLinearGradient(hx - 40, 0, hx + 40, 0);
    hg.addColorStop(0, 'rgba(255,255,255,0)'); hg.addColorStop(.5, 'rgba(255,255,255,.9)'); hg.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = hg; g.fillRect(-BW / 2, -BH / 2, BW, BH); g.restore(); }
  if (fp > 0) { g.strokeStyle = `rgba(255,255,255,${.35 * Math.min(1, fp * 3)})`; g.lineWidth = 1.4; g.beginPath(); g.moveTo(...Q[0][3]); g.lineTo(...Q[0][2]); g.stroke(); }
  g.restore();
}
const center = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
const bez = (P, p) => { const u = 1 - p; return [0, 1].map(k => u * u * u * P[0][k] + 3 * u * u * p * P[1][k] + 3 * u * p * p * P[2][k] + p * p * p * P[3][k]); };

// ---------- send ----------
function send() {
  busy = true; refresh(); mint(amount);
  const rb = $('ring').getBoundingClientRect();
  if (rb.bottom > innerHeight - 10 || rb.top < 0) { $('rcpt').scrollIntoView({ behavior: 'smooth', block: 'end' }); setTimeout(fly, 500); } else fly();
}
function fly() {
  const sent = amount, start = performance.now();
  const sc = Math.min(1, innerWidth / 560);
  const A = center($('amt')), B = center($('ring'));
  const mid = [(A[0] + B[0]) / 2, Math.min(A[1], B[1]) - 60];
  const lift = 220 * sc;
  const top = y => Math.max(30, y);
  const side = B[0] + 200 * sc > innerWidth - 30 ? B[0] - 200 * sc : B[0] + 200 * sc;
  const P = [mid, [mid[0] + (B[0] - mid[0]) * .2, top(mid[1] - lift)], [side, top(B[1] - lift)], B];
  let conf = null; $('rs').textContent = 'incoming ✈️'; $('rs').style.color = '#d9b562';
  const T1 = .6, T2 = 1.6, T3 = 3.4, T4 = 5;
  function frame(now) {
    const t = (now - start) / 1000; g.clearRect(0, 0, innerWidth, innerHeight);
    if (t < T3) {
      let x, y, rot = 0, s = sc, fp = 0;
      if (t < T1) { const p = E(C(t / T1)); x = L(A[0], mid[0], p); y = L(A[1], mid[1], p); s = sc * L(.3, 1, p); }
      else if (t < T2) { x = mid[0]; y = mid[1] - Math.sin(t * 3) * 4; fp = C((t - T1) / (T2 - T1)); rot = fp * -.25; }
      else { const p = EI(C((t - T2) / (T3 - T2))); [x, y] = bez(P, p); const [x2, y2] = bez(P, Math.min(1, p + .01)); rot = Math.atan2(y2 - y, x2 - x); s = sc * L(1, .4, C((p - .6) / .4)); fp = 1;
        g.save(); g.setLineDash([2, 12]); g.lineCap = 'round'; g.strokeStyle = 'rgba(217,181,98,.6)'; g.lineWidth = 4; g.beginPath();
        for (let k = 0; k <= 40; k++) { const q = Math.max(0, p - .35) + k / 40 * (p - Math.max(0, p - .35)); const [px, py] = bez(P, q); k ? g.lineTo(px, py) : g.moveTo(px, py); } g.stroke(); g.restore(); }
      drawNote(x, y, rot, s, fp, t);
    } else {
      if (!conf) { land(sent); conf = Array.from({ length: 90 }, () => ({ a: Math.random() * 6.28, v: 180 + Math.random() * 420, c: ['#4ade80', '#d9b562', '#9ff0d6', '#ffffff'][Math.floor(Math.random() * 4)], s: 6 + Math.random() * 8, sp: (Math.random() - .5) * 12 })); }
      const dt = t - T3;
      conf.forEach(q => { g.save(); g.globalAlpha = Math.max(0, 1 - dt / 1.6); g.translate(B[0] + Math.cos(q.a) * q.v * dt * sc, B[1] + Math.sin(q.a) * q.v * dt * sc + 380 * dt * dt); g.rotate(q.sp * dt); g.fillStyle = q.c; g.fillRect(-q.s / 2, -q.s / 4, q.s, q.s / 2); g.restore(); });
    }
    if (t < T4) requestAnimationFrame(frame); else { g.clearRect(0, 0, innerWidth, innerHeight); reset(); }
  }
  requestAnimationFrame(frame);
}
function land(v) {
  $('ring').classList.add('got'); $('rs').textContent = 'received ✓'; $('rs').style.color = '#4ade80';
  $('plus').textContent = '+' + money(v); $('plus').classList.remove('show'); void $('plus').offsetWidth; $('plus').classList.add('show');
  $('txt').textContent = 'Sent ✓'; slider.classList.add('done'); knob.textContent = '✓';
  if (navigator.vibrate) navigator.vibrate([20, 40, 20]);
  const from = balance, to = balance - v, t0 = performance.now(); balance = to;
  (function count(now) { const p = E(C((now - t0) / 1000)); $('bal').textContent = money(from + (to - from) * p); if (p < 1) requestAnimationFrame(count); })(t0);
}
function reset() {
  busy = false; slider.classList.remove('done'); knob.textContent = '›'; setKnob(0);
  $('ring').classList.remove('got'); $('rs').textContent = 'waiting…'; $('rs').style.color = '#7f8a86'; refresh();
}
