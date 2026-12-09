const $ = id => document.getElementById(id);
const pay = $('pay'), out = $('out'), receipt = $('receipt'), led = $('led');
const wait = ms => new Promise(r => setTimeout(r, ms));

// Fill date, time, order number and a barcode
const now = new Date();
$('date').textContent = now.toLocaleDateString('en-CA', { month: 'short', day: '2-digit', year: 'numeric' }).toUpperCase();
$('time').textContent = now.toTimeString().slice(0, 5);
$('ord').textContent = 1000 + Math.floor(Math.random() * 9000);
$('auth').textContent = String(Math.floor(Math.random() * 1e6)).padStart(6, '0');
for (let i = 0; i < 46; i++) {
  const bar = document.createElement('i');
  bar.style.width = [1, 2, 3][Math.floor(Math.random() * 3)] + 'px';
  $('barcode').appendChild(bar);
}

// Reserve room above the printer so it never moves while printing
const fit = () => document.documentElement.style.setProperty('--rh', receipt.offsetHeight + 30 + 'px');
fit(); addEventListener('resize', fit);

// Tiny "stepper motor" sound (Web Audio, no file needed)
let audio;
function buzz() {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain();
    o.type = 'square'; o.frequency.value = 180 + Math.random() * 40;
    g.gain.setValueAtTime(0.03, audio.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.05);
    o.connect(g).connect(audio.destination); o.start(); o.stop(audio.currentTime + 0.05);
  } catch (e) {}
}

// Print: the paper grows out of the slot, one row at a time
async function printReceipt() {
  const full = receipt.offsetHeight, step = 14;
  out.classList.add('printing'); led.className = 'led busy';
  for (let h = step; h <= full + step; h += step) {
    out.style.height = Math.min(h, full) + 'px';
    buzz();
    await wait(60);
  }
  out.classList.remove('printing'); led.className = 'led ok';
  out.classList.add('ready');
}

pay.onclick = async () => {
  if (pay.classList.contains('paid')) return reset();
  pay.disabled = true;
  pay.innerHTML = '<span class="spin"></span>Processing…';
  await wait(1000);                       // fake "charge(cart)"
  pay.classList.add('paid'); pay.textContent = '✓ Paid';
  document.querySelector('.printer').scrollIntoView({ behavior: 'smooth', block: 'end' });
  await printReceipt();
  pay.disabled = false; pay.textContent = '↻ Pay again';
};

// Tap the receipt to tear it off
out.onpointerdown = () => {
  if (!out.classList.contains('ready')) return;
  out.classList.remove('ready'); out.classList.add('torn');
  if (navigator.vibrate) navigator.vibrate(20);
};

function reset() {
  out.className = 'paper-out'; out.style.height = '0px';
  pay.classList.remove('paid'); pay.textContent = 'Pay $15.00 CAD';
  led.className = 'led';
  $('ord').textContent = 1000 + Math.floor(Math.random() * 9000);
}
