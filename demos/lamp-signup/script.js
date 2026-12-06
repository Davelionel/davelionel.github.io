// Pull-Cord Lamp Sign Up · dl.designit.tech
const cord = document.getElementById('cord');
const knob = document.getElementById('knob');
let y = 0, v = 0, dragging = false, startY = 0, on = false, audio;

function click() {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = on ? 1600 : 1100;
    g.gain.setValueAtTime(.15, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(.001, audio.currentTime + .08);
    o.connect(g).connect(audio.destination);
    o.start(); o.stop(audio.currentTime + .09);
  } catch (e) {}
}

function toggle() {
  on = !on;
  document.body.classList.toggle('lit', on);
  click();
}

knob.addEventListener('pointerdown', e => {
  dragging = true; startY = e.clientY - y;
  knob.setPointerCapture(e.pointerId);
});
knob.addEventListener('pointermove', e => {
  if (!dragging) return;
  y = Math.max(0, Math.min(90, e.clientY - startY));
  cord.style.height = 70 + y + 'px';
});
knob.addEventListener('pointerup', () => {
  if (!dragging) return;
  dragging = false;
  if (y > 40) toggle();
  else if (y < 4) toggle();   // a simple tap also works
  requestAnimationFrame(spring);
});

function spring() {   // cord snaps back
  v += -y * .25; v *= .7; y += v;
  cord.style.height = 70 + Math.max(0, y) + 'px';
  if (Math.abs(v) > .1 || Math.abs(y) > .5) requestAnimationFrame(spring);
  else { y = 0; v = 0; cord.style.height = '70px'; }
}

// form
const form = document.getElementById('form');
const btn = document.getElementById('btn');
form.addEventListener('submit', e => {
  e.preventDefault();
  const ok = document.getElementById('name').value.trim() &&
    /\S+@\S+\.\S+/.test(document.getElementById('email').value) &&
    document.getElementById('password').value.length >= 6;
  if (!ok) {
    form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake');
    return;
  }
  btn.textContent = '…';
  setTimeout(() => { btn.textContent = '✓ Account created'; btn.classList.add('done'); }, 900);
});
