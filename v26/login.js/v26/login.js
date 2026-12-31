/* Sign in against Supabase auth with the publishable key. Nothing else lives here:
   the session it creates is what every console screen already reads with. */
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SB_URL = 'https://zatusueldzfqyhtvhazp.supabase.co';
const SB_KEY = 'sb_publishable_GA3EjM0yzlvmWVfIrtO8iA__baB5Dop';
const sb = createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true } });

const f = document.getElementById('f');
const em = document.getElementById('em');
const pw = document.getElementById('pw');
const go = document.getElementById('go');
const box = document.getElementById('err');

function say(ar, en) {
  box.innerHTML = `${ar}<small>${en}</small>`;
  box.hidden = false;
}

// already signed in: straight to the console
sb.auth.getSession().then(({ data }) => {
  if (data && data.session) location.replace('today.html');
});

f.addEventListener('submit', async (e) => {
  e.preventDefault();
  box.hidden = true;

  const email = em.value.trim();
  const password = pw.value;
  if (!email || !password) {
    say('اكتب البريد وكلمة المرور.', 'Enter your email and password.');
    (!email ? em : pw).focus();
    return;
  }

  go.disabled = true;
  go.innerHTML = 'بندخل…<small>Signing in</small>';
  try {
    const { error } = await sb.auth.signInWithPassword({ email, password });
    if (error) {
      const m = (error.message || '').toLowerCase();
      if (m.includes('invalid login')) say('البريد أو كلمة المرور غير صحيحة.', 'Wrong email or password.');
      else if (m.includes('email not confirmed')) say('البريد لسه ما اتأكدش.', 'This email is not confirmed yet.');
      else if (m.includes('rate') || m.includes('too many')) say('محاولات كتير، استنى شوية وجرب تاني.', 'Too many attempts. Wait a moment and try again.');
      else say('مقدرناش ندخلك.', 'We could not sign you in: ' + error.message);
      go.disabled = false;
      go.innerHTML = 'دخول<small>Sign in</small>';
      return;
    }
    location.replace('today.html');
  } catch (err) {
    say('تعذر الاتصال بالسيرفر.', 'Cannot reach the server.');
    go.disabled = false;
    go.innerHTML = 'دخول<small>Sign in</small>';
  }
});
