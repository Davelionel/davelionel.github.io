const $ = id => document.getElementById(id);
const card = $('card'), tilt = $('tilt');

// Flip when the CVC field is focused
$('cvc').onfocus = () => card.classList.add('flipped');
$('cvc').onblur  = () => card.classList.remove('flipped');

// Card number: digits only, groups of 4, brand logo
function showNum(d){
  let o=''; for(let i=0;i<16;i++){ if(i&&i%4===0) o+=' '; o+= i<d.length ? d[i] : '<i>•</i>'; }
  $('cNum').innerHTML = o;
  $('logo').textContent = d[0]==='4' ? 'VISA' : d[0]==='5' ? 'mastercard' : d[0]==='3' ? 'AMEX' : '';
}
$('number').oninput = e => {
  const d = e.target.value.replace(/\D/g,'').slice(0,16);
  e.target.value = d.replace(/(.{4})/g,'$1 ').trim();
  showNum(d);
};
$('name').oninput = e => {
  const v = e.target.value.trim();
  $('cName').textContent = v || 'YOUR NAME'; $('cName').classList.toggle('ph', !v);
};
$('exp').oninput = e => {
  let d = e.target.value.replace(/\D/g,'').slice(0,4);
  if(d.length>2) d = d.slice(0,2)+'/'+d.slice(2);
  e.target.value = d;
  $('cExp').textContent = d || 'MM/YY'; $('cExp').classList.toggle('ph', !d);
};
$('cvc').oninput = e => {
  e.target.value = e.target.value.replace(/\D/g,'').slice(0,4);
  $('cCvc').textContent = e.target.value || '•••';
};
$('f').onsubmit = e => {
  e.preventDefault();
  const b = $('pay'); b.textContent = 'Processing…';
  setTimeout(() => { b.classList.add('ok'); b.textContent = '✓ Payment approved'; }, 900);
};
showNum('');

// Tilt + light: mouse on desktop, finger on mobile
function tiltTo(x, y){ // x,y in -0.5..0.5
  tilt.style.transform = `rotateX(${-y*14}deg) rotateY(${x*18}deg)`;
  document.querySelectorAll('.sheen').forEach(s => s.style.setProperty('--shine', `${x*120}px`));
}
addEventListener('pointermove', e => tiltTo(e.clientX/innerWidth-.5, e.clientY/innerHeight-.5));
addEventListener('pointerleave', () => tiltTo(0,0));
