/* One navigation for the whole console. Every v26 screen includes this file and a <div id="cxShell"></div>. */
(function () {
  const I = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10.6 12 4l8 6.6V20a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M9.5 21v-6h5v6"/></svg>',
    props: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 21V7.5L12 3l8.5 4.5V21"/><path d="M9 21v-5h6v5M7 11h2M15 11h2M7 14.5h2M15 14.5h2"/></svg>',
    owners: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.6"/><path d="M5 20.5c.9-3.6 3.6-5.4 7-5.4s6.1 1.8 7 5.4"/></svg>',
    clients: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8.4" r="3.4"/><path d="M2.8 20c.8-3.4 3.3-5.2 6.2-5.2s5.4 1.8 6.2 5.2"/><path d="M16.4 5.6a3.4 3.4 0 0 1 0 6.4M18 14.9c2 .6 3.3 2.2 3.8 5.1"/></svg>',
    review: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.6"/><path d="m8.2 12.2 2.6 2.6 5-5.2"/></svg>',
    viewings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3.4" y="5" width="17.2" height="15.4" rx="2.4"/><path d="M3.4 10h17.2M8.2 3.4v3.2M15.8 3.4v3.2"/></svg>',
    deals: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8.6 12 4l8 4.6v6.8L12 20l-8-4.6z"/><path d="M12 11.4v8.6M4 8.6l8 2.8 8-2.8"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="8.4" cy="8.6" r="3.2"/><circle cx="16.4" cy="9.6" r="2.6"/><path d="M2.8 19.6c.7-3.2 3-4.9 5.6-4.9s4.9 1.7 5.6 4.9"/><path d="M15.2 14.9c2 .4 3.4 1.8 3.9 4.2"/></svg>',
    reports: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V9M10 20V4M16 20v-7M22 20H2"/></svg>',
    activity: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4.2a7.8 7.8 0 1 1-7.4 10.2"/><path d="M12 8.2V12l2.6 1.8"/><path d="M3.4 7.6 5 4l3.4 1"/></svg>',
    settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.1"/><path d="M12 3.4v2.2M12 18.4v2.2M4.9 7.9l1.9 1.1M17.2 15l1.9 1.1M4.9 16.1l1.9-1.1M17.2 9l1.9-1.1"/></svg>'
  };
  const NAV = [
    ['today.html', 'الرئيسية', 'Home', I.home],
    ['screen.html?s=properties', 'العقارات وإدارة الإعلانات', 'Properties & ads', I.props],
    ['screen.html?s=owners', 'الملاك وطلبات الإضافة', 'Owners & listing requests', I.owners],
    ['clients.html', 'العملاء وطلبات التواصل', 'Clients & contact requests', I.clients],
    ['review.html', 'المراجعة والاعتماد', 'Review', I.review],
    ['viewings.html', 'المعاينات وجدول المواعيد', 'Viewings & schedule', I.viewings],
    ['screen.html?s=deals', 'الصفقات والعمولات', 'Transactions & commission', I.deals],
    ['screen.html?s=users', 'المستخدمون والصلاحيات', 'Users & permissions', I.users],
    ['screen.html?s=reports', 'التقارير والتحليلات', 'Reports', I.reports],
    ['screen.html?s=activity', 'سجل النشاط والأمان', 'Activity & security', I.activity],
    ['screen.html?s=settings', 'إعدادات المنصة', 'Platform settings', I.settings]
  ];
  const here = location.pathname.split('/').pop() + location.search;

  function render() {
    const host = document.getElementById('cxShell');
    if (!host) return;
    const menu = NAV.map(([href, ar, en, icon]) => {
      const on = href === here || (href === 'today.html' && here === '');
      return `<li><a href="${href}"${on ? ' aria-current="page"' : ''}>${icon}<span>${ar}<small>${en}</small></span></a></li>`;
    }).join('');
    host.outerHTML = `<aside class="cx-side" id="cxSide" aria-label="القائمة | Menu">
      <a class="cx-brand" href="../index.html"><img src="../img/logo-mark.png" alt="R-TECH" width="34" height="30">
        <span><b>R-TECH</b><small>REAL ESTATE PLATFORM</small></span></a>
      <nav><ul class="cx-menu">${menu}</ul></nav>
      <div class="cx-foot"><button type="button" class="cx-out" id="cxOut">تسجيل الخروج<small>Sign out</small></button>
        <b>R-TECH</b><small>كل الأرقام من الداتابيز</small></div>
    </aside>
    <div class="cx-scrim" id="cxScrim"></div>`;
    document.body.classList.add('cx');
    const side = document.getElementById('cxSide'), scrim = document.getElementById('cxScrim');
    const close = () => { side.classList.remove('open'); scrim.classList.remove('open'); };
    document.querySelectorAll('[data-cx-burger]').forEach(b => b.addEventListener('click', () => {
      side.classList.toggle('open'); scrim.classList.toggle('open');
    }));
    scrim.addEventListener('click', close);
    const out = document.getElementById('cxOut');
    if (out) out.addEventListener('click', async () => {
      out.disabled = true;
      out.innerHTML = 'بنخرج…<small>Signing out</small>';
      try {
        const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
        const sb = createClient('https://zatusueldzfqyhtvhazp.supabase.co', 'sb_publishable_GA3EjM0yzlvmWVfIrtO8iA__baB5Dop');
        await sb.auth.signOut();
      } catch (e) { /* the stored session is cleared below even if the network call fails */ }
      try { Object.keys(localStorage).forEach(k => { if (k.indexOf('auth-token') >= 0 || k.indexOf('sb-') === 0) localStorage.removeItem(k); }); } catch (e) {}
      location.replace('login.html');
    });
    document.querySelectorAll('.cx-menu a').forEach(a => a.addEventListener('click', close));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render);
  else render();
})();
