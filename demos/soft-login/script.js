// Soft Clay Login · dl.designit.tech
const form = document.getElementById('form');
const toggle = document.getElementById('toggle');
const tabs = document.querySelectorAll('.tab');
const btn = document.getElementById('btn');
const TEXT = {
  login:  { title: 'Welcome back',   sub: 'Log in to your Pulse account', btn: 'Log in',         foot: 'No account?',       link: 'Sign up', ok: '✓ Welcome back' },
  signup: { title: 'Create account', sub: 'Join Pulse in 30 seconds',     btn: 'Create account', foot: 'Already a member?', link: 'Log in',  ok: '✓ Account created' }
};
let mode = 'login';

function setMode(m) {
  mode = m;
  const t = TEXT[m];
  toggle.classList.toggle('signup', m === 'signup');
  tabs.forEach(tab => tab.classList.toggle('on', tab.dataset.mode === m));
  document.getElementById('title').textContent = t.title;
  document.getElementById('sub').textContent = t.sub;
  document.getElementById('footText').textContent = t.foot;
  document.getElementById('switch').textContent = t.link;
  document.getElementById('nameField').classList.toggle('hide', m === 'login');
  btn.textContent = t.btn;
  btn.classList.remove('done');
}

tabs.forEach(tab => tab.addEventListener('click', () => setMode(tab.dataset.mode)));
document.getElementById('switch').addEventListener('click', () => setMode(mode === 'login' ? 'signup' : 'login'));

form.addEventListener('submit', e => {
  e.preventDefault();
  const email = document.getElementById('email');
  const pass = document.getElementById('password');
  const name = document.getElementById('name');
  const ok = email.checkValidity() && email.value && pass.value.length >= 6 && (mode === 'login' || name.value.trim());
  if (!ok) {
    form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake');
    return;
  }
  btn.textContent = '…';
  setTimeout(() => { btn.textContent = TEXT[mode].ok; btn.classList.add('done'); }, 900);
});
