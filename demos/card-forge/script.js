// Card Forge · dl.designit.tech — free to use
const $ = id => document.getElementById(id);
const card = $('card'), numEl = $('num'), nmEl = $('nm'), exEl = $('ex'), cvcOut = $('cvcOut');
const number = $('number'), name = $('name'), expiry = $('expiry'), cvc = $('cvc'), pay = $('pay');
const overlay = $('overlay'), terminal = $('terminal'), screen = $('screen');

// ---------- build card placeholders ----------
const digits = [];
for (let i = 0; i < 16; i++) {
  const s = document.createElement('span'); s.textContent = '•'; numEl.appendChild(s); digits.push(s);
  if (i % 4 === 3 && i < 15) numEl.appendChild(document.createElement('i'));
}
nmEl.innerHTML = '<span class="ph">YOUR NAME</span>';
exEl.innerHTML = '<span class="ph">MM/YY</span>';

// ---------- laser + sparks (canvas) ----------
const fx = $('fx'), g = fx.getContext('2d');
let W = 0, H = 0, DPR = 1, parts = [], beams = [], raf = 0;
function size() { DPR = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; fx.width = W * DPR; fx.height = H * DPR; g.setTransform(DPR, 0, 0, DPR, 0, 0); }
addEventListener('resize', size); size();

function zap(el, color = '190,245,255', n = 12) {
  const r = el.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2;
  beams.push({ x, y, life: 1 });
  for (let i = 0; i < n; i++) { const a = -Math.PI * Math.random(), v = 60 + Math.random() * 170;
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, c: color }); }
  if (!raf) raf = requestAnimationFrame(tick);
}
let last = 0;
function tick(now) {
  const dt = Math.min(.05, last ? (now - last) / 1000 : .016); last = now;
  g.clearRect(0, 0, W, H); g.globalCompositeOperation = 'lighter';
  beams = beams.filter(b => (b.life -= dt * 9) > 0);
  for (const b of beams) {
    for (const [w, a] of [[10, .08], [4, .25], [1.5, .9]]) { g.strokeStyle = `rgba(120,240,255,${a * b.life})`; g.lineWidth = w; g.beginPath(); g.moveTo(b.x, 0); g.lineTo(b.x, b.y); g.stroke(); }
    const rg = g.createRadialGradient(b.x, b.y, 0, b.x, b.y, 18); rg.addColorStop(0, `rgba(255,255,255,${b.life})`); rg.addColorStop(.4, `rgba(56,232,255,${.6 * b.life})`); rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg; g.fillRect(b.x - 18, b.y - 18, 36, 36);
  }
  parts = parts.filter(p => (p.life -= dt * 2.2) > 0);
  for (const p of parts) { p.vy += 600 * dt; p.x += p.vx * dt; p.y += p.vy * dt; g.fillStyle = `rgba(${p.c},${p.life})`; g.fillRect(p.x, p.y, 2, 2); }
  g.globalCompositeOperation = 'source-over';
  if (beams.length || parts.length) raf = requestAnimationFrame(tick); else { raf = 0; last = 0; g.clearRect(0, 0, W, H); }
}
function heat(el) { el.classList.remove('hot'); void el.offsetWidth; el.classList.add('hot'); }

// ---------- number: laser-engrave + metal fill ----------
let prevNum = '';
number.addEventListener('input', e => {
  const v = e.target.value.replace(/\D/g, '').slice(0, 16);
  e.target.value = v.replace(/(.{4})/g, '$1 ').trim();
  digits.forEach((s, i) => {
    if (i < v.length) {
      if (s.textContent !== v[i] || i >= prevNum.length) { s.textContent = v[i]; s.className = ''; heat(s); zap(s); }
    } else { s.textContent = '•'; s.className = ''; }
  });
  prevNum = v;
  card.style.setProperty('--metal', v.length / 16);
  card.classList.add('filling'); clearTimeout(number._t); number._t = setTimeout(() => card.classList.remove('filling'), 450);
  check();
});

