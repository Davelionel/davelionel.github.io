// Arc Lamp Login · dl.designit.tech
const root = document.documentElement;
const chain = document.getElementById('chain');
const card = document.getElementById('form');
let on = false, audio;

function click() {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = on ? 1500 : 1000;
    g.gain.setValueAtTime(.15, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(.001, audio.currentTime + .08);
    o.connect(g).connect(audio.destination);
    o.start(); o.stop(audio.currentTime + .09);
  } catch (e) {}
}

chain.addEventListener('click', () => {
  on = !on;
  document.body.classList.toggle('lit', on);
  chain.classList.remove('tug'); void chain.offsetWidth; chain.classList.add('tug');
  click();
});

// light colour follows the pointer: amber → rose → violet
function move(x, y) {
  const p = Math.min(1, Math.max(0, x / innerWidth));
  root.style.setProperty('--hue', Math.round(35 - p * 125));   // 35 → -90 (violet)
  const r = card.getBoundingClientRect();
  card.style.setProperty('--mx', (x - r.left) + 'px');
  card.style.setProperty('--my', (y - r.top) + 'px');
}
addEventListener('pointermove', e => move(e.clientX, e.clientY));
addEventListener('touchmove', e => { const t = e.touches[0]; move(t.clientX, t.clientY); }, { passive: true });

// form
const btn = document.getElementById('btn');
card.addEventListener('submit', e => {
  e.preventDefault();
  const ok = /\S+@\S+\.\S+/.test(document.getElementById('email').value) &&
    document.getElementById('password').value.length >= 6;
  if (!ok) {
    card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
    return;
  }
  btn.textContent = '…';
  setTimeout(() => { btn.textContent = '✓ Signed in'; }, 900);
});
