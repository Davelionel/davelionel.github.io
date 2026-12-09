const $ = id => document.getElementById(id);
const card = $('card'), MAX = 2500;           // balance that means "100% charged"
let balance = 872.76;

const money = v => '$' + v.toLocaleString('en-CA', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function paint(v) {
  const level = Math.max(0, Math.min(1, v / MAX));
  const hue = level * 130;                    // red → yellow → green
  for (const el of [card, document.body]) {
    el.style.setProperty('--level', level);
    el.style.setProperty('--hue', hue);
  }
  $('amount').textContent = $('bal').textContent = money(v);
  const pct = Math.round(level * 100) + '%';
  $('pct').textContent = pct;
  $('bar').style.width = pct;
  card.classList.toggle('low', level < 0.15);
  return pct;
}

// Count the balance up or down smoothly
function animate(from, to, ms, onDone) {
  const t0 = performance.now();
  const step = now => {
    const p = Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - p, 3);
    paint(from + (to - from) * e);
    if (p < 1) requestAnimationFrame(step); else onDone && onDone();
  };
  requestAnimationFrame(step);
}

// ⚡ Lightning from the button to the card
function zap(fromEl) {
  const svg = $('bolts'), box = svg.getBoundingClientRect(), a = fromEl.getBoundingClientRect(), c = card.getBoundingClientRect();
  const x0 = a.left + a.width / 2 - box.left, y0 = a.top + a.height / 2 - box.top;
  const x1 = c.left + c.width * 0.75 - box.left, y1 = c.top + c.height * 0.1 - box.top;
  let n = 0;
  const flash = () => {
    svg.innerHTML = '';
    for (let k = 0; k < 2; k++) {
      let d = `M${x1 + (k ? 20 : 0)} ${y1 - 60}`;
      const tx = x1 - 40 + Math.random() * 120, ty = y1 + 40 + Math.random() * c.height * 0.5;
      for (let i = 1; i <= 10; i++) {
        const p = i / 10, j = Math.sin(Math.PI * p) * 22;
        d += ` L${x1 + (tx - x1) * p + (Math.random() - .5) * j} ${y1 - 60 + (ty - y1 + 60) * p + (Math.random() - .5) * j}`;
      }
      for (const [w, col] of [[6, 'rgba(255,214,120,.35)'], [2, '#fff6d6']]) {
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('d', d); path.setAttribute('stroke', col); path.setAttribute('stroke-width', w);
        svg.appendChild(path);
      }
    }
    if (++n < 10) setTimeout(flash, 70); else svg.innerHTML = '';
  };
  flash();
  if (navigator.vibrate) navigator.vibrate([15, 40, 15]);
}

function addTx(btn) {
  const amt = +btn.dataset.amt;
  const li = document.createElement('li');
  li.innerHTML = `<span class="ic">${btn.dataset.ic}</span><span><b>${btn.dataset.name}</b>Just now</span><i class="${amt > 0 ? 'up' : ''}">${amt > 0 ? '+' : '−'}${money(Math.abs(amt))}</i>`;
  $('list').prepend(li);
  const from = balance, to = Math.max(0, balance + amt);
  balance = to;
  $('state').textContent = amt > 0 ? 'CHARGING ⚡' : 'DRAINING…';
  if (amt > 0) zap(btn);
  animate(from, to, amt > 0 ? 2200 : 700, () => {
    $('state').textContent = (to / MAX < 0.15 ? 'LOW BATTERY · ' : 'CHARGED · ') + $('pct').textContent;
  });
}

document.querySelectorAll('.actions button').forEach(b => b.onclick = () => addTx(b));

// Starting history
[['🚌', 'Bus pass', -43], ['🎮', 'Game subscription', -14.99], ['🍕', 'Pizza night', -24.1], ['☕', 'Coffee', -5.75]].forEach(([ic, name, amt]) => {
  const li = document.createElement('li');
  li.innerHTML = `<span class="ic">${ic}</span><span><b>${name}</b>Earlier</span><i>−${money(-amt)}</i>`;
  $('list').prepend(li);
});
paint(balance);
$('state').textContent = 'CHARGED · ' + $('pct').textContent;