// ---------- name ----------
let prevName = '';
name.addEventListener('input', e => {
  const v = e.target.value.toUpperCase().replace(/[^A-Z' .-]/g, '').slice(0, 22);
  e.target.value = e.target.value.slice(0, 22);
  if (!v) { nmEl.innerHTML = '<span class="ph">YOUR NAME</span>'; prevName = ''; check(); return; }
  if (!prevName) nmEl.innerHTML = '';
  while (nmEl.children.length > v.length) nmEl.lastChild.remove();
  [...v].forEach((c, i) => {
    let s = nmEl.children[i];
    if (!s) { s = document.createElement('span'); nmEl.appendChild(s); }
    if (s.textContent !== c && !(c === ' ' && s.innerHTML === '&nbsp;')) { s.innerHTML = c === ' ' ? '&nbsp;' : c; s.className = 'lit'; s.style.display = 'inline-block'; heat(s); if (c !== ' ') zap(s, '190,245,255', 8); }
  });
  prevName = v; check();
});

// ---------- expiry: weld the chip when valid ----------
const validExp = v => { const m = +v.slice(0, 2), y = +v.slice(3); return v.length === 5 && m >= 1 && m <= 12 && y >= 0; };
expiry.addEventListener('input', e => {
  let v = e.target.value.replace(/\D/g, '').slice(0, 4);
  if (v.length >= 3) v = v.slice(0, 2) + '/' + v.slice(2);
  e.target.value = v;
  exEl.innerHTML = v ? [...v].map(c => `<span class="lit" style="display:inline-block">${c}</span>`).join('') : '<span class="ph">MM/YY</span>';
  if (v) { const s = exEl.lastChild; heat(s); zap(s, '190,245,255', 6); }
  const ok = validExp(v);
  expiry.classList.toggle('bad', v.length === 5 && !ok);
  if (ok && !card.classList.contains('welded')) { card.classList.add('welded'); zap(card.querySelector('.chip'), '255,214,122', 22); }
  if (!ok) card.classList.remove('welded');
  check();
});

// ---------- cvc: flip to the back ----------
cvc.addEventListener('focus', () => { card.classList.add('flipped'); setTimeout(() => card.classList.add('backbuilt'), 300); });
cvc.addEventListener('blur', () => card.classList.remove('flipped'));
cvc.addEventListener('input', e => {
  const v = e.target.value.replace(/\D/g, '').slice(0, 4);
  e.target.value = v; cvcOut.textContent = v; cvcOut.classList.toggle('on', !!v);
  check();
});

// ---------- forged? ----------
function check() {
  const ok = number.value.replace(/\D/g, '').length === 16 && name.value.trim().length >= 2 && validExp(expiry.value) && cvc.value.length >= 3;
  if (ok && !card.classList.contains('forged')) { card.classList.add('forged'); }
  if (!ok) card.classList.remove('forged');
  pay.disabled = !ok; pay.classList.remove('ok');
  pay.textContent = ok ? 'Pay $15.00' : 'Complete your card';
}

// ---------- pay: holographic tap-to-pay ----------
const wait = ms => new Promise(r => setTimeout(r, ms));
$('form').addEventListener('submit', async e => {
  e.preventDefault(); if (pay.disabled) return;
  document.activeElement && document.activeElement.blur();
  card.classList.remove('flipped');
  pay.disabled = true; pay.textContent = 'Hold near terminal…';
  overlay.classList.add('on'); screen.innerHTML = '$15.00<span>TAP TO PAY</span>';
  await wait(450);
  const c = card.getBoundingClientRect(), n = $('nfc').getBoundingClientRect();
  const dx = n.left + n.width / 2 - (c.left + c.width / 2), dy = n.top + n.height / 2 - (c.top + c.height / 2) + c.height * .18;
  card.classList.add('flying');
  card.style.transform = `translate(${dx}px,${dy}px) scale(.62) rotateX(14deg) rotateY(-18deg) rotateZ(-6deg)`;
  await wait(650);
  terminal.classList.add('reading'); screen.innerHTML = '$15.00<span>READING…</span>';
  await wait(1300);
  terminal.classList.remove('reading'); terminal.classList.add('ok'); screen.innerHTML = '✓<span>APPROVED</span>';
  pay.classList.add('ok'); pay.textContent = '✓ Paid · $15.00';
  if (navigator.vibrate) navigator.vibrate(30);
  await wait(1100);
  card.style.transform = ''; overlay.classList.remove('on');
  await wait(700);
  card.classList.remove('flying'); terminal.classList.remove('ok');
});

// ---------- demo + reset ----------
async function typeInto(el, text, ms) { el.focus(); for (const ch of text) { el.value += ch; el.dispatchEvent(new Event('input')); await wait(ms); } }
$('demo').addEventListener('click', async () => {
  reset();
  await typeInto(number, '4921608311752390', 110);
  await typeInto(name, 'Alex Morgan', 80);
  await typeInto(expiry, '0829', 140);
  await wait(250);
  await typeInto(cvc, '742', 180);
  await wait(500); cvc.blur();
});
function reset() {
  [number, name, expiry, cvc].forEach(i => { i.value = ''; i.classList.remove('bad'); });
  digits.forEach(s => { s.textContent = '•'; s.className = ''; }); prevNum = ''; prevName = '';
  nmEl.innerHTML = '<span class="ph">YOUR NAME</span>'; exEl.innerHTML = '<span class="ph">MM/YY</span>';
  cvcOut.textContent = ''; cvcOut.classList.remove('on');
  card.className = 'card'; card.style.setProperty('--metal', 0); card.style.transform = '';
  check();
}
$('reset').addEventListener('click', reset);
