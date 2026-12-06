// Glass Sign Up · dl.designit.tech
const form = document.getElementById('form');
const toggle = document.getElementById('toggle');
const tabs = document.querySelectorAll('.tab');
const btn = document.getElementById('btn');
const TEXT = {
  signup: { title: 'Create account', sub: 'Join Pulse in 30 seconds',     btn: 'Create account', foot: 'Already a member?', link: 'Log in',  ok: '✓ Account created' },
  login:  { title: 'Welcome back',   sub: 'Log in to your Pulse account', btn: 'Log in',         foot: 'No account?',       link: 'Sign up', ok: '✓ Welcome back' }
};
let mode = 'signup';

function setMode(m) {
  mode = m;
  const t = TEXT[m];
  toggle.classList.toggle('login', m === 'login');
  tabs.forEach(tab => tab.classList.toggle('on', tab.dataset.mode === m));
  document.querySelectorAll('[data-signup]').forEach(f => f.classList.toggle('hide', m === 'login'));
  document.getElementById('title').textContent = t.title;
  document.getElementById('sub').textContent = t.sub;
  document.getElementById('footText').textContent = t.foot;
  document.getElementById('switch').textContent = t.link;
  btn.textContent = t.btn;
  btn.classList.remove('done');
}

tabs.forEach(tab => tab.addEventListener('click', () => setMode(tab.dataset.mode)));
document.getElementById('switch').addEventListener('click', () => setMode(mode === 'signup' ? 'login' : 'signup'));
document.getElementById('plan').addEventListener('change', e => { e.target.style.color = '#2e2a4f'; });

form.addEventListener('submit', e => {
  e.preventDefault();
  const email = document.getElementById('email');
  const pass = document.getElementById('password');
  const agree = document.getElementById('agree');
  let ok = /\S+@\S+\.\S+/.test(email.value) && pass.value.length >= 6;
  if (mode === 'signup') {
    ok = ok && document.getElementById('name').value.trim() && document.getElementById('plan').value;
    document.getElementById('terms').classList.toggle('error', !agree.checked);
    ok = ok && agree.checked;
  }
  if (!ok) {
    form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake');
    return;
  }
  btn.textContent = '…';
  setTimeout(() => { btn.textContent = TEXT[mode].ok; btn.classList.add('done'); }, 900);
});
